# Xác thực & phân quyền

## 1. Tổng quan

| Thành phần                                                                            | Vị trí                                                                             |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Gọi API login/refresh/logout/me, DTO, mapper                                          | `src/features/auth/`                                                               |
| Vòng đời phiên (`startSession`, `endSession`, `initializeSession`, `setupAuthBridge`) | `src/features/auth/session.ts`                                                     |
| Token + trạng thái phiên (persist `erp.auth`)                                         | `src/stores/auth.store.ts`                                                         |
| User hiện tại + tập permission đã resolve                                             | `src/stores/user.store.ts`                                                         |
| Gắn token, refresh, hết phiên                                                         | `src/services/interceptors/*`, `src/services/api/auth-bridge.ts`                   |
| Guards                                                                                | `src/app/router/route-guards.tsx`, `src/app/providers/permission-provider.tsx`     |
| Kiểm tra quyền                                                                        | `src/utils/permission.ts`, `usePermission`, `useCan`, `<Can>`, `<PermissionGuard>` |

## 2. Luồng xác thực

```
Login form ──► POST /auth/login ──► { accessToken, refreshToken, expiresIn }
          └─► startSession(tokens) ──► GET /auth/me ──► user + roles + permissions
                                               └─► status = 'authenticated' → chuyển tới ?redirect

F5 / mở lại ──► initializeSession() ──► có token? ──► GET /auth/me (refresh nếu cần)
                                         └─ không ──► 'unauthenticated'

Request ──► token hết hạn? ──► refresh trước (single-flight) ──► gửi request
        └─► 401 ──► refresh (single-flight) ──► gửi lại 1 lần
                     └─ refresh lỗi ──► endSession() + toast "Phiên đăng nhập đã hết hạn" ──► /login?redirect=...

Logout ──► POST /auth/logout (bỏ qua lỗi) ──► endSession(): xoá token, user, toàn bộ cache React Query
```

`status`: `idle` → `authenticating` → `authenticated` | `unauthenticated`. Trong lúc `idle/authenticating`, guard hiển thị màn hình chờ, để không nháy sang trang login.

### Điều chỉnh theo backend

- DTO: `src/features/auth/types.ts` (`TokenResponse`, `MeResponse`).
- Mapper DTO → model nội bộ: `src/features/auth/mappers.ts` (`toAuthTokens`, `toAuthUser`).
- Endpoint: `src/features/auth/api/auth.endpoints.ts`.

Phần còn lại của app chỉ dùng `AuthTokens` và `AuthUser` (`src/types/auth.ts`).

### Bảo mật token

Base lưu access/refresh token trong `localStorage` để chạy được ngay với mọi backend. Với môi trường production, **khuyến nghị**:

- refresh token đặt trong cookie `HttpOnly; Secure; SameSite=Strict`, do backend set (khi đó bỏ `refreshToken` khỏi `auth.store` và gọi `/auth/refresh` với `withCredentials`);
- access token có thời hạn ngắn, chỉ lưu trong bộ nhớ (bỏ `persist` của auth store);
- bật CSP để giảm rủi ro XSS.

Chỉ cần sửa `auth.store.ts` và `session.ts`; HTTP layer không đổi.

## 3. Guards (route)

| Guard                | Hành vi                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ProtectedRoute`     | Chưa đăng nhập → `/login?redirect=<url hiện tại>`                                                                                                                              |
| `GuestRoute`         | Đã đăng nhập → chuyển tới `redirect` (đã kiểm tra an toàn bằng `getSafeRedirect`, chặn open redirect) hoặc `/`                                                                 |
| `PermissionProvider` | Bọc mọi trang cần đăng nhập. Chờ tải quyền xong rồi kiểm tra `handle.permission` của **mọi** route đang match; thiếu quyền → redirect sang `/403`; tải quyền lỗi → cho thử lại |

```ts
export const userRoutes = defineRoutes([
  {
    path: '/users',
    handle: { breadcrumb: 'Người dùng', permission: USER_PERMISSIONS.view }, // áp cho mọi route con
    children: [
      { index: true, lazy: lazyPage(() => import('./pages/users-list-page'), 'UsersListPage') },
      {
        path: 'import',
        handle: { permission: { allOf: [USER_PERMISSIONS.create, USER_PERMISSIONS.update] } },
        lazy: ...,
      },
    ],
  },
])
```

## 4. RBAC

### Mô hình

```
quyền hiệu lực = quyền gán trực tiếp cho user  ∪  quyền của mọi role của user
```

- `*`: toàn quyền (super admin).
- `users.*`: mọi quyền trong namespace `users` (`users.view`, `users.create`, ...).
- Mã quyền dạng `<module>.<action>` và **phải trùng với mã backend**. Frontend chỉ dùng quyền để ẩn/hiện; backend vẫn phải kiểm tra quyền ở mọi endpoint.

### Khai báo quyền trong feature (không hardcode trong base)

```ts
// features/orders/constants/permissions.ts
export const ORDER_PERMISSIONS = {
  view: 'orders.view',
  create: 'orders.create',
  approve: 'orders.approve',
} as const
export type OrderPermission = ValueOf<typeof ORDER_PERMISSIONS>

declare module '@/types/permission' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- declaration merging
  interface PermissionRegistry extends Record<OrderPermission, true> {}
}
```

Sau khi đăng ký, kiểu `Permission` trở thành union của mọi mã quyền. Gõ sai (`'orders.aprove'`) sẽ **lỗi khi compile** ở mọi nơi: `<Can>`, `usePermission`, `handle.permission`, `NavItem.permission`.

### Kiểm tra quyền

```tsx
// JSX
<Can I={ORDER_PERMISSIONS.approve}><AppButton>Duyệt</AppButton></Can>
<Can anyOf={[ORDER_PERMISSIONS.create, ORDER_PERMISSIONS.approve]}>...</Can>
<Can I={ORDER_PERMISSIONS.approve} fallback={<span>Chỉ xem</span>}>...</Can>

// Logic
const { can, canAny, canAll, check, hasRole } = usePermission()
const canApprove = useCan(ORDER_PERMISSIONS.approve)

// Khối nội dung
<PermissionGuard requirement={{ allOf: [...] }} fallback={<AppAlert variant="warning">Không có quyền</AppAlert>}>...</PermissionGuard>

// Ngoài React (thuần)
hasPermission(useUserStore.getState().permissions, 'orders.view')
```

`PermissionRequirement` = `Permission | { anyOf: Permission[] } | { allOf: Permission[] }`.

### Menu

`NavItem.permission` ẩn mục menu khi người dùng không có quyền. Nhóm menu không còn mục con nào thì tự ẩn; section rỗng cũng ẩn.

## 5. Dùng thông tin phiên trong component

```ts
const { user, roleNames, isAuthenticated } = useAuth()
const login = useLogin() // từ '@/features/auth'
const register = useRegister() // đăng ký xong là đăng nhập luôn
const logout = useLogout()
```

## 6. Test

- `mockSession(['users.view'])` (mặc định `['*']`) / `resetSession()` trong `src/test/test-utils.tsx` giả lập đăng nhập.
- Test integration cho login/refresh/hết phiên: `src/features/auth/auth.test.tsx`.
- Logic quyền: `src/utils/permission.test.ts`.
