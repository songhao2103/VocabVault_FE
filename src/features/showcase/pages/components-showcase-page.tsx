import { Bell, Download, Mail, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  AppAlert,
  AppAvatar,
  AppBadge,
  AppButton,
  AppCheckbox,
  AppConfirmDialog,
  AppDatePicker,
  AppDialog,
  AppDrawer,
  AppDropdown,
  AppEmptyState,
  AppErrorState,
  AppInput,
  AppLoading,
  AppNotification,
  AppPagination,
  AppPopover,
  AppProgress,
  AppRadioGroup,
  AppSelect,
  AppSkeletonText,
  AppSwitch,
  AppTable,
  AppTabs,
  AppTextarea,
  AppTooltip,
  appToast,
  PageContainer,
  useConfirm,
} from '@/components/common'
import { SearchFilter, StatusBadge } from '@/components/business'
import { useDisclosure } from '@/hooks/use-disclosure'
import { AppError } from '@/services'
import { withLoadingOverlay } from '@/stores/ui.store'
import { ShowcaseSection } from '../components/showcase-section'

const OPTIONS = [
  { label: 'Hà Nội', value: 'hn' },
  { label: 'Hồ Chí Minh', value: 'hcm' },
  { label: 'Đà Nẵng', value: 'dn' },
]

