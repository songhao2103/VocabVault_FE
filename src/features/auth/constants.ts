/** Demo credentials served by the mock API (src/mocks/db.ts). */
export const DEMO_ACCOUNTS = [
  { email: 'admin@example.com', password: 'Admin@123', note: 'Hoạt động' },
  { email: 'viewer@example.com', password: 'Viewer@123', note: 'Hoạt động' },
  { email: 'locked@example.com', password: 'Locked@123', note: 'Bị khoá (isLocked)' },
] as const
