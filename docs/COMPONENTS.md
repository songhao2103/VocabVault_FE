# Component hệ thống

Import từ barrel tương ứng:

```ts
import { AppButton, AppDialog, appToast, useConfirm, Can, PageContainer } from '@/components/common'
import { useAppForm, AppForm, FormInput } from '@/components/form'
import { DataTable, useDataTable } from '@/components/data-table'
import { StatusBadge, EntitySelector, SearchFilter } from '@/components/business'
```

> **Quy tắc:** feature không import `@/components/ui/*` (shadcn), `radix-ui` hay `sonner`. ESLint sẽ báo lỗi. Cần thêm hành vi thì mở rộng component App*.

Xem trực tiếp mọi component tại trang **Showcase → Components** (`/showcase/components`).

## Bố cục trang

| Component       | Props chính                                                                                              | Ghi chú                                                |
| --------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `PageContainer` | `title`, `description`, `actions`, `width: 'default' \| 'full' \| 'narrow'`, `documentTitle`             | Khung chuẩn của mỗi trang, gồm header và vùng nội dung |
| `PageHeader`    | `title`, `description`, `actions`                                                                        | Dùng riêng khi cần                                     |
| `AppCard`       | `title`, `description`, `actions`, `footer`, `contentClassName`                                          |                                                        |
| `AppTabs`       | `items: { value, label, content, icon?, disabled?, hidden? }[]`, `value`/`defaultValue`, `onValueChange` |                                                        |

```tsx
<PageContainer title="Người dùng" description="..." actions={<AppButton>Thêm</AppButton>}>
  ...
</PageContainer>
```

## Nhập liệu

| Component                   | Props chính                                                                                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppButton`                 | `variant: primary \| secondary \| outline \| ghost \| destructive \| link`, `size: xs \| sm \| md \| lg \| icon \| icon-sm \| icon-xs`, `loading`, `loadingText`, `leftIcon`, `rightIcon`, `fullWidth`, `asChild` |
| `AppInput`                  | mọi prop của `<input>`, cùng `invalid`, `startAdornment`, `endAdornment`, `onClear` (hiện nút xoá)                                                                                                                |
| `AppTextarea`               | `invalid`, `showCount` (đếm theo `maxLength`)                                                                                                                                                                     |
| `AppSelect`                 | `options: Option[] \| { label, options }[]`, `value`, `onValueChange`, `placeholder`, `size`, `invalid`                                                                                                           |
| `AppCheckbox`               | `checked` (gồm `'indeterminate'`), `onCheckedChange`, `label`, `description`                                                                                                                                      |
| `AppSwitch`                 | `checked`, `onCheckedChange`, `label`, `description`                                                                                                                                                              |
| `AppRadioGroup`             | `options`, `value`, `onValueChange`, `orientation`                                                                                                                                                                |
| `AppDatePicker`             | `value: Date \| null`, `onChange`, `minDate`, `maxDate`, `displayFormat` (mặc định `dd/MM/yyyy`), `clearable`                                                                                                     |
| `EntitySelector` (business) | chọn entity bất đồng bộ có tìm kiếm và infinite loading: `items`, `getKey`, `getLabel`, `value`, `onChange`, `onSearchChange`, `hasMore`, `onLoadMore`                                                            |
| `SearchFilter` (business)   | ô tìm kiếm có debounce + popover bộ lọc nâng cao, dùng cho trang không dùng DataTable                                                                                                                             |

`Option` = `{ label: string; value: string; disabled?: boolean; description?: string }` (`@/types/common`).

Trong form, **dùng `Form*` controls** (xem FORM_GUIDE) thay vì gắn App* thủ công.

## Overlay

| Component                  | Dùng khi                                                                                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppDialog`                | Modal: `title`, `description`, `footer`, `size: sm \| md \| lg \| xl \| full`, `preventClose` (khoá đóng khi đang submit), `trigger` hoặc `open`/`onOpenChange` |
| `AppDrawer`                | Panel trượt: `side`, `size`, `footer`                                                                                                                           |
| `AppConfirmDialog`         | Hộp xác nhận khai báo (controlled)                                                                                                                              |
| `useConfirm()`             | Xác nhận kiểu lệnh, **ưu tiên dùng**                                                                                                                            |
| `AppPopover`, `AppTooltip` |                                                                                                                                                                 |
| `AppDropdown`              | `trigger`, `items` khai báo: `item`, `checkbox`, `separator`, `label`, `sub`; mỗi item hỗ trợ `hidden`, `destructive`                                           |
| `AppFloatingWindow`        | Cửa sổ nổi **không modal**, kéo thả được bằng thanh tiêu đề, không đóng khi click ra ngoài. Mở lần đầu cạnh nút bấm như popover; xem ví dụ bên dưới             |

```tsx
const confirm = useConfirm()

// Dialog giữ mở + spinner tới khi onConfirm xong; nếu lỗi, dialog vẫn mở (mutation tự toast lỗi).
await confirm({
  title: `Xoá "${user.fullName}"?`,
  description: 'Thao tác này không thể hoàn tác.',
  variant: 'destructive',
  confirmText: 'Xoá',
  onConfirm: () => deleteUser.mutateAsync(user.id),
})

// Hoặc chỉ lấy kết quả boolean
if (await confirm({ title: 'Rời trang?' })) navigate(-1)
```

### `AppFloatingWindow`: cửa sổ nổi kéo thả

