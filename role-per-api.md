# VocabVault API Contract

## Mục đích

Tài liệu này dành cho FE và AI sinh code tích hợp API. Chỉ mô tả API contract và mối liên hệ dữ liệu; không đặc tả nghiệp vụ chi tiết.

## Quy ước chung

- API prefix: `/api`.
- Identifier dùng UUID/GUID.
- Request/response dùng `application/json`.
- Trừ login, mọi endpoint yêu cầu:

```http
Authorization: Bearer <accesstoken>
```

- Base controller mặc định yêu cầu JWT authentication.

## Response envelope

Thành công:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "statusCode": 200
}
```

Thất bại:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "Role.NotFound",
    "message": "Role was not found.",
    "details": null
  },
  "statusCode": 404
}
```

| Field           | Kiểu                          | Ý nghĩa                    |
| --------------- | ----------------------------- | -------------------------- |
| `success`       | `boolean`                     | Kết quả request            |
| `data`          | `object`, `array` hoặc `null` | Payload thành công         |
| `error`         | `object` hoặc `null`          | Payload lỗi                |
| `statusCode`    | `number`                      | HTTP status code           |
| `error.code`    | `string`                      | Mã lỗi ổn định             |
| `error.message` | `string`                      | Nội dung lỗi               |
| `error.details` | `object` hoặc `null`          | Chi tiết validation nếu có |

Status code hiện dùng: `200`, `400`, `401`, `403`, `404`, `409`, `422`.

## Models

### `PermissionDto`

```json
{
  "id": "guid",
  "code": "string",
  "name": "string",
  "resource": "string",
  "action": "string",
  "description": "string hoặc null"
}
```

### `RoleDto`

```json
{
  "id": "guid",
  "code": "string",
  "name": "string",
  "description": "string hoặc null",
  "permissions": ["PermissionDto"]
}
```

### `UserRoleDto`

```json
{
  "roleId": "guid",
  "code": "string",
  "name": "string",
  "description": "string hoặc null"
}
```

### `LoginDto`

```json
{
  "accesstoken": "string",
  "refreshToken": "string",
  "userInfo": {
    "id": "guid",
    "email": {},
    "phoneNumber": {},
    "userName": "string hoặc null",
    "avatar": "string hoặc null",
    "isLocked": false
  }
}
```

Giữ nguyên spelling `accesstoken` theo contract hiện tại; không tự đổi thành `accessToken`.

## Authentication API

### `POST /api/auth/login`

Không yêu cầu Bearer token.

Request body:

```json
{
  "email": "user@example.com",
  "password": "string"
}
```

Response `data`: `LoginDto`.

Endpoint refresh token chưa có trong controller hiện tại.

## Permissions API

| Method | Route                                  | Response `data`   |
| ------ | -------------------------------------- | ----------------- |
| `GET`  | `/api/permissions`                     | `PermissionDto[]` |
| `GET`  | `/api/permissions/resource/{resource}` | `PermissionDto[]` |

`resource` là `string` path parameter.

## Roles API

| Method   | Route                                            | Response `data`   |
| -------- | ------------------------------------------------ | ----------------- |
| `GET`    | `/api/roles`                                     | `RoleDto[]`       |
| `GET`    | `/api/roles/{id}`                                | `RoleDto`         |
| `GET`    | `/api/roles/{id}/permissions`                    | `PermissionDto[]` |
| `POST`   | `/api/roles/{roleId}/permissions/{permissionId}` | `boolean`         |
| `DELETE` | `/api/roles/{roleId}/permissions/{permissionId}` | `boolean`         |

Các parameter `id`, `roleId`, `permissionId` là `Guid`.

## User access API

Base route: `/api/users`.

### User list

#### `GET /api/users`

Auth: bắt buộc.

Response `data`: `UserDto[]`.

```json
[
  {
    "id": "guid",
    "email": "user@example.com",
    "phoneNumber": "string hoặc null",
    "userName": "string hoặc null",
    "avatar": "string hoặc null",
    "isLocked": false
  }
]
```

API không trả về `password`.

| Method   | Route                                            | Response `data`   |
| -------- | ------------------------------------------------ | ----------------- |
| `GET`    | `/api/users/{userId}/roles`                      | `UserRoleDto[]`   |
| `GET`    | `/api/users/{userId}/permissions`                | `PermissionDto[]` |
| `GET`    | `/api/users/{userId}/effective-permissions`      | `PermissionDto[]` |
| `POST`   | `/api/users/{userId}/roles/{roleId}`             | `boolean`         |
| `DELETE` | `/api/users/{userId}/roles/{roleId}`             | `boolean`         |
| `POST`   | `/api/users/{userId}/permissions/{permissionId}` | `boolean`         |
| `DELETE` | `/api/users/{userId}/permissions/{permissionId}` | `boolean`         |

`userId`, `roleId`, `permissionId` đều là `Guid`.

## Mối liên hệ dữ liệu

```text
User
 ├── UserRole ─────> Role
 │                     └── RolePermission ─────> Permission
 └── UserPermission ───────────────────────────> Permission
```

- Một `User` có thể có nhiều `Role` qua quan hệ user-role.
- Một `Role` có thể có nhiều `Permission` qua quan hệ role-permission.
- Một `User` có thể có permission trực tiếp qua quan hệ user-permission.
- `/effective-permissions` là danh sách permission hiệu lực của user, gồm permission trực tiếp và permission thông qua role.
- `Permission` được mô tả bởi `code`, `resource`, `action`.
- `RoleDto.permissions` là permission thuộc role.

## Hướng dẫn cho AI sinh code FE

Tạo các model generic/tương ứng:

- `ApiResponse<T>`
- `ApiErrorResponse`
- `Permission`
- `Role`
- `UserRole`
- `LoginResponse`
- `UserInfo`

Tách API client theo nhóm:

- `AuthApi`: login.
- `PermissionsApi`: list và filter theo resource.
- `RolesApi`: list, detail, permissions, assign/remove permission.
- `UserAccessApi`: roles, direct permissions, effective permissions, assign/remove role và permission.

API client chỉ nên:

1. Xây dựng URL và HTTP method.
2. Gửi path parameter/body.
3. Gắn Bearer token bằng interceptor/middleware.
4. Deserialize `ApiResponse<T>`.
5. Trả lỗi theo `error.code`, `error.message`, `error.details`.

Không tự thêm endpoint hoặc suy diễn nghiệp vụ chưa có trong tài liệu này.

## Endpoint chưa có

- Refresh/revoke refresh token.
- Logout.
- CRUD role.
- CRUD permission.
- Danh sách user.
- Pagination, sorting, filtering.
- Policy/permission cụ thể trên từng endpoint.

## Checklist

- [ ] Đúng HTTP method và route.
- [ ] Đúng tên field, đặc biệt `accesstoken`.
- [ ] Bearer token được gửi cho endpoint yêu cầu authentication.
- [ ] GUID được dùng cho các identifier.
- [ ] Payload được đọc từ `data`.
- [ ] Lỗi được đọc từ `error`.
- [ ] Không tạo thêm API hoặc nghiệp vụ ngoài contract.
