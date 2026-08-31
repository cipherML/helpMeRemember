import { UserProfile } from './SessionManager';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import { signInWithPopup, signOut, GoogleAuthProvider } from 'firebase/auth';
import { handleAppError } from '../utils/errorHandler';

export class GoogleAuthRepository {
  private static instance: GoogleAuthRepository;
  private driveAccessToken: string | null = localStorage.getItem('REMEMBER_DRIVE_ACCESS_TOKEN');
  private gmailAccessToken: string | null = localStorage.getItem('REMEMBER_GMAIL_ACCESS_TOKEN');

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

  public getGmailAccessToken(): string | null {
    return this.gmailAccessToken || localStorage.getItem('REMEMBER_GMAIL_ACCESS_TOKEN');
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

  public setGmailAccessToken(token: string, email?: string) {
    this.gmailAccessToken = token;
    localStorage.setItem('REMEMBER_GMAIL_ACCESS_TOKEN', token);
    localStorage.setItem('REMEMBER_GMAIL_TOKEN_TIMESTAMP', Date.now().toString());
    if (email) {
      localStorage.setItem('REMEMBER_CONNECTED_EMAIL', email);
    }
  }

  public clearGmailAccessToken() {
    this.gmailAccessToken = null;
    localStorage.removeItem('REMEMBER_GMAIL_ACCESS_TOKEN');
    localStorage.removeItem('REMEMBER_GMAIL_TOKEN_TIMESTAMP');
  }

  public clearDriveAccessToken() {
    this.driveAccessToken = null;
    localStorage.removeItem('REMEMBER_DRIVE_ACCESS_TOKEN');
    localStorage.removeItem('REMEMBER_DRIVE_TOKEN_TIMESTAMP');
  }

  /**
   * Authenticates user using Firebase Google Auth when configured,
   * or falls back to standard Google OAuth popup flow.
   */
  public async signInWithGoogle(scope: string = 'openid profile email'): Promise<{ user: UserProfile; token: string }> {
    if (isFirebaseConfigured() && auth) {
      try {
        const provider = new GoogleAuthProvider();
        // Force Google Account Chooser screen every time so user can pick any account
        provider.setCustomParameters({
          prompt: 'select_account',
        });
        if (scope) {
          scope.split(' ').forEach((s) => {
            if (s.trim()) provider.addScope(s.trim());
          });
        }
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken || (await result.user.getIdToken());
        const fbUser = result.user;
        
        if (credential?.accessToken) {
          if (scope.includes('gmail')) {
            this.setGmailAccessToken(credential.accessToken, fbUser.email || undefined);
          } else if (scope.includes('drive')) {
            this.setDriveAccessToken(credential.accessToken, fbUser.email || undefined);
          } else {
            this.setDriveAccessToken(credential.accessToken, fbUser.email || undefined);
          }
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
      } catch (error: any) {
        const handled = handleAppError(error);
        if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
          throw new Error('Gmail access was not granted.');
        }
        throw new Error(handled.userFriendlyMessage || "Couldn't connect to Gmail. Please try again.");
      }
    }

    // Standard Google OAuth Popup flow fallback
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
        reject(new Error('Popup blocked by browser. Please allow popups to connect Gmail.'));
        return;
      }

      let handled = false;

      const messageHandler = (event: MessageEvent) => {
        if (event.data && event.data.type === 'GOOGLE_AUTH_SUCCESS') {
          handled = true;
          window.removeEventListener('message', messageHandler);
          if (timer) clearInterval(timer);
          if (event.data.token) {
            if (scope.includes('gmail')) {
              this.setGmailAccessToken(event.data.token);
            } else {
              this.setDriveAccessToken(event.data.token);
            }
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
              if (scope.includes('gmail')) {
                this.setGmailAccessToken(parsed.token);
              } else {
                this.setDriveAccessToken(parsed.token);
              }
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
            reject(new Error('Gmail access was not granted.'));
          }
        }
      }, 400);
    });
  }

  public async authenticateScope(scope: string, serviceName: string): Promise<boolean> {
    try {
      const res = await this.signInWithGoogle(scope);
      if (scope.includes('gmail') && res.token) {
        this.setGmailAccessToken(res.token);
      }
      return true;
    } catch (e: any) {
      console.warn(`Authorization for ${serviceName} scope failed`, e);
      throw e;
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
    localStorage.removeItem('REMEMBER_GMAIL_ACCESS_TOKEN');
    this.driveAccessToken = null;
    this.gmailAccessToken = null;
    return true;
  }
}

export const googleAuthRepository = GoogleAuthRepository.getInstance();
