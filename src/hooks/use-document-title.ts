import { useEffect } from 'react'
import { env } from '@/lib/env'

/** Sets `document.title` as "<title> | <app name>". */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    document.title = title ? `${title} | ${env.appName}` : env.appName
  }, [title])
}
