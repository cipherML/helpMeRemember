export interface SecurityStatus {
  lastLogin: string;
  currentDevice: string;
  authStatus: string;
  googleAccountSession: string;
  lastSync: string;
  permissionStatus: string;
  grantedScopesCount: number;
}

export class SecurityManager {
  private static instance: SecurityManager;

  private constructor() {}

  public static getInstance(): SecurityManager {
    if (!SecurityManager.instance) {
      SecurityManager.instance = new SecurityManager();
    }
    return SecurityManager.instance;
  }

  public getSecurityStatus(): SecurityStatus {
    const formattedDate = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    return {
      lastLogin: `Today at ${formattedDate}`,
      currentDevice: 'Pixel 8 Pro (Android 14 / Arm64)',
      authStatus: 'Google OAuth 2.0 Encrypted',
      googleAccountSession: 'Active & Verified',
      lastSync: '2 minutes ago',
      permissionStatus: '4 Scopes Granted (Read-Only)',
      grantedScopesCount: 4,
    };
  }
}

export const securityManager = SecurityManager.getInstance();
