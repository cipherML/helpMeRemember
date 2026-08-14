import { AppPermission } from '../types';
import { MOCK_PERMISSIONS } from '../models/mockData';

export class PermissionManager {
  private static instance: PermissionManager;
  private permissions: AppPermission[] = [...MOCK_PERMISSIONS];

  private constructor() {}

  public static getInstance(): PermissionManager {
    if (!PermissionManager.instance) {
      PermissionManager.instance = new PermissionManager();
    }
    return PermissionManager.instance;
  }

  public getPermissions(): AppPermission[] {
    return [...this.permissions];
  }

  public togglePermission(id: string): AppPermission[] {
    this.permissions = this.permissions.map((p) => {
      if (p.id === id) {
        return { ...p, granted: !p.granted };
      }
      return p;
    });
    return this.getPermissions();
  }

  public grantAllRequired(): AppPermission[] {
    this.permissions = this.permissions.map((p) => ({
      ...p,
      granted: true,
    }));
    return this.getPermissions();
  }
}

export const permissionManager = PermissionManager.getInstance();
