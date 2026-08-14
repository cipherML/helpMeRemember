export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  authProvider: 'google';
  connectedAt: string;
}

export interface UserSession {
  user: UserProfile;
  token: string;
  expiresAt: number;
}

const SESSION_KEY = 'remember_app_session_v1';
const ONBOARDING_KEY = 'remember_app_onboarding_completed_v1';

export class SessionManager {
  private static instance: SessionManager;

  private constructor() {}

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  public getSession(): UserSession | null {
    try {
      const data = localStorage.getItem(SESSION_KEY);
      if (!data) return null;
      const session: UserSession = JSON.parse(data);
      if (Date.now() > session.expiresAt) {
        this.clearSession();
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }

  public saveSession(user: UserProfile, token: string, expiresInMs: number = 30 * 24 * 60 * 60 * 1000): UserSession {
    const session: UserSession = {
      user,
      token,
      expiresAt: Date.now() + expiresInMs,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  public clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
  }

  public hasCompletedOnboarding(): boolean {
    return localStorage.getItem(ONBOARDING_KEY) === 'true';
  }

  public setCompletedOnboarding(completed: boolean): void {
    if (completed) {
      localStorage.setItem(ONBOARDING_KEY, 'true');
    } else {
      localStorage.removeItem(ONBOARDING_KEY);
    }
  }

  public isSessionValid(): boolean {
    const session = this.getSession();
    return !!session;
  }
}

export const sessionManager = SessionManager.getInstance();