/** Fixed reference time for demo data (render must stay pure). */
const NOW = Date.now()

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function ComponentsShowcasePage() {
  const [text, setText] = useState('')
  const [city, setCity] = useState<string>()
  const [date, setDate] = useState<Date>()
  const [checked, setChecked] = useState(true)
  const [enabled, setEnabled] = useState(false)
  const [radio, setRadio] = useState('hn')
  const [page, setPage] = useState(3)
  const [search, setSearch] = useState('')
  const dialog = useDisclosure()
  const drawer = useDisclosure()
  const confirmDialog = useDisclosure()
  const confirm = useConfirm()

  return (
    <PageContainer
      title="System Components"
      description="Danh mục component dùng chung kèm ví dụ sử dụng thực tế"
    >
      <ShowcaseSection title="AppButton" description="Variant, size, icon, loading, asChild">
        <AppButton>Primary</AppButton>
        <AppButton variant="secondary">Secondary</AppButton>
        <AppButton variant="outline">Outline</AppButton>
        <AppButton variant="ghost">Ghost</AppButton>
        <AppButton variant="destructive" leftIcon={<Trash2 />}>
          Xoá
        </AppButton>
        <AppButton variant="link">Link</AppButton>
        <AppButton loading loadingText="Đang lưu...">
          Lưu
        </AppButton>
        <AppButton size="sm" leftIcon={<Plus />}>
          Small
        </AppButton>
        <AppButton size="icon" variant="outline" aria-label="Tải xuống">
          <Download />
        </AppButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Inputs"
        description="AppInput, AppTextarea, AppSelect, AppDatePicker, AppCheckbox, AppRadioGroup, AppSwitch"
      >
        <div className="grid w-full gap-4 md:grid-cols-2">
          <AppInput
            placeholder="Tìm kiếm..."
            startAdornment={<Search />}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onClear={() => setText('')}
          />
          <AppInput placeholder="Email" type="email" endAdornment={<Mail />} />
          <AppInput placeholder="Trạng thái lỗi" invalid />
          <AppInput placeholder="Vô hiệu" disabled />
          <AppSelect
            options={OPTIONS}
            value={city}
            onValueChange={setCity}
            placeholder="Chọn tỉnh/thành"
          />
          <AppDatePicker value={date} onChange={setDate} />
          <AppTextarea
            placeholder="Ghi chú"
            maxLength={200}
            showCount
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="grid gap-3">
            <AppCheckbox
              label="Nhận thông báo qua email"
              description="Có thể thay đổi sau"
              checked={checked}
              onCheckedChange={setChecked}
            />
            <AppSwitch
              label="Chế độ bảo trì"
              description="Tạm ngưng truy cập của người dùng"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
            <AppRadioGroup
              options={OPTIONS}
              value={radio}
              onValueChange={setRadio}
              orientation="horizontal"
            />
          </div>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="AppBadge, StatusBadge, AppAvatar">
        <AppBadge>Default</AppBadge>
        <AppBadge variant="secondary">Secondary</AppBadge>
        <AppBadge variant="outline">Outline</AppBadge>
        <AppBadge variant="success" dot>
          Success
        </AppBadge>
        <AppBadge variant="warning" dot>
          Warning
        </AppBadge>
        <AppBadge variant="info" dot>
          Info
        </AppBadge>
        <AppBadge variant="destructive">Destructive</AppBadge>
        <StatusBadge
          status="paid"
          config={{
            paid: { label: 'Đã thanh toán', variant: 'success' },
            due: { label: 'Chưa thanh toán', variant: 'warning' },
          }}
        />
        <AppAvatar name="Nguyễn Văn An" size="xs" />
        <AppAvatar name="Trần Thị Bình" size="sm" />
        <AppAvatar name="Lê Cường" size="md" />
        <AppAvatar name="Phạm Dũng" size="lg" />
      </ShowcaseSection>

      <ShowcaseSection
        title="Overlay"
        description="AppDialog, AppDrawer, AppPopover, AppTooltip, AppDropdown, AppConfirmDialog, useConfirm"
      >
        <AppButton variant="outline" onClick={dialog.open}>
          Mở dialog
        </AppButton>
        <AppButton variant="outline" onClick={drawer.open}>
          Mở drawer
        </AppButton>
        <AppPopover trigger={<AppButton variant="outline">Popover</AppButton>}>
          <p className="text-sm">Nội dung popover: bộ lọc nhanh, thông tin phụ...</p>
        </AppPopover>
        <AppTooltip content="Tooltip giải thích hành động">
          <AppButton variant="outline">Tooltip</AppButton>
        </AppTooltip>
        <AppDropdown
          trigger={
            <AppButton variant="outline" size="icon" aria-label="Thêm">
              <MoreHorizontal />
            </AppButton>
          }
          items={[
            { type: 'label', key: 'l', label: 'Thao tác' },
            {
              key: 'edit',
              label: 'Sửa',
              icon: <Pencil />,
              shortcut: '⌘E',
              onSelect: () => appToast.info('Sửa'),
            },
            {
              type: 'sub',
              key: 'more',
              label: 'Thêm',
              items: [{ key: 'dup', label: 'Nhân bản', onSelect: () => appToast.info('Nhân bản') }],
            },
            { type: 'separator', key: 's' },
            {
              key: 'del',
              label: 'Xoá',
              icon: <Trash2 />,
              destructive: true,
              onSelect: () => appToast.error('Đã xoá'),
            },
          ]}
        />
        <AppButton variant="outline" onClick={confirmDialog.open}>
          Confirm (controlled)
        </AppButton>
        <AppButton
          variant="destructive"
          onClick={async () => {
            const ok = await confirm({
              title: 'Xoá bản ghi?',
              description: 'Dialog giữ trạng thái loading trong lúc xử lý.',
              variant: 'destructive',
              confirmText: 'Xoá',
              onConfirm: () => wait(1000),
            })
            if (ok) appToast.success('Đã xoá')
          }}
        >
          useConfirm()
        </AppButton>
        <AppDialog
          open={dialog.isOpen}
          onOpenChange={dialog.onOpenChange}
          title="Tiêu đề dialog"
          description="Mô tả ngắn"
          footer={<AppButton onClick={dialog.close}>Đóng</AppButton>}
        >
          <AppSkeletonText lines={4} />
        </AppDialog>
        <AppDrawer
          open={drawer.isOpen}
          onOpenChange={drawer.onOpenChange}
          title="Chi tiết"
          description="Drawer bên phải cho form dài, chi tiết bản ghi"
          footer={<AppButton onClick={drawer.close}>Đóng</AppButton>}
        >
          <AppSkeletonText lines={8} />
        </AppDrawer>
        <AppConfirmDialog
          open={confirmDialog.isOpen}
          onOpenChange={confirmDialog.onOpenChange}
          title="Gửi email cho khách hàng?"
          description="Email sẽ được gửi ngay lập tức."
          onConfirm={async () => {
            await wait(800)
            appToast.success('Đã gửi')
          }}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Data display"
        description="AppTabs, AppTable, AppPagination, AppSkeleton, AppEmptyState, AppLoading, AppErrorState"
      >
        <div className="grid w-full gap-6">
          <AppTabs
            items={[
              {
                value: 'table',
                label: 'AppTable',
                content: (
                  <AppTable
                    data={OPTIONS}
                    rowKey={(row) => row.value}
                    columns={[
                      { key: 'value', header: 'Mã' },
                      { key: 'label', header: 'Tên' },
                    ]}
                  />
                ),
              },
              {
                value: 'empty',
                label: 'Empty',
                content: (
                  <AppEmptyState
                    description="Bắt đầu bằng cách tạo bản ghi đầu tiên."
                    action={
                      <AppButton size="sm" leftIcon={<Plus />}>
                        Tạo mới
                      </AppButton>
                    }
                  />
                ),
              },
              {
                value: 'loading',
                label: 'Loading',
                content: <AppLoading text="Đang tải dữ liệu..." />,
              },
              {
                value: 'error',
                label: 'Error',
                content: (
                  <AppErrorState
                    error={
                      new AppError({ kind: 'network', message: 'Không thể kết nối tới máy chủ.' })
                    }
                    onRetry={() => appToast.info('Thử lại')}
                  />
                ),
              },
            ]}
          />
          <AppPagination page={page} totalPages={20} onPageChange={setPage} />
          <SearchFilter
            value={search}
            onSearch={setSearch}
            filters={<AppSelect options={OPTIONS} placeholder="Khu vực" />}
            activeFilterCount={search ? 1 : 0}
            onResetFilters={() => setSearch('')}
          />
          {search && (
            <p className="text-sm text-muted-foreground">Giá trị tìm kiếm (debounced): {search}</p>
          )}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Feedback"
        description="appToast, AppAlert, AppNotification, AppProgress, Loading overlay"
      >
        <div className="grid w-full gap-4">
          <div className="flex flex-wrap gap-2">
            <AppButton variant="outline" onClick={() => appToast.success('Lưu thành công')}>
              Toast success
            </AppButton>
            <AppButton
              variant="outline"
              onClick={() =>
                appToast.error(
                  new AppError({
                    kind: 'server',
                    message: 'Hệ thống đang gặp sự cố.',
                    traceId: '00-abc123',
                  }),
                )
              }
            >
              Toast error
            </AppButton>
            <AppButton
              variant="outline"
              onClick={() =>
                appToast.promise(wait(1500), { loading: 'Đang xử lý...', success: 'Hoàn tất' })
              }
            >
              Toast promise
            </AppButton>
            <AppButton
              variant="outline"
              onClick={() => void withLoadingOverlay(() => wait(1500), 'Đang đồng bộ dữ liệu...')}
            >
              Loading overlay
            </AppButton>
            <AppNotification
              items={[
                {
                  id: '1',
                  title: 'Đơn hàng mới #1024',
                  description: 'Khách hàng A vừa đặt hàng',
                  createdAt: new Date(NOW - 5 * 60_000),
                  icon: <Bell />,
                },
                {
                  id: '2',
                  title: 'Báo cáo tháng đã sẵn sàng',
                  createdAt: new Date(NOW - 3 * 3600_000),
                  read: true,
                },
              ]}
              onMarkAllRead={() => appToast.info('Đã đánh dấu')}
            />
          </div>
          <AppAlert variant="info" title="Thông tin">
            Phiên bản mới sẽ được cập nhật vào 22:00.
          </AppAlert>
          <AppAlert variant="success" title="Thành công">
            Dữ liệu đã được đồng bộ.
          </AppAlert>
          <AppAlert variant="warning" title="Cảnh báo" onClose={() => appToast.info('Đã đóng')}>
            Dung lượng sắp đầy.
          </AppAlert>
          <AppAlert variant="error" title="Lỗi">
            Không thể kết nối máy chủ thanh toán.
          </AppAlert>
          <AppProgress value={35} showLabel />
          <AppProgress value={72} variant="warning" showLabel />
          <AppProgress value={100} variant="success" showLabel size="sm" />
        </div>
      </ShowcaseSection>
    </PageContainer>
  )
}
