import { authenticationService } from './AuthenticationService';
import { privacyManager } from './PrivacyManager';

export class LogoutManager {
  private static instance: LogoutManager;

  private constructor() {}

  public static getInstance(): LogoutManager {
    if (!LogoutManager.instance) {
      LogoutManager.instance = new LogoutManager();
    }
    return LogoutManager.instance;
  }

  public async performLogout(): Promise<void> {
    // 1. Delete local search index, AI embeddings, cached previews
    await privacyManager.deleteLocalIndex();

    // 2. Revoke session, delete tokens, clear local storage
    await authenticationService.logout();

    // 3. Reset index flags
    privacyManager.resetIndexState();
  }
}

export const logoutManager = LogoutManager.getInstance();
