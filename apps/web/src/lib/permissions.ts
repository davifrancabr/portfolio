import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

export const statement = {
  ...defaultStatements,
  projects: ['create', 'read', 'update', 'archive'],
  aboutMe: ['read'],
  contact: ['read', 'update-status', 'cancel', 'ship'],
  socialMedia: ['read']
} as const;

export const ac = createAccessControl(statement);

export const user = ac.newRole({});

export const admin = ac.newRole({
  ...adminAc.statements
});

export const roles = {
  admin
} as const;

export type AppRole = keyof typeof roles;

export const userRoles = ['user', 'admin'] as const;
export type UserRole = (typeof userRoles)[number];

export const staffRoles = ['admin'] as const;
export type StaffRole = (typeof staffRoles)[number];

export type AppPermission = {
  [Resource in keyof typeof statement]?: (typeof statement)[Resource][number][];
};

export function isAppRole(role: string): role is AppRole {
  return Object.prototype.hasOwnProperty.call(roles, role);
}

export function isStaffRole(role: string): role is StaffRole {
  return (staffRoles as readonly string[]).includes(role);
}

export function roleHasPermission(role: string, permission: AppPermission): boolean {
  if (!isAppRole(role)) return false;

  return roles[role].authorize(permission).success;
}

export { adminAc, defaultStatements };
