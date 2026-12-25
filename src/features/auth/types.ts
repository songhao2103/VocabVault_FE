/**
 * Backend DTOs for the auth endpoints (see docs/api/FE_AUTH_API_RESPONSE.md).
 * The rest of the app only sees `AuthTokens` / `AuthUser` via mappers.
 */
export interface LoginRequest {
  email: string
  password: string
}

/** Body of `POST /api/Auth/register`. */
export interface RegisterRequest {
  email: string
  /** Display name, not necessarily unique. */
  userName: string
  password: string
  confirmPassword: string
}

/** Body of `POST /api/Auth/google`. */
export interface GoogleLoginRequest {
  /** Google ID token (JWT). Send it right away, never store it. */
  idToken: string
}

/**
 * C# value objects (Email, PhoneNumber) serialize as `{ value: "..." }`.
 * Accept a plain string too, in case the backend adds a converter later.
 */
export type ValueObject<T = string> = { value: T } | T

export interface UserInfoDto {
  id: string
  email: ValueObject
  phoneNumber: ValueObject | null
  /** May be null for an account created with Google. */
  userName: string | null
  avatar: string | null
  isLocked: boolean
}

/** Token pair returned by login and refresh. */
export interface TokenPairDto {
  /** Note the lowercase "t": the C# property is `Accesstoken`. */
  accesstoken: string
  refreshToken?: string | null
}

/** `data` of `POST /api/Auth/login`, `/register` and `/google`. */
export interface LoginResponse extends TokenPairDto {
  userInfo: UserInfoDto
}

/** Body of `POST /api/Auth/refresh` and `POST /api/Auth/logout`. */
export interface RefreshTokenRequest {
  refreshToken: string
}

/** Item of `GET /api/users/me/permissions`. */
export interface MyPermissionDto {
  id: string
  /** `<Resource>.<Action>`, e.g. `AiAssistant.Use`. */
  code: string
  name: string
  resource: string
  action: string
  description: string | null
}
