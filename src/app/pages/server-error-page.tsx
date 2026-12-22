import { RefreshCw } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { ErrorPageTemplate } from './error-page-template'

export function ServerErrorPage({ embedded }: { embedded?: boolean }) {
  return (
    <ErrorPageTemplate
      embedded={embedded}
      code="500"
      title="Hệ thống đang gặp sự cố"
      description="Đã có lỗi xảy ra phía máy chủ. Vui lòng thử lại sau ít phút."
      actions={
        <AppButton leftIcon={<RefreshCw />} onClick={() => window.location.reload()}>
          Tải lại trang
        </AppButton>
      }
    />
  )
}
