# Hướng dẫn tích hợp API

## 1. Các tầng

```
feature hooks (useUsers, useCreateUser)          ← React Query
   └─ feature queries (userQueries.list(...))    ← queryOptions: key + fn đi cùng nhau
        └─ feature api (usersApi)                ← gọi endpoint, không biết React
             └─ apiClient / createResourceService ← unwrap, validate, trả về dữ liệu đã typed
                  └─ httpClient (Axios + interceptors: auth, refresh, business error)
                       └─ api-contract            ← mọi giả định về shape response của backend
```

Component **chỉ** dùng hook của feature. Không gọi `apiClient` hay `axios` trực tiếp trong component.

## 2. apiClient

```ts
import { apiClient } from '@/services'

apiClient.get<User>(`/users/${id}`, { signal })
apiClient.post<User, CreateUserDto>('/users', payload)
apiClient.put / patch / delete apiClient.upload<FileDto>('/files', formData, { onUploadProgress })
const { blob, fileName } = await apiClient.download('/users/export', { params })
```

- Kết quả trả về là **payload đã unwrap** (bỏ envelope `{ success, data }` nếu có).
- `RequestOptions`: `params`, `signal`, `headers`, `timeout`, `skipAuth` (endpoint công khai), `skipAuthRefresh`, `schema` (Zod, validate runtime payload; sai shape → `AppError` kind `unknown`).
- Lỗi luôn là `AppError` (xem mục 5).

## 3. Resource service (CRUD chuẩn)

```ts
const resource = createResourceService<User, CreateUserDto, UpdateUserDto, UserFilters>('/users')
// resource.list(params, { signal }) → PagedResult<User>
// resource.getById(id) · create(dto) · update(id, dto) · remove(id)

export const usersApi = {
  ...resource,
  setStatus: (id: string, status: UserStatus) =>
    apiClient.patch<User>(buildUrl('/users/:id/status', { id }), { status }),
}
```

`ListParams` = `{ page (1-based), pageSize, search?, sort?: { field, direction }[], filters? }`, được serialize qua contract (mặc định: `?page=1&pageSize=10&search=..&orderBy=name asc,createdAt desc&status=active&status=locked`).

`PagedResult<T>` = `{ items, totalCount, page, pageSize, totalPages }`.

## 4. API Contract: thích nghi với backend

Mọi giả định về shape response nằm trong `src/services/api/api-contract.ts`. Mặc định hỗ trợ ASP.NET Core:

| Mục                    | Mặc định nhận diện                                                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Envelope               | `{ success \| succeeded \| isSuccess, data \| result \| value }`; không có envelope thì dùng nguyên body                                                                                      |
| Lỗi nghiệp vụ HTTP 200 | `success: false` → `AppError` kind `business`                                                                                                                                                 |
| Lỗi                    | `ProblemDetails` (`title`, `detail`, `traceId`), `ValidationProblemDetails` (`errors: { Field: [msg] }`), FluentValidation (`[{ propertyName, errorMessage }]`), envelope (`message`, `code`) |
| Tên field lỗi          | `Address.City` / `Items[0].Name` → `address.city` / `items.0.name` (khớp tên field của React Hook Form)                                                                                       |
| Phân trang             | `items \| data \| results \| records \| rows`, `totalCount \| total \| totalItems \| count`, `page \| pageNumber \| pageIndex (0-based)`, ...                                                 |
| Sort                   | `orderBy=field asc,field2 desc`                                                                                                                                                               |

Khi biết contract thật, override **từng phần** tại `src/app/config/api.config.ts`:

```ts
export function configureApi() {
  configureApiContract({
    unwrap: (body) => (body as { value: unknown }).value,
    serializeListParams: ({ page, pageSize, search, sort, filters }) => ({
      pageIndex: page - 1,
      pageSize,
      keyword: search,
      sortBy: sort?.[0]?.field,
      sortDesc: sort?.[0]?.direction === 'desc',
      ...filters,
    }),
  })
}
```

Có test cho contract mặc định: `src/services/api/api-contract.test.ts`.

## 5. Xử lý lỗi

`AppError { kind, message, status, code, fieldErrors, traceId }` với các getter `isValidation`, `isAuthError`, `isRetryable`.

