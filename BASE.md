# PROMPT: BUILD REACT ERP BASE

## 1. Vai trò

Bạn là Senior Frontend Architect, có kinh nghiệm thiết kế và phát triển các hệ thống Enterprise, ERP, CMS bằng React và TypeScript.

Nhiệm vụ của bạn là phân tích source code hiện tại (nếu có), thiết kế kiến trúc và triển khai một bộ **React ERP Base** có khả năng tái sử dụng cho nhiều dự án khác nhau.

Đây không phải một ứng dụng nghiệp vụ hoàn chỉnh. Đây là nền tảng frontend chứa các cấu hình, kiến trúc, component dùng chung, hooks, utilities và các module nền tảng để những dự án sau có thể sử dụng lại.

Ưu tiên hàng đầu:

- Clean Architecture ở mức frontend, phân tách rõ trách nhiệm.
- Feature-based Architecture.
- Component-driven Development.
- Reusability.
- Type Safety.
- Maintainability.
- Extensibility.
- Không phụ thuộc chặt chẽ vào thư viện UI bên ngoài.

## 2. Công nghệ bắt buộc

| Thành phần   | Công nghệ       |
| ------------ | --------------- |
| Framework    | React           |
| Build Tool   | Vite            |
| Language     | TypeScript      |
| CSS          | Tailwind CSS v4 |
| UI Library   | shadcn/ui       |
| Router       | React Router    |
| Server State | TanStack Query  |
| Table        | TanStack Table  |
| Client State | Zustand         |
| Form         | React Hook Form |
| Validation   | Zod             |
| HTTP Client  | Axios           |
| Icons        | Lucide React    |

Sử dụng các phiên bản stable, tương thích với nhau tại thời điểm triển khai.

Không tự ý thay thế công nghệ trong danh sách trên. Nếu phát hiện vấn đề tương thích, hãy phân tích và đề xuất trước khi thay đổi.

## 3. Nguyên tắc kiến trúc

### 3.1. Feature-based Architecture

Tổ chức source code theo từng feature/module.

Mỗi feature có thể chứa:

- components
- hooks
- services
- api
- types
- schemas
- constants
- pages
- routes

Không gom toàn bộ component, hooks hoặc API của mọi module vào một thư mục chung.

Các thành phần thực sự dùng chung mới được đưa vào thư mục global.

### 3.2. Component Layering

Thiết kế component thành ba tầng:

**Layer 1 - UI Primitives**

- Chứa các component gốc từ shadcn/ui.
- Source code được quản lý trực tiếp trong project.
- Không viết logic nghiệp vụ tại tầng này.
- Có thể tùy chỉnh source theo nhu cầu.

**Layer 2 - System Components**

- Là các component chuẩn hóa của hệ thống.
- Không để các feature import trực tiếp shadcn/ui.
- Có API và naming convention thống nhất.
- Có thể thay đổi thư viện UI phía dưới mà không ảnh hưởng đến toàn bộ feature.

Ví dụ:

- AppButton
- AppInput
- AppSelect
- AppDialog
- AppDatePicker
- AppCheckbox
- AppSwitch
- AppDropdown
- AppTooltip
- AppBadge
- AppPagination
- AppConfirmDialog

**Layer 3 - Business Components**

- Chứa các component kết hợp từ System Components.
- Phục vụ những nhu cầu có tính tái sử dụng trong nghiệp vụ.
- Không chứa nghiệp vụ đặc thù của một feature nếu không cần thiết.

Ví dụ:

- DataTable
- SearchFilter
- FormField
- EntitySelector
- StatusBadge

Không tạo wrapper máy móc cho tất cả component. Chỉ tạo abstraction khi nó mang lại giá trị thực tế.

### 3.3. Dependency Direction

- Feature có thể sử dụng các thành phần shared.
- Shared không được phụ thuộc vào feature.
- UI Primitives không được phụ thuộc vào System Components.
- Common Components không chứa logic nghiệp vụ.
- Không tạo circular dependency.
- Hạn chế cross-feature imports.

### 3.4. Type Safety

- Bật TypeScript strict mode.
- Hạn chế tối đa `any`.
- Không sử dụng `as any` để né lỗi TypeScript.
- Sử dụng generics khi xây dựng component dùng chung.
- Định nghĩa rõ request, response và domain types.
- Ưu tiên discriminated unions khi phù hợp.

## 4. Project Foundation

Thiết lập:

- React + Vite + TypeScript.
- Tailwind CSS v4.
- Path alias.
- ESLint.
- Prettier.
- TypeScript strict mode.
- Environment variables.
- Cấu hình import convention.
- Global CSS.
- CSS variables.
- Design tokens.

Phân biệt các môi trường:

- Development.
- Staging.
- Production.

Chưa triển khai Build và Deployment.

## 5. UI System

