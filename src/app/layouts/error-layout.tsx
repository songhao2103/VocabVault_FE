import { Outlet } from 'react-router'

/** Bare layout for standalone error pages (403/404/500). */
export function ErrorLayout() {
  return (
    <div className="min-h-svh bg-background">
      <Outlet />
    </div>
  )
}
