import { UserProfile } from './SessionManager';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import { signInWithPopup, signOut, GoogleAuthProvider } from 'firebase/auth';
import { handleAppError } from '../utils/errorHandler';

export class GoogleAuthRepository {
  private static instance: GoogleAuthRepository;
  private driveAccessToken: string | null = localStorage.getItem('REMEMBER_DRIVE_ACCESS_TOKEN');

  private constructor() {}

  public static getInstance(): GoogleAuthRepository {
    if (!GoogleAuthRepository.instance) {
      GoogleAuthRepository.instance = new GoogleAuthRepository();
    }
    return GoogleAuthRepository.instance;
  }

  public getDriveAccessToken(): string | null {
    return this.driveAccessToken || localStorage.getItem('REMEMBER_DRIVE_ACCESS_TOKEN');
  }

  public getConnectedEmail(): string {
    return localStorage.getItem('REMEMBER_CONNECTED_EMAIL') || '';
  }

  public setDriveAccessToken(token: string, email?: string) {
    this.driveAccessToken = token;
    localStorage.setItem('REMEMBER_DRIVE_ACCESS_TOKEN', token);
    localStorage.setItem('REMEMBER_DRIVE_TOKEN_TIMESTAMP', Date.now().toString());
    if (email) {
      localStorage.setItem('REMEMBER_CONNECTED_EMAIL', email);
    }
  }

  /**
   * Authenticates user using Firebase Google Auth when configured,
   * or falls back to standard Google OAuth popup flow.
   */
  public async signInWithGoogle(scope: string = 'openid profile email'): Promise<{ user: UserProfile; token: string }> {
    if (isFirebaseConfigured() && auth) {
      try {
        const provider = new GoogleAuthProvider();
        // Force Google Account Chooser screen every time so user can pick any account (work, personal, etc.)
        provider.setCustomParameters({
          prompt: 'select_account',
        });
        if (scope) {
          scope.split(' ').forEach((s) => provider.addScope(s));
        }
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken || (await result.user.getIdToken());
        const fbUser = result.user;
        
        if (credential?.accessToken) {
          this.setDriveAccessToken(credential.accessToken, fbUser.email || undefined);
        } else if (fbUser.email) {
          localStorage.setItem('REMEMBER_CONNECTED_EMAIL', fbUser.email);
        }

        const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        const userProfile: UserProfile = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
          email: fbUser.email || '',
          avatarUrl: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          authProvider: 'google',
          connectedAt: dateStr,
        };

        return { user: userProfile, token };
      } catch (error) {
        const handled = handleAppError(error);
        throw new Error(handled.userFriendlyMessage);
      }
    }

    // Standard Google OAuth Popup flow
    return new Promise((resolve, reject) => {
      localStorage.removeItem('REMEMBER_GOOGLE_AUTH_RESULT');

      const popupWidth = 520;
      const popupHeight = 650;
      const left = window.screenX + (window.innerWidth - popupWidth) / 2;
      const top = window.screenY + (window.innerHeight - popupHeight) / 2;

      const popupUrl = `/google-oauth-popup.html?scope=${encodeURIComponent(scope)}`;

      const popup = window.open(
        popupUrl,
        'GoogleAccountsOAuthPopup',
        `width=${popupWidth},height=${popupHeight},top=${top},left=${left},resizable=yes,scrollbars=yes,status=yes`
      );

      if (!popup) {
        alert('Popup blocked by browser. Please allow popups for this site to sign in with Google.');
        reject(new Error('Popup blocked'));
        return;
      }

      let handled = false;

      const messageHandler = (event: MessageEvent) => {
        if (event.data && event.data.type === 'GOOGLE_AUTH_SUCCESS') {
          handled = true;
          window.removeEventListener('message', messageHandler);
          if (timer) clearInterval(timer);
          if (event.data.token) {
            this.setDriveAccessToken(event.data.token);
          }
          resolve({
            user: event.data.user,
            token: event.data.token,
          });
        }
      };

      window.addEventListener('message', messageHandler);

      const timer = setInterval(() => {
        const saved = localStorage.getItem('REMEMBER_GOOGLE_AUTH_RESULT');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            localStorage.removeItem('REMEMBER_GOOGLE_AUTH_RESULT');
            handled = true;
            clearInterval(timer);
            window.removeEventListener('message', messageHandler);
            if (parsed.token) {
              this.setDriveAccessToken(parsed.token);
            }
            resolve({ user: parsed.user, token: parsed.token });
            return;
          } catch (e) {
            console.error('Failed to parse auth result', e);
          }
        }

        if (popup.closed) {
          clearInterval(timer);
          window.removeEventListener('message', messageHandler);

          if (!handled) {
            reject(new Error('Sign in was cancelled by user'));
          }
        }
      }, 400);
    });
  }

  public async authenticateScope(scope: string, serviceName: string): Promise<boolean> {
    try {
      await this.signInWithGoogle(scope);
      return true;
    } catch (e) {
      console.warn(`Authorization for ${serviceName} scope failed`, e);
      return false;
    }
  }

  public async revokePermissions(): Promise<boolean> {
    if (isFirebaseConfigured() && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn('Error signing out of Firebase Auth:', err);
      }
    }
    localStorage.removeItem('REMEMBER_GOOGLE_AUTH_RESULT');
    localStorage.removeItem('REMEMBER_DRIVE_ACCESS_TOKEN');
    this.driveAccessToken = null;
    return true;
  }
}

export const googleAuthRepository = GoogleAuthRepository.getInstance();