### 5.1. shadcn/ui

Tích hợp shadcn/ui theo mô hình quản lý source code trực tiếp trong project.

Tổ chức các UI Primitives thành từng component riêng.

Không để feature phụ thuộc trực tiếp vào cấu trúc hoặc API nội bộ của shadcn/ui.

### 5.2. Theme System

Triển khai:

- Light Mode.
- Dark Mode.
- System Theme.
- Color Tokens.
- Typography.
- Border Radius.
- Spacing.
- Component Variants.

Thiết kế để có thể thay đổi giao diện toàn hệ thống từ một nơi.

## 6. Layout System

Xây dựng các layout:

- MainLayout.
- AuthLayout.
- ErrorLayout.

MainLayout bao gồm:

- Sidebar.
- Header.
- Main Content.
- Breadcrumb.
- Page Container.
- Navigation.
- User Menu.
- Theme Toggle.

Sidebar hỗ trợ:

- Expand / Collapse.
- Nested Navigation.
- Active Navigation.
- Permission-based Navigation.
- Responsive.
- Persist trạng thái.

Tổ chức layout để có thể thay đổi cấu trúc mà không ảnh hưởng đến feature.

## 7. Routing System

Sử dụng React Router.

Triển khai:

- Centralized Route Configuration.
- Nested Routes.
- Lazy Loading.
- Protected Routes.
- Permission-based Routes.
- Route Metadata.
- Breadcrumb Metadata.
- Page Title.
- Not Found Route.

Route của từng feature cần được định nghĩa độc lập và đăng ký vào hệ thống router.

Không viết toàn bộ route của ứng dụng trong một file lớn.

## 8. API & HTTP Client

Sử dụng Axios.

Triển khai:

- Axios Instance.
- Base URL Configuration.
- Request Interceptor.
- Response Interceptor.
- Authentication Token Handling.
- Refresh Token Handling.
- Global API Error Handling.
- Request Cancellation.
- API Response Types.
- API Endpoint Convention.

Tách biệt:

- HTTP Client.
- API Services.
- Feature API.
- Query Hooks.

Không gọi Axios trực tiếp trong component.

Không để các feature tự tạo Axios Instance riêng.

Thiết kế API layer có khả năng tích hợp với backend ASP.NET Core.

Không giả định một cấu trúc response cố định khi chưa có thông tin backend. Hãy định nghĩa contract có thể cấu hình và điều chỉnh.

## 9. State Management

Sử dụng Zustand.

Phân chia rõ:

- Authentication State.
- User State.
- Application Configuration State.
- UI State.
- Sidebar State.

Triển khai:

- Store Convention.
- Typed Store.
- Persist Middleware.
- Selectors.
- Store Composition khi cần thiết.

Không sử dụng Zustand để lưu dữ liệu server đã được TanStack Query quản lý.

## 10. Server State Management

Sử dụng TanStack Query.

Triển khai:

- QueryClient Configuration.
- Query Key Convention.
- Query Hooks Convention.
- Query Options.
- Mutation Convention.
- Cache Invalidation.
- Optimistic Updates.
- Error Handling.
- Retry Policy.
- Pagination.
- Infinite Query.

Mỗi feature quản lý query keys và query hooks của riêng mình.

Không gọi API trực tiếp từ component.

Không tạo một file query hooks khổng lồ cho toàn hệ thống.

## 11. Form System

Sử dụng React Hook Form và Zod.

Triển khai:

- Form Provider.
- Form Field.
- Form Label.
- Form Description.
- Form Error Message.
- Form Validation.
- Default Values.
- Submit Handling.
- Reset Form.
- Server Validation Error Mapping.

Tích hợp các System Components:

- AppInput.
- AppTextarea.
- AppSelect.
- AppDatePicker.
- AppCheckbox.
- AppRadio.
- AppSwitch.

Yêu cầu:

- Có thể tái sử dụng schema.
- Có thể tái sử dụng form field.
- Type-safe với Zod.
- Hỗ trợ validation phía client và lỗi validation từ backend.
- Không tạo abstraction khiến việc sử dụng React Hook Form trở nên phức tạp.

## 12. DataTable System

Đây là một trong những module quan trọng nhất của base.

Sử dụng TanStack Table để xây dựng hệ thống DataTable.

Tách biệt:

- Table Engine.
- Table UI.
- Table Toolbar.
- Table Pagination.
- Table Column Configuration.
- Table Actions.

Các tính năng cần hỗ trợ:

### Core

- Generic DataTable.
- Generic Column Definition.
- Column Visibility.
- Column Resizing.
- Column Ordering.
- Row Selection.
- Row Actions.
- Empty State.
- Loading State.
- Error State.

### Data Operations

- Client-side Pagination.
- Server-side Pagination.
- Sorting.
- Multi-column Sorting.
- Filtering.
- Global Search.
- Column Filtering.
- Debounced Search.

