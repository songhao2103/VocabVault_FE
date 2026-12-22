import { ErrorPageTemplate } from './error-page-template'

export function NotFoundPage({ embedded }: { embedded?: boolean }) {
  return (
    <ErrorPageTemplate
      embedded={embedded}
      code="404"
      title="Không tìm thấy trang"
      description="Trang bạn tìm không tồn tại hoặc đã bị di chuyển."
    />
  )
}
