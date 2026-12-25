/**
 * In-memory mock database. Deterministic seed so tests and demos are stable.
 * Resets on page reload.
 */
import type { UserInfoDto } from '@/features/auth'

/** Legacy demo user shape used only by the mock handlers (not the real API contract). */
export type UserStatus = 'active' | 'inactive' | 'locked'
export interface User {
  id: string
  userName: string
  fullName: string
  email: string
  phoneNumber?: string | null
  roleId: string
  roleName: string
  status: UserStatus
  department?: string | null
  dateOfBirth?: string | null
  avatarUrl?: string | null
  createdAt: string
}

export interface MockRole {
  id: string
  name: string
  permissions: string[]
}

export interface MockAccount {
  userId: string
  userName: string
  email: string
  /** Missing for accounts created with Google: they cannot use the password login. */
  password?: string
  avatar?: string | null
  isLocked?: boolean
  roleId: string
  /** Permissions granted directly to the account (on top of its role). */
  permissions: string[]
}

export const roles: MockRole[] = [
  { id: 'r-admin', name: 'Quản trị viên', permissions: ['*'] },
  { id: 'r-manager', name: 'Quản lý', permissions: ['users.view', 'users.create', 'users.update'] },
  { id: 'r-viewer', name: 'Nhân viên', permissions: ['users.view'] },
]

export const accounts: MockAccount[] = [
  {
    userId: 'u-admin',
    userName: 'admin',
    email: 'admin@example.com',
    password: 'Admin@123',
    roleId: 'r-admin',
    permissions: [],
  },
  // Direct permission on top of the role: shows RBAC union.
  {
    userId: 'u-manager',
    userName: 'manager',
    email: 'manager@example.com',
    password: 'Manager@123',
    roleId: 'r-manager',
    permissions: ['users.export'],
  },
  {
    userId: 'u-viewer',
    userName: 'viewer',
    email: 'viewer@example.com',
    password: 'Viewer@123',
    roleId: 'r-viewer',
    permissions: [],
  },
  {
    userId: 'u-locked',
    userName: 'locked',
    email: 'locked@example.com',
    password: 'Locked@123',
    isLocked: true,
    roleId: 'r-viewer',
    permissions: [],
  },
]

const LAST = [
  'Nguyễn',
  'Trần',
  'Lê',
  'Phạm',
  'Hoàng',
  'Huỳnh',
  'Phan',
  'Vũ',
  'Võ',
  'Đặng',
  'Bùi',
  'Đỗ',
]
const MIDDLE = ['Văn', 'Thị', 'Minh', 'Ngọc', 'Hữu', 'Thanh', 'Quốc', 'Gia']
const FIRST = [
  'An',
  'Bình',
  'Châu',
  'Dũng',
  'Giang',
  'Hà',
  'Hải',
  'Hùng',
  'Khánh',
  'Lan',
  'Linh',
  'Mai',
  'Nam',
  'Phúc',
  'Quân',
  'Sơn',
  'Trang',
  'Tuấn',
  'Vy',
  'Yến',
]
const DEPARTMENTS = ['Kinh doanh', 'Kế toán', 'Nhân sự', 'Kỹ thuật', 'Marketing', null]
const STATUSES: UserStatus[] = ['active', 'active', 'active', 'inactive', 'locked']

function ascii(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

function roleName(roleId: string) {
  return roles.find((role) => role.id === roleId)?.name ?? roleId
}

function seedUsers(count: number): User[] {
  const fixed: User[] = [
    {
      id: 'u-admin',
      userName: 'admin',
      fullName: 'Quản Trị Viên',
      email: 'admin@example.com',
      phoneNumber: '0901234567',
      roleId: 'r-admin',
      roleName: roleName('r-admin'),
      status: 'active',
      department: 'Kỹ thuật',
      dateOfBirth: '1990-01-15',
      createdAt: '2025-01-01T08:00:00.000Z',
    },
    {
      id: 'u-manager',
      userName: 'manager',
      fullName: 'Trần Quản Lý',
      email: 'manager@example.com',
      phoneNumber: '0912345678',
      roleId: 'r-manager',
      roleName: roleName('r-manager'),
      status: 'active',
      department: 'Kinh doanh',
      dateOfBirth: '1988-06-20',
      createdAt: '2025-01-02T08:00:00.000Z',
    },
    {
      id: 'u-viewer',
      userName: 'viewer',
      fullName: 'Lê Nhân Viên',
      email: 'viewer@example.com',
      phoneNumber: null,
      roleId: 'r-viewer',
      roleName: roleName('r-viewer'),
      status: 'active',
      department: 'Nhân sự',
      dateOfBirth: null,
      createdAt: '2025-01-03T08:00:00.000Z',
    },
  ]
  const generated = Array.from({ length: count }, (_, i): User => {
    const last = LAST[i % LAST.length] as string
    const middle = MIDDLE[(i * 3) % MIDDLE.length] as string
    const first = FIRST[(i * 7) % FIRST.length] as string
    const fullName = `${last} ${middle} ${first}`
    const userName = `${ascii(first)}.${ascii(last)}${i + 1}`
    const roleId = i % 9 === 0 ? 'r-manager' : 'r-viewer'
    return {
      id: `u-${1000 + i}`,
      userName,
      fullName,
      email: `${userName}@example.com`,
      phoneNumber:
        i % 4 === 0 ? null : `09${String(10_000_000 + ((i * 7_654_321) % 89_999_999)).slice(0, 8)}`,
      roleId,
      roleName: roleName(roleId),
      status: STATUSES[i % STATUSES.length] as UserStatus,
      department: DEPARTMENTS[i % DEPARTMENTS.length] ?? null,
      dateOfBirth: `19${70 + (i % 30)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
      createdAt: new Date(Date.UTC(2025, 1, 1) + i * 2.7 * 86_400_000).toISOString(),
    }
  })
  return [...fixed, ...generated]
}

export const db = {
  users: seedUsers(134),
  notifications: [
    {
      id: 'n1',
      title: 'Người dùng mới đăng ký',
      message: 'Có 3 tài khoản chờ duyệt',
      createdAt: new Date(Date.now() - 4 * 60_000).toISOString(),
      isRead: false,
      link: '/users',
    },
    {
      id: 'n2',
      title: 'Sao lưu dữ liệu hoàn tất',
      createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
      isRead: false,
      link: null,
    },
    {
      id: 'n3',
      title: 'Cập nhật hệ thống',
      message: 'Phiên bản 1.2.0 đã được triển khai',
      createdAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
      isRead: true,
      link: null,
    },
  ],
}

export function resetDb() {
  db.users = seedUsers(134)
  db.notifications.forEach((n, i) => (n.isRead = i === 2))
}

export function findRole(roleId: string) {
  return roles.find((role) => role.id === roleId)
}

export function getRoleName(roleId: string) {
  return roleName(roleId)
}

export function effectivePermissions(account: MockAccount): Set<string> {
  return new Set([...account.permissions, ...(findRole(account.roleId)?.permissions ?? [])])
}

/** `userInfo` of the login response, serialized like the C# DTO (value objects → `{ value }`). */
export function toUserInfo(account: MockAccount): UserInfoDto {
  const user = db.users.find((u) => u.id === account.userId)
  return {
    id: account.userId,
    email: { value: account.email },
    phoneNumber: user?.phoneNumber ? { value: user.phoneNumber } : null,
    userName: account.userName,
    avatar: account.avatar ?? null,
    isLocked: account.isLocked ?? false,
  }
}

export { ascii }
