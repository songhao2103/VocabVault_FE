import { AxiosError, type AxiosResponse } from 'axios'
import { getApiContract } from '../api/api-contract'

/**
 * Some backends return HTTP 200 with `{ success: false }`. Turn those into
 * rejected promises so callers handle them like any other error.
 */
export function businessErrorInterceptor(response: AxiosResponse) {
  if (response.config.responseType === 'blob') return response
  const businessError = getApiContract().detectBusinessError(response.data)
  if (businessError) {
    throw new AxiosError(
      businessError.message ?? 'Business error',
      'ERR_BUSINESS',
      response.config,
      response.request,
      // Use the status the envelope reports (`statusCode`) when it is an error status,
      // otherwise 400 so the error mapper classifies it as business/validation.
      {
        ...response,
        status:
          businessError.status !== undefined && businessError.status >= 400
            ? businessError.status
            : 400,
      },
    )
  }
  return response
}
