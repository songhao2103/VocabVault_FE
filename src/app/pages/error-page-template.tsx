import { ArrowLeft, Home } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppButton } from '@/components/common/app-button'
import { ROUTE_PATHS } from '@/constants/routes'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { cn } from '@/lib/utils'

export interface ErrorPageTemplateProps {
  code: string
  title: string
  description: ReactNode
  /** Inside the main layout: smaller, no full-screen centering. */
  embedded?: boolean
  actions?: ReactNode
}

/** Needs router context: rendered only when no custom actions are given. */
function DefaultActions() {
  const navigate = useNavigate()
  return (
    <>
      <AppButton variant="outline" leftIcon={<ArrowLeft />} onClick={() => navigate(-1)}>
        Quay lại
      </AppButton>
      <AppButton asChild>
        <Link to={ROUTE_PATHS.home}>
          <Home />
          Về trang chủ
        </Link>
      </AppButton>
    </>
  )
}

export function ErrorPageTemplate({
  code,
  title,
  description,
  embedded,
  actions,
}: ErrorPageTemplateProps) {
  useDocumentTitle(title)
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-6 px-4 text-center',
        embedded ? 'py-16' : 'min-h-svh',
      )}
    >
      <p className="text-8xl font-bold tracking-tighter text-primary/20 select-none">{code}</p>
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="max-w-md text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{actions ?? <DefaultActions />}</div>
    </div>
  )
}
