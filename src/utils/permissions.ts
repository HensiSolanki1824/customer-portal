import { USER_ROLE } from '../constants/common';

export const MENU_PERMISSIONS = {
  [USER_ROLE.ADMIN]: [
    'Home',
    'Shop',
    'Track',
    'My Orders',
    'Document Hub',
    'Organization',
    'Address Book',
    'Integrations',
    'Account Settings',
  ],
  [USER_ROLE.USER]: [
    'Home',
    'Shop',
    'Track',
    'My Orders',
    'Document Hub',
    'Address Book',
    'Account Settings',
  ],
};

export const hasMenuPermission = (
  userRole: string,
  menuName: string
): boolean => {
  if (!userRole || !MENU_PERMISSIONS[userRole]) {
    return false;
  }

  return MENU_PERMISSIONS[userRole].includes(menuName);
};

export const isAdmin = (userRole: string): boolean =>
  userRole === USER_ROLE.ADMIN;
