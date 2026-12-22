import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppFloatingWindow } from './app-floating-window'

function setup(props: Partial<Parameters<typeof AppFloatingWindow>[0]> = {}) {
  render(
    <div>
      <button type="button">outside</button>
      <AppFloatingWindow title="Cửa sổ" trigger={<button type="button">mở</button>} {...props}>
        <p>nội dung</p>
      </AppFloatingWindow>
    </div>,
  )
}

describe('AppFloatingWindow', () => {
  it('toggles with its trigger and stays open on outside clicks', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByText('mở'))
    expect(screen.getByRole('dialog', { name: 'Cửa sổ' })).toBeInTheDocument()
    await user.click(screen.getByText('outside'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Đóng' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('can close on outside clicks and on Escape when asked', async () => {
    const user = userEvent.setup()
    setup({ closeOnOutsideClick: true })
    await user.click(screen.getByText('mở'))
    await user.click(screen.getByText('outside'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByText('mở'))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('moves when its title bar is dragged', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByText('mở'))
    const dialog = screen.getByRole('dialog')
    const bar = screen.getByText('Cửa sổ').parentElement as HTMLElement
    const before = { left: dialog.style.left, top: dialog.style.top }
    fireEvent.pointerDown(bar, { button: 0, pointerId: 1, clientX: 50, clientY: 50 })
    fireEvent.pointerMove(bar, { pointerId: 1, clientX: 150, clientY: 120 })
    fireEvent.pointerUp(bar, { pointerId: 1 })
    expect(parseFloat(dialog.style.left)).toBe(parseFloat(before.left) + 100)
    expect(parseFloat(dialog.style.top)).toBe(parseFloat(before.top) + 70)
  })
})
