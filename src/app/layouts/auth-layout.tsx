import { Outlet } from 'react-router'
import { env } from '@/lib/env'
import { ThemeToggle } from './main/theme-toggle'

/**
 * Content is anchored from the top (not vertically centered): validation
 * messages appearing in the form must not shift the elements above them
 * while the user is clicking.
 */
export function AuthLayout() {
  return (
    <div className="relative flex min-h-svh flex-col items-center gap-6 bg-muted/40 p-4 pt-[12vh]">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex items-center gap-2 text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
          {env.appName.charAt(0)}
        </span>
        {env.appName}
      </div>
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} {env.appName}
      </p>
    </div>
  )
}
