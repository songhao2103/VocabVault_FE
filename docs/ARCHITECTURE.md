# Kiến trúc

## 1. Nguyên tắc

1. **Feature-based**: mỗi nghiệp vụ nằm trọn trong `src/features/<feature>` và chỉ lộ ra ngoài qua `index.ts`.
2. **Base không chứa business**: các lớp dùng chung (`components`, `services`, `stores`, `hooks`, `lib`, `utils`, `types`) không biết feature nào tồn tại. Kể cả permission cũng do feature tự khai báo.
3. **Phụ thuộc một chiều**, được ESLint kiểm tra (`no-restricted-imports` trong `eslint.config.js`).
4. **Một nơi cho mỗi mối quan tâm**: shape response của backend chỉ nằm ở `api-contract.ts`, lỗi chỉ được diễn giải ở `error-mapper.ts`, routes chỉ được ghép ở `app/router/registry.ts`.

## 2. Các lớp và luật phụ thuộc

```
app  ──►  features  ──►  components/{common,form,data-table,business}  ──►  components/ui
 │            │                     │
 └────────────┴─────────────────────┴──►  services · stores · hooks · lib · utils · types · constants
```

| Lớp                                                    | Được import                                                                                      | Không được import                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `app/`                                                 | mọi thứ                                                                                          | —                                                  |
| `features/*`                                           | components hệ thống, services, stores, hooks, lib, utils, types; feature khác **qua `index.ts`** | `components/ui/*`, `radix-ui`, `sonner`, `@/app/*` |
| `components/common`, `form`, `data-table`, `business`  | `components/ui`, services, hooks, lib, utils, types                                              | `features/*`, `app/*`                              |
| `components/ui`                                        | `lib/utils`                                                                                      | mọi lớp cao hơn                                    |
| `services`, `stores`, `hooks`, `lib`, `utils`, `types` | lẫn nhau theo nhu cầu                                                                            | `features/*`, `app/*`, components                  |

Thêm: cấm `../../` (dùng alias `@/`), cấm import sâu vào nội bộ feature khác.

### Đảo phụ thuộc (inversion)

Một số chỗ lớp dưới cần gọi vào lớp trên. Base giải quyết bằng **đăng ký lúc khởi động** thay vì import:

| Điểm nối                    | Lớp dưới khai báo                                      | Lớp trên đăng ký                                     |
| --------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| Token / refresh / hết phiên | `services/api/auth-bridge.ts` (`registerAuthHandlers`) | `features/auth/session.ts` (`setupAuthBridge`)       |
| Shape response backend      | `services/api/api-contract.ts`                         | `app/config/api.config.ts` (`configureApiContract`)  |
| Danh sách permission        | `types/permission.ts` (`PermissionRegistry`)           | mỗi feature augment interface                        |
| Routes / navigation         | `lib/router` (`defineRoutes`, `lazyPage`)              | `app/router/registry.ts`, `app/config/navigation.ts` |

## 3. Ba tầng component

```
ui/ (shadcn primitives, có thể regenerate bằng CLI)
  └─► common/ App*   ← API ổn định cho toàn dự án, gói chuẩn UX (loading, a11y, size, variant)
        └─► business/ & features/*/components   ← có ngữ nghĩa nghiệp vụ
```

- Feature **không** dùng trực tiếp `@/components/ui/*`. Muốn thêm hành vi → mở rộng App* component.
- Nâng cấp/thay shadcn chỉ ảnh hưởng tầng `common`.

## 4. Luồng khởi động (`src/main.tsx` → `src/app/app.tsx`)

1. `env` được validate (Zod).
2. Nếu `VITE_ENABLE_MOCK_API=true`: khởi động MSW worker trước khi render.
3. `configureApi()` → áp contract backend.
4. `createQueryClient()` → chính sách retry/toast/invalidate toàn cục.
5. `setupAuthBridge(queryClient)` → nối HTTP layer với session.
6. `initializeSession()` → khôi phục phiên từ token đã lưu (gọi `/auth/me`).
7. Render `AppProviders` (Query, theme, tooltip, confirm dialog, toaster) + `RouterProvider`.

## 5. Routing

```
RootLayout (title, scroll, navigation progress)
├── GuestRoute → AuthLayout → /login, /register
├── ProtectedRoute → MainLayout → PermissionProvider → routes của features
├── ErrorLayout → /403, /500
└── * → NotFound
```

- Mỗi route khai báo `handle: { title, breadcrumb, permission }`. `PermissionProvider` (`app/providers/permission-provider.tsx`) kiểm tra quyền của **mọi** route đang match và chuyển sang `/403` nếu thiếu, nên quyền đặt ở route cha áp cho cả route con.
- Trang được lazy-load bằng `lazyPage(() => import('./pages/x'), 'XPage')`.
- Breadcrumb và `document.title` sinh tự động từ `handle`.

## 6. State

| Loại                                         | Nơi lưu                                                 |
| -------------------------------------------- | ------------------------------------------------------- |
| Dữ liệu server                               | TanStack Query (không copy sang Zustand)                |
| Phiên đăng nhập (token, trạng thái)          | `stores/auth.store.ts` (persist `erp.auth`)             |
| Người dùng hiện tại + permission Set         | `stores/user.store.ts`                                  |
| Theme                                        | `stores/app-config.store.ts` (persist `erp.app-config`) |
| UI (sidebar, nhóm menu mở, loading overlay)  | `stores/ui.store.ts` (persist một phần `erp.ui`)        |
| Trạng thái bảng (page, sort, filter, search) | URL (`useServerTableState`)                             |
| Form                                         | React Hook Form                                         |

## 7. Xử lý lỗi

- HTTP → `toAppError()` → `AppError { kind, message, status, code, fieldErrors, traceId }`. Component không bao giờ thấy lỗi Axios.
- `kind`: `network`, `timeout`, `cancelled`, `validation`, `unauthorized`, `forbidden`, `not_found`, `conflict`, `business`, `server`, `unknown`.
- Lỗi render: `AppErrorBoundary` (reset theo pathname) và `errorElement` của router (`RouteErrorPage`).
- Chính sách toast/retry: `app/config/query-client.ts` (xem API_GUIDE).

## 8. Theme & design tokens

- Token màu OKLCH cho light/dark trong `src/styles/tokens.css`, ánh xạ sang Tailwind tại `globals.css` (`@theme inline`).
- Theme `light | dark | system`. Script nhỏ trong `index.html` đặt class `dark` trước khi React render, để tránh nháy màu.
- Thêm màu ngữ nghĩa `success`, `warning`, `info` ngoài bộ mặc định của shadcn.

## 9. Build

- Rolldown chia vendor thành `vendor-react`, `vendor-ui`, `vendor-data`; mỗi trang một chunk lazy.
- ExcelJS và MSW chỉ tải khi cần (export / mock mode).
