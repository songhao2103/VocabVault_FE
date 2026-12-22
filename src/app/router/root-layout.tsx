import { Outlet, ScrollRestoration } from 'react-router'
import { RouteTitle } from './route-title'

/** Top of the route tree: router-aware global behaviour. */
export function RootLayout() {
  return (
    <>
      <RouteTitle />
      <ScrollRestoration />
      <Outlet />
    </>
  )
}