### Advanced

- Inline Editing.
- Bulk Actions.
- Row Expansion.
- Sticky Header.
- Custom Cell Rendering.
- Custom Toolbar.
- Custom Empty State.
- Export Excel.

Thiết kế API component để dễ sử dụng trong các feature.

Ví dụ định hướng:

- UserTable.
- ProductTable.
- CustomerTable.

Các feature chỉ cần truyền data, columns và cấu hình tương ứng.

Không hardcode API, endpoint hoặc nghiệp vụ cụ thể trong DataTable.

Phân biệt rõ server-side và client-side operations.

Không mặc định tải toàn bộ dữ liệu về frontend để xử lý nếu backend hỗ trợ phân trang.

## 13. Authentication & Authorization

Xây dựng framework authentication và authorization có thể tích hợp với backend.

### Authentication

- Login.
- Logout.
- Current User.
- Access Token Management.
- Refresh Token Management.
- Session Initialization.
- Unauthorized Handling.
- Token Expiration Handling.

### Authorization

Thiết kế RBAC theo hướng:

- User.
- Role.
- Permission.

Một user có thể nhận permission trực tiếp hoặc thông qua role.

Triển khai:

- Permission Constants.
- Permission Types.
- Permission Store hoặc Auth Context phù hợp.
- useAuth.
- usePermission.
- ProtectedRoute.
- PermissionGuard.
- Can Component.
- Permission-based Navigation.
- Permission-based Actions.

Hỗ trợ kiểm tra quyền tại:

- Route.
- Page.
- Component.
- Button.
- Action.

Không hardcode danh sách role và permission nghiệp vụ vào base.

Cho phép ứng dụng cấu hình permission theo backend thực tế.

Frontend authorization chỉ phục vụ trải nghiệm người dùng. Không được xem đây là cơ chế bảo mật thay thế authorization ở backend.

## 14. Common Components

Xây dựng các component dùng chung:

### Basic

- AppButton.
- AppInput.
- AppTextarea.
- AppSelect.
- AppCheckbox.
- AppRadio.
- AppSwitch.
- AppDatePicker.
- AppBadge.
- AppAvatar.

### Overlay

- AppDialog.
- AppDrawer.
- AppPopover.
- AppTooltip.
- AppDropdown.
- AppConfirmDialog.

### Data Display

- AppCard.
- AppTabs.
- AppTable.
- AppPagination.
- AppSkeleton.
- AppEmptyState.
- AppLoading.
- AppErrorState.

### Feedback

- AppToast.
- AppAlert.
- AppNotification.
- AppProgress.

Mỗi component cần:

- TypeScript Props rõ ràng.
- Hỗ trợ className khi phù hợp.
- Có thể custom style.
- Có API nhất quán.
- Có thể mở rộng.
- Có ví dụ sử dụng.

## 15. Feedback & Error Handling

Triển khai:

- Global Error Boundary.
- API Error Mapping.
- Validation Error Mapping.
- Toast Notification.
- Confirm Action.
- Loading Overlay.
- 403 Page.
- 404 Page.
- 500 Page.

Chuẩn hóa cách hiển thị lỗi.

Không hiển thị trực tiếp lỗi kỹ thuật hoặc stack trace cho người dùng cuối.

Phân biệt:

- Network Error.
- Authentication Error.
- Authorization Error.
- Validation Error.
- Business Error.
- Server Error.

## 16. Custom Hooks

Xây dựng các hooks dùng chung:

- useAuth.
- usePermission.
- useDebounce.
- usePagination.
- useDisclosure.
- useLocalStorage.
- useMediaQuery.
- useDocumentTitle.
- useQueryParams.
- useMounted.

Chỉ đưa vào shared hooks những logic thực sự có khả năng tái sử dụng.

## 17. Utilities & Helpers

Xây dựng các nhóm utilities:

- Date Utilities.
- Number Formatting.
- Currency Formatting.
- String Utilities.
- File Utilities.
- Excel Utilities.
- Validation Helpers.
- Permission Helpers.
- URL Helpers.
- Common Types.

Ưu tiên các hàm thuần (pure functions), có type rõ ràng và dễ unit test.

## 18. Developer Experience

Thiết lập quy chuẩn phát triển:

- Feature-based Architecture.
- Naming Convention.
- Folder Convention.
- Component Convention.
- Hooks Convention.
- API Service Convention.
- Query Keys Convention.
- Type Convention.
- Barrel Export Convention.
- Import Convention.
- Error Handling Convention.

Thiết lập:

- Unit Testing.
- Component Testing.
- Mock API.
- Testing Utilities.

Không tạo abstraction hoặc framework nội bộ không cần thiết.

## 19. Cấu trúc thư mục định hướng

