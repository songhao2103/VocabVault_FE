/** Backend permission codes checked by this feature's menu and routes. */
export const USER_PERMISSIONS = {
  /** `GET /api/users` */
  view: 'User.View',
  /** Roles and permissions of a user (detail page). */
  viewAccess: 'UserAccess.View',
} as const
