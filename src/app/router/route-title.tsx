import { useDocumentTitle } from '@/hooks/use-document-title'
import { useRouteMeta } from '@/lib/router'

/** Syncs document.title with the deepest matched route's `handle.title`. */
export function RouteTitle() {
  const { title } = useRouteMeta()
  useDocumentTitle(title)
  return null
}