| HTTP                            | kind           | Hành vi mặc định                                                     |
| ------------------------------- | -------------- | -------------------------------------------------------------------- |
| — (mất mạng)                    | `network`      | query: retry 2 lần (mutation không retry), toast                     |
| timeout / 408                   | `timeout`      | retry, toast                                                         |
| huỷ request                     | `cancelled`    | bỏ qua                                                               |
| 400/422 có `errors`             | `validation`   | **không toast**, form map lỗi vào field                              |
| 400 không có `errors`, 4xx khác | `business`     | toast message của backend                                            |
| 401                             | `unauthorized` | refresh token một lần rồi gửi lại request; thất bại → kết thúc phiên |
| 403                             | `forbidden`    | toast                                                                |
| 404                             | `not_found`    | trang tự hiển thị (`AppErrorState`)                                  |
| 409/412                         | `conflict`     | toast message của backend                                            |
| 5xx                             | `server`       | retry, toast thông điệp chung (không lộ lỗi nội bộ)                  |

Message mặc định tiếng Việt: `src/services/api/error-messages.ts`. Kiểm tra lỗi trong code:

```ts
if (isAppErrorKind(error, 'conflict')) ...
```

## 6. Token & refresh

- Interceptor gắn `Authorization: Bearer <token>`. Nếu token **đã hết hạn** (theo `expiresAt`), interceptor refresh **trước** khi gửi.
- Gặp 401: refresh theo cơ chế **single-flight** (nhiều request đồng thời chỉ gọi refresh một lần), sau đó gửi lại từng request.
- Refresh thất bại → `onSessionExpired` → xoá phiên, toast "Phiên đăng nhập đã hết hạn", chuyển về `/login?redirect=...`.
- HTTP layer không import store. Nó gọi các handler mà feature auth đăng ký (`registerAuthHandlers`).

## 7. React Query

### Query keys và query options

```ts
// users.keys.ts
export const userKeys = { ...createQueryKeys('users'), roles: () => ['users', 'roles'] as const }

// users.queries.ts
export const userQueries = {
  list: (params: ListParams<UserFilters>) =>
    queryOptions({
      queryKey: userKeys.list(params),
      queryFn: ({ signal }) => usersApi.list(params, { signal }),
      placeholderData: keepPreviousData, // giữ trang cũ khi chuyển trang
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }) => usersApi.getById(id, { signal }),
    }),
}

// hooks
export const useUsers = (params: ListParams<UserFilters>) => useQuery(userQueries.list(params))
```

Luôn truyền `signal` để request bị huỷ khi component unmount hoặc key đổi.

### Mutation khai báo bằng `meta`

```ts
export function useCreateUser() {
  return useMutation({
    mutationFn: (payload: CreateUserDto) => usersApi.create(payload),
    meta: {
      successMessage: 'Đã tạo người dùng', // toast khi thành công
      invalidates: [userKeys.lists(), userKeys.infinites()], // invalidate khi thành công
      // silent: true                                   // tắt toast lỗi
    },
  })
}
```

### Optimistic update

```ts
onMutate: async (id) => ({
  rollback: await removeEntitiesFromLists<User>(queryClient, userKeys.lists(), (u) => u.id === id),
}),
onError: (_e, _id, context) => context?.rollback(),
```

Có sẵn trong `@/lib/query`: `patchEntityInLists`, `removeEntitiesFromLists`, `getNextPage`, `flattenPages`.

### Chính sách toàn cục (`src/app/config/query-client.ts`)

- `staleTime` 30 giây; tắt refetch khi focus lại cửa sổ.
- Retry tối đa 2 lần, **chỉ** với lỗi tạm thời (network/timeout/5xx).
- Lỗi query lần tải đầu: trang tự hiển thị. Lỗi refetch nền: toast (trừ khi `meta.silent`).
- Lỗi mutation: toast, trừ `validation`, `unauthorized`, `cancelled`.
- Kiểu lỗi mặc định là `AppError` (`src/types/react-query.d.ts`), nên `error.kind` có type mà không cần cast.

## 8. Mock API (MSW)

- `VITE_ENABLE_MOCK_API=true` → `src/mocks/browser.ts` chạy trong trình duyệt. Test dùng `src/mocks/node.ts`.
- Dữ liệu: `src/mocks/db.ts`. Handlers theo feature: `src/mocks/handlers/*.handlers.ts`.
- Mock trả đúng định dạng ASP.NET (ProblemDetails, ValidationProblemDetails, 401/403), token có TTL 5 phút để thử luồng refresh.
- Thêm endpoint: tạo handler, dùng `apiUrl('/path')`, `authorize(request, 'perm.code')`, `validationProblem({...})`, rồi đăng ký trong `src/mocks/handlers/index.ts`.
