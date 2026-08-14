import { sessionManager, UserProfile, UserSession } from './SessionManager';
import { googleAuthRepository } from './GoogleAuthRepository';

export class AuthenticationService {
  private static instance: AuthenticationService;

  private constructor() {}

  public static getInstance(): AuthenticationService {
    if (!AuthenticationService.instance) {
      AuthenticationService.instance = new AuthenticationService();
    }
    return AuthenticationService.instance;
  }

  public async loginWithGoogle(): Promise<UserSession> {
    const { user, token } = await googleAuthRepository.signInWithGoogle();
    const session = sessionManager.saveSession(user, token);
    return session;
  }

  public async logout(): Promise<void> {
    await googleAuthRepository.revokePermissions();
    sessionManager.clearSession();
    sessionManager.setCompletedOnboarding(false);
  }

  public restoreSession(): UserSession | null {
    return sessionManager.getSession();
  }

  public isAuthenticated(): boolean {
    return sessionManager.isSessionValid();
  }

  public hasCompletedOnboarding(): boolean {
    return sessionManager.hasCompletedOnboarding();
  }

  public completeOnboarding(): void {
    sessionManager.setCompletedOnboarding(true);
  }

  public resetOnboarding(): void {
    sessionManager.setCompletedOnboarding(false);
  }
}

export const authenticationService = AuthenticationService.getInstance();
