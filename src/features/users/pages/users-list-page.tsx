import { PageContainer } from '@/components/common'
import { UserTable } from '../components/user-table'

export function UsersListPage() {
  return (
    <PageContainer
      title="Người dùng"
      description="Danh sách người dùng; mở chi tiết để gán vai trò và cấp quyền"
      width="full"
    >
      <UserTable />
    </PageContainer>
  )
}