Đây là cấu trúc tham khảo, có thể điều chỉnh nếu có lý do kiến trúc hợp lý.

```text
src/
├── app/
│   ├── providers/
│   ├── router/
│   ├── layouts/
│   └── config/
│
├── components/
│   ├── ui/
│   ├── common/
│   ├── form/
│   └── data-table/
│
├── features/
│   ├── auth/
│   ├── users/
│   └── ...
│
├── hooks/
│
├── services/
│   ├── api/
│   ├── interceptors/
│   └── types/
│
├── stores/
│
├── lib/
│
├── utils/
│
├── constants/
│
├── types/
│
├── assets/
│
└── styles/
```

## 20. Quy trình triển khai

Không triển khai toàn bộ một cách tùy tiện.

Thực hiện theo từng phase:

### Phase 1: Foundation

- Khởi tạo project.
- Cấu hình TypeScript.
- Cấu hình Tailwind.
- Tích hợp shadcn/ui.
- Xây dựng UI System.
- Xây dựng Layout.
- Xây dựng Routing.

### Phase 2: Data & State

- Axios.
- API Layer.
- TanStack Query.
- Zustand.
- Error Handling.
- Custom Hooks.

### Phase 3: Component System

- Common Components.
- Form System.
- DataTable System.
- Utilities.

### Phase 4: Application Infrastructure

- Authentication.
- Authorization.
- RBAC.
- Permission-based Navigation.
- Error Pages.
- Mock API.
- Testing.

Sau mỗi phase:

1. Kiểm tra cấu trúc source.
2. Chạy TypeScript Check.
3. Chạy Linter.
4. Chạy Unit Tests nếu có.
5. Chạy ứng dụng.
6. Kiểm tra các luồng hoạt động.
7. Sửa lỗi trước khi chuyển phase.

## 21. Yêu cầu về chất lượng code

- Không chỉ tạo folder và file rỗng.
- Không tạo component chỉ để minh họa mà không có khả năng sử dụng thực tế.
- Không sử dụng `any` tùy tiện.
- Không lạm dụng abstraction.
- Không lặp lại logic.
- Không đặt tất cả logic vào component.
- Không tạo một file chứa quá nhiều trách nhiệm.
- Không để feature phụ thuộc trực tiếp vào thư viện UI.
- Không trộn lẫn server state và client state.
- Không viết code giả hoặc TODO thay cho các chức năng đã cam kết triển khai.
- Không tự ý bỏ qua các hạng mục đã yêu cầu.

Mọi component và module quan trọng cần có ví dụ sử dụng thực tế.

## 22. Documentation

Tạo tài liệu Markdown:

- README.md: Tổng quan dự án và hướng dẫn cài đặt.
- ARCHITECTURE.md: Kiến trúc và nguyên tắc tổ chức source.
- COMPONENTS.md: Danh sách component và cách sử dụng.
- API_GUIDE.md: Quy chuẩn tích hợp API.
- FORM_GUIDE.md: Hướng dẫn xây dựng form.
- TABLE_GUIDE.md: Hướng dẫn sử dụng DataTable.
- AUTH_GUIDE.md: Authentication và Authorization.
- DEVELOPMENT_GUIDE.md: Quy chuẩn phát triển feature mới.

## 23. Cách làm việc với AI

Trước khi code:

1. Đọc toàn bộ source hiện tại nếu project đã tồn tại.
2. Kiểm tra package.json và các dependency.
3. Đánh giá cấu trúc hiện tại.
4. Đề xuất kiến trúc và kế hoạch triển khai.
5. Liệt kê các dependency cần cài đặt.
6. Chờ xác nhận nếu có quyết định kiến trúc lớn cần thay đổi so với yêu cầu.

Trong quá trình code:

- Triển khai từng phase.
- Không tự ý thay đổi kiến trúc đã thống nhất.
- Không xóa code hiện tại nếu chưa đánh giá ảnh hưởng.
- Ưu tiên code hoàn chỉnh thay vì ví dụ giả lập.
- Kiểm tra tính tương thích giữa các module.

Sau khi hoàn thành:

- Tổng kết các module đã triển khai.
- Liệt kê các chức năng chưa hoàn thành.
- Liệt kê các quyết định kiến trúc quan trọng.
- Hướng dẫn cách tạo một feature mới.
- Hướng dẫn cách sử dụng các System Components.
- Xác nhận kết quả TypeScript, Lint, Test và Build hiện tại (Build chỉ được kiểm tra, không triển khai hệ thống Build/Deployment riêng).

**Mục tiêu cuối cùng:** Một React ERP Base có kiến trúc rõ ràng, source code sạch, các component được chuẩn hóa, có thể sử dụng làm nền tảng cho nhiều hệ thống ERP/CMS khác nhau mà không phải xây dựng lại từ đầu.
