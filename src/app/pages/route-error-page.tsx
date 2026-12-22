import { isRouteErrorResponse, useRouteError } from 'react-router'
import { isAppErrorKind } from '@/services/types/app-error'
import { ForbiddenPage } from './forbidden-page'
import { NotFoundPage } from './not-found-page'
import { ServerErrorPage } from './server-error-page'

/** `errorElement` for the router: maps thrown errors to the right page. Never shows stack traces. */
export function RouteErrorPage() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error('[RouteError]', error)

  if ((isRouteErrorResponse(error) && error.status === 404) || isAppErrorKind(error, 'not_found')) {
    return <NotFoundPage />
  }
  if ((isRouteErrorResponse(error) && error.status === 403) || isAppErrorKind(error, 'forbidden')) {
    return <ForbiddenPage />
  }
  return <ServerErrorPage />
}
