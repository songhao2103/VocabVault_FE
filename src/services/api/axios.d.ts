import 'axios'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Do not attach the Authorization header (public endpoints). */
    skipAuth?: boolean
    /** Do not try to refresh the token on 401 (e.g. the refresh call itself). */
    skipAuthRefresh?: boolean
    /** Internal: marks a request already retried after a refresh. */
    _retried?: boolean
  }
}