Dùng khi người dùng cần vừa xem cửa sổ vừa thao tác trên trang (chat, ghi chú, tra cứu). Nhiều cửa sổ có thể mở cùng lúc; cửa sổ được bấm gần nhất nằm trên cùng. Cửa sổ luôn nằm trong màn hình (kể cả khi thu nhỏ trình duyệt hoặc nội dung dài ra). Render qua portal nhưng vẫn trong cây React, nên dùng được context (ví dụ `useFormContext`). Nội dung chỉ được mount khi mở.

| Prop                                  | Mặc định            | Ý nghĩa                                                                                                          |
| ------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `trigger`                             |                     | Phần tử bấm để mở/đóng; cũng là mốc vị trí lần mở đầu                                                            |
| `anchorRef`                           |                     | Mốc vị trí khi không có `trigger`; không có cả hai thì cửa sổ ở giữa màn                                         |
| `open`, `onOpenChange`, `defaultOpen` |                     | Controlled hoặc uncontrolled                                                                                     |
| `placement`, `offset`                 | `bottom-start`, `4` | `bottom-start \| bottom-end \| top-start \| top-end`; tự lật nếu không đủ chỗ                                    |
| `title`, `headerActions`, `footer`    |                     | Thanh tiêu đề (vùng kéo), nút thêm trên thanh tiêu đề, chân cửa sổ                                               |
| `width`                               | `24rem`             | Không bao giờ rộng hơn màn hình                                                                                  |
| `draggable`                           | `true`              | Kéo bằng thanh tiêu đề (nút/ô nhập trên thanh không kích hoạt kéo; thêm `data-no-drag` để loại trừ phần tử khác) |
| `closeOnOutsideClick`                 | `false`             | `true` để đóng khi click ra ngoài như popover                                                                    |
| `closeOnEscape`                       | `true`              | Đóng bằng Esc khi focus đang trong cửa sổ                                                                        |
| `resetPositionOnOpen`                 | `true`              | `false`: mở lại đúng chỗ người dùng đã kéo tới                                                                   |

```tsx
<AppFloatingWindow
  title="Hỏi AI"
  placement="bottom-end"
  width="26rem"
  trigger={
    <AppButton size="icon-xs" variant="ghost" aria-label="Hỏi AI">
      <MessageCircleQuestion />
    </AppButton>
  }
>
  <AiAskChat field="General" getContext={() => ({})} />
</AppFloatingWindow>
```

## Hiển thị dữ liệu

| Component                | Ghi chú                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `AppBadge`               | `variant: default \| secondary \| outline \| destructive \| success \| warning \| info`, `dot`, `icon`                          |
| `StatusBadge` (business) | `status` + `config: Record<Status, { label, variant }>` do feature định nghĩa                                                   |
| `AppAvatar`              | `name` (sinh chữ viết tắt), `src`, `size`                                                                                       |
| `AppTable`               | Bảng tĩnh đơn giản: `columns: { key, header, cell, align?, className? }[]`, `data`, `rowKey`. Bảng nghiệp vụ dùng **DataTable** |
| `AppPagination`          | `page`, `totalPages`, `onPageChange`                                                                                            |
| `AppProgress`            | `value`, `max`, `variant`, `showLabel`                                                                                          |

## Trạng thái

| Component                                            | Ghi chú                                                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `AppLoading`                                         | `variant: inline \| page`, `text`                                                           |
| `LoadingOverlay`                                     | Toàn màn hình, điều khiển qua `withLoadingOverlay(promise, message)` từ `@/stores/ui.store` |
| `AppSkeleton`, `AppSkeletonText`, `AppSkeletonTable` |                                                                                             |
| `AppEmptyState`                                      | `icon`, `title`, `description`, `action`                                                    |
| `AppErrorState`                                      | `error` (tự lấy message từ `AppError`), `onRetry`                                           |
| `AppErrorBoundary`                                   | Bắt lỗi render; `resetKeys`                                                                 |

## Phản hồi

| Component         | Ghi chú                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `appToast`        | `success`, `info`, `warning`, `error(messageOrError)` (nhận thẳng `AppError` và hiện mã tra cứu `traceId`), `promise`, `dismiss` |
| `AppAlert`        | `variant: info \| success \| warning \| error \| neutral`, `title`, `onClose`, `action`                                          |
| `AppNotification` | Danh sách thông báo: `items`, `onItemClick`, `onMarkAllRead`                                                                     |

```ts
appToast.success('Đã lưu')
appToast.error(error) // AppError | unknown
appToast.promise(save(), { loading: 'Đang lưu...', success: 'Đã lưu' })
```

Lưu ý: lỗi mutation đã được **toast tự động** bởi QueryClient (trừ lỗi validation). Không gọi `appToast.error` lần nữa trong `onError`.

## Phân quyền

```tsx
<Can I={USER_PERMISSIONS.create}><AppButton>Thêm</AppButton></Can>
<Can anyOf={[USER_PERMISSIONS.update, USER_PERMISSIONS.delete]}>...</Can>
<Can I={USER_PERMISSIONS.delete}>{(allowed) => <AppButton disabled={!allowed}>Xoá</AppButton>}</Can>

<PermissionGuard requirement={USER_PERMISSIONS.view} fallback={<p>Không có quyền</p>}>
  ...
</PermissionGuard>
```

Trong logic: `const { can, canAny, canAll, check, hasRole } = usePermission()` hoặc `useCan(requirement)`.

## Thêm component hệ thống mới

1. Nếu cần primitive mới: `npx shadcn@latest add <name>`. Sau đó kiểm tra file sinh ra import `cn` từ `@/lib/utils` và không kéo thêm `next-themes`.
2. Tạo `src/components/common/app-<name>.tsx` bọc primitive, với API tối giản, có JSDoc và `@example`.
3. Export trong `src/components/common/index.ts`, thêm demo vào trang showcase.
