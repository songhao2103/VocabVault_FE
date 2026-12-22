import { Fragment } from 'react'
import { Link } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { useRouteMeta } from '@/lib/router'

/** Built from `handle.breadcrumb` of matched routes. */
export function Breadcrumbs() {
  const { breadcrumbs } = useRouteMeta()
  if (breadcrumbs.length === 0) return null
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {breadcrumbs.map((crumb, index) => {
          const last = index === breadcrumbs.length - 1
          return (
            <Fragment key={crumb.path}>
              <BreadcrumbItem
                className={index < breadcrumbs.length - 2 ? 'hidden md:inline-flex' : 'truncate'}
              >
                {last ? (
                  <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link to={crumb.path}>{crumb.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!last && (
                <BreadcrumbSeparator
                  className={index < breadcrumbs.length - 2 ? 'hidden md:block' : undefined}
                />
              )}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
