import { describe, expect, it, vi } from 'vitest'
import { mockSession, renderWithProviders, resetSession, screen } from '@/test/test-utils'
import { AppButton } from './app-button'
import { AppErrorState } from './app-error-state'
import { Can } from './can'
import { useConfirm } from './confirm-context'
import { PermissionGuard } from './permission-guard'
import { AppError } from '@/services/types/app-error'

describe('AppButton', () => {
  it('is disabled and busy while loading', async () => {
    const onClick = vi.fn()
    const { user } = renderWithProviders(
      <AppButton loading onClick={onClick}>
        Lưu
      </AppButton>,
    )
    const button = screen.getByRole('button', { name: 'Lưu' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('Can / PermissionGuard', () => {
  it('renders children only with permission', () => {
    mockSession(['users.view'])
    renderWithProviders(
      <>
        <Can I="users.view">
          <span>can-view</span>
        </Can>
        <Can I="users.delete" fallback={<span>no-delete</span>}>
          <span>can-delete</span>
        </Can>
        <Can anyOf={['users.delete', 'users.view']}>
          {(allowed) => <span>any:{String(allowed)}</span>}
        </Can>
        <PermissionGuard requirement="users.delete">
          <span>secret</span>
        </PermissionGuard>
      </>,
    )
    expect(screen.getByText('can-view')).toBeInTheDocument()
    expect(screen.getByText('no-delete')).toBeInTheDocument()
    expect(screen.queryByText('can-delete')).not.toBeInTheDocument()
    expect(screen.getByText('any:true')).toBeInTheDocument()
    expect(screen.queryByText('secret')).not.toBeInTheDocument()
    expect(screen.getByText('Không có quyền truy cập')).toBeInTheDocument()
    resetSession()
  })
})

describe('AppErrorState', () => {
  it('shows a safe message and retry', async () => {
    const onRetry = vi.fn()
    const { user } = renderWithProviders(
      <AppErrorState
        error={
          new AppError({ kind: 'server', message: 'Hệ thống đang gặp sự cố.', traceId: 'abc' })
        }
        onRetry={onRetry}
      />,
    )
    expect(screen.getByText('Hệ thống đang gặp sự cố.')).toBeInTheDocument()
    expect(screen.getByText(/abc/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /thử lại/i }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('useConfirm', () => {
  function DeleteButton({ onResult }: { onResult: (ok: boolean) => void }) {
    const confirm = useConfirm()
    return (
      <button
        onClick={async () => onResult(await confirm({ title: 'Xoá?', confirmText: 'Đồng ý' }))}
      >
        delete
      </button>
    )
  }

  it('resolves true on confirm and false on cancel', async () => {
    const onResult = vi.fn()
    const { user } = renderWithProviders(<DeleteButton onResult={onResult} />)
    await user.click(screen.getByText('delete'))
    await user.click(await screen.findByRole('button', { name: 'Đồng ý' }))
    expect(onResult).toHaveBeenLastCalledWith(true)

    await user.click(screen.getByText('delete'))
    await user.click(await screen.findByRole('button', { name: 'Huỷ' }))
    expect(onResult).toHaveBeenLastCalledWith(false)
  })
})
