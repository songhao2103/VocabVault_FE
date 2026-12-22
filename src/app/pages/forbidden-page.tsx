import { ErrorPageTemplate } from './error-page-template'

export function ForbiddenPage({ embedded }: { embedded?: boolean }) {
  return (
    <ErrorPageTemplate
      embedded={embedded}
      code="403"
      title="Không có quyền truy cập"
      description="Bạn không có quyền truy cập trang này. Liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn."
    />
  )
}
