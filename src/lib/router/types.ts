import type { ComponentType, ReactNode } from 'react'
import type { UIMatch } from 'react-router'
import type { PermissionRequirement } from '@/types/permission'

/** Typed metadata attached to every route via `handle`. */
export interface RouteHandle {
  /** Document title ("<title> | App"). */
  title?: string
  /** Breadcrumb label. A function receives the match (params, loader data). */
  breadcrumb?: string | ((match: UIMatch<unknown, RouteHandle>) => string)
  /** Required permission(s) to view this route (checked for every matched level). */
  permission?: PermissionRequirement
}

/**
 * Route definition used by features. A strict subset of React Router's
 * RouteObject so features stay decoupled from router internals.
 */
export interface AppRoute {
  path?: string
  index?: boolean
  handle?: RouteHandle
  /** Lazy-loaded page (preferred). Use `lazyPage()`. */
  lazy?: () => Promise<{ Component: ComponentType }>
  Component?: ComponentType
  element?: ReactNode
  children?: AppRoute[]
}

/** Typed `useMatches()` result. */
export type AppRouteMatch = UIMatch<unknown, RouteHandle | undefined>
