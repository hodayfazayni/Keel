import { Role } from "@prisma/client";

export const permissions: Record<string, Role[]> = {
  update: [Role.ADMIN, Role.OWNER],
  create: [Role.ADMIN, Role.OWNER],
  delete: [Role.ADMIN, Role.OWNER],
  read: [Role.ADMIN, Role.OWNER, Role.MEMBER, Role.VIEWER],
  execute: [Role.ADMIN, Role.OWNER, Role.MEMBER],
  invite: [Role.ADMIN, Role.OWNER],
  deleteMember: [Role.ADMIN, Role.OWNER],
  modifyOrg: [Role.OWNER],
  readAll: [Role.ADMIN, Role.OWNER]
};


export function hasPermission(role: Role, action: keyof typeof permissions){
  return permissions[action].includes(role);
}

export function canDeleteMember(
  currentUserRole: Role,
  targetUserRole: Role
): boolean {
  switch (currentUserRole) {
    case Role.OWNER:
      return targetUserRole !== Role.OWNER;

    case Role.ADMIN:
      return (
        targetUserRole === Role.MEMBER ||
        targetUserRole === Role.VIEWER
      );

    default:
      return false;
  }
}