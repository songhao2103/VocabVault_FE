import { useMatches } from 'react-router'
import type { AppRouteMatch, RouteHandle } from './types'

export interface BreadcrumbItem {
  label: string
  path: string
}

function resolveBreadcrumb(match: AppRouteMatch): string | undefined {
  const crumb = match.handle?.breadcrumb
  if (!crumb) return undefined
  return typeof crumb === 'function' ? crumb(match as Parameters<typeof crumb>[0]) : crumb
}

/** Route metadata derived from the matched route hierarchy. */
export function useRouteMeta() {
  const matches = useMatches() as AppRouteMatch[]
  const handles = matches
    .map((match) => match.handle)
    .filter((handle): handle is RouteHandle => Boolean(handle))

  const breadcrumbs: BreadcrumbItem[] = []
  matches.forEach((match) => {
    const label = resolveBreadcrumb(match)
    // Index routes repeat their parent's pathname: keep the deepest label.
    if (label) {
      const last = breadcrumbs[breadcrumbs.length - 1]
      if (last?.path === match.pathname) last.label = label
      else breadcrumbs.push({ label, path: match.pathname })
    }
  })

  const title = [...handles].reverse().find((handle) => handle.title)?.title
  const permissions = handles.map((handle) => handle.permission).filter((p) => p !== undefined)

  return { title, breadcrumbs, permissions }
}
