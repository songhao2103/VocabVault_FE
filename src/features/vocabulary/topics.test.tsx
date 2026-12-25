import { http } from 'msw'
import { FormProvider } from 'react-hook-form'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppForm } from '@/components/form'
import { server } from '@/mocks/node'
import { apiUrl, fail, ok } from '@/mocks/utils'
import { mockSession, renderWithProviders, resetSession, screen, waitFor } from '@/test/test-utils'
import { TopicBar } from './components/topic-bar'
import { TopicsSection } from './components/topics-section'
import { emptyWordEditorValues, wordEditorSchema } from './schemas/word-editor.schema'
import type { Topic } from './types'

const food: Topic = { id: 's1', name: 'Food', slug: 'food', description: null, isSystem: true }
const movies: Topic = {
  id: 'm1',
  name: 'Phim ảnh',
  slug: 'phim-anh',
  description: 'Từ gặp khi xem phim',
  isSystem: false,
}

let topics: Topic[]

beforeEach(() => {
  mockSession()
  topics = [food, movies]
  server.use(http.get(apiUrl('/topics'), () => ok(topics)))
})
afterEach(resetSession)

describe('TopicBar', () => {
  it('lists own topics first and offers no edit action on a system topic', async () => {
    renderWithProviders(<TopicBar selectedId="s1" onSelect={vi.fn()} />)
    await screen.findByRole('button', { name: 'Food', pressed: true })
    const chips = screen.getAllByRole('button').map((button) => button.textContent)
    expect(chips).toEqual(['Tất cả', 'Phim ảnh', 'Food', 'Chủ đề mới'])
  })

  it('creates a topic; a duplicate name is shown on the field', async () => {
    const bodies: unknown[] = []
    server.use(
      http.post(apiUrl('/topics'), async ({ request }) => {
        bodies.push(await request.json())
        if (bodies.length === 1) return fail(409, 'Topic.Duplicate', 'Đã có chủ đề trùng tên')
        const created = { ...movies, id: 'n1', name: 'Du lịch', description: null }
        topics = [...topics, created]
        return ok(created)
      }),
    )
    const { user } = renderWithProviders(<TopicBar selectedId={undefined} onSelect={vi.fn()} />)
    await user.click(await screen.findByRole('button', { name: 'Chủ đề mới' }))
    const input = screen.getByRole('textbox', { name: /Tên/ })
    await user.type(input, 'food{Enter}')
    expect(await screen.findByText('Đã có chủ đề trùng tên')).toBeInTheDocument()

    await user.clear(input)
    await user.type(input, 'Du lịch{Enter}')
    expect(await screen.findByRole('button', { name: 'Du lịch' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bodies[1]).toEqual({ name: 'Du lịch', description: null })
  })

  it('renames an own topic and keeps its description', async () => {
    let body: unknown
    server.use(
      http.put(apiUrl('/topics/m1'), async ({ request }) => {
        body = await request.json()
        topics = [food, { ...movies, name: 'Phim' }]
        return ok(topics[1])
      }),
    )
    const { user } = renderWithProviders(<TopicBar selectedId="m1" onSelect={vi.fn()} />)
    await user.click(await screen.findByRole('button', { name: 'Sửa chủ đề' }))
    const input = screen.getByRole('textbox', { name: /Tên/ })
    await user.clear(input)
    await user.type(input, 'Phim')
    await user.click(screen.getByRole('button', { name: 'Lưu' }))
    expect(await screen.findByRole('button', { name: 'Phim' })).toBeInTheDocument()
    expect(body).toEqual({ name: 'Phim', description: 'Từ gặp khi xem phim' })
  })

  it('deletes after confirmation and clears the filter', async () => {
    const onSelect = vi.fn()
    server.use(
      http.delete(apiUrl('/topics/m1'), () => {
        topics = [food]
        return ok(true)
      }),
    )
    const { user } = renderWithProviders(<TopicBar selectedId="m1" onSelect={onSelect} />)
    await user.click(await screen.findByRole('button', { name: 'Xoá chủ đề' }))
    expect(onSelect).not.toHaveBeenCalled()
    await user.click(await screen.findByRole('button', { name: 'Xoá' }))
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith(null))
    expect(screen.queryByText('Phim ảnh')).not.toBeInTheDocument()
  })
})

describe('TopicsSection', () => {
  const onSubmit = vi.fn()
  function Editor() {
    const form = useAppForm({ schema: wordEditorSchema, defaultValues: emptyWordEditorValues() })
    return (
      <FormProvider {...form}>
        <form onSubmit={onSubmit}>
          <TopicsSection />
        </form>
      </FormProvider>
    )
  }

  it('Enter selects an existing topic or creates a new one, without submitting the word', async () => {
    const create = vi.fn()
    server.use(
      http.post(apiUrl('/topics'), async ({ request }) => {
        create(await request.json())
        const created = { ...movies, id: 'n1', name: 'Du lịch', description: null }
        topics = [...topics, created]
        return ok(created)
      }),
    )
    const { user } = renderWithProviders(<Editor />)
    const input = await screen.findByRole('textbox', { name: 'Tìm hoặc tạo chủ đề' })

    await user.type(input, 'FOOD{Enter}')
    expect(screen.getByRole('button', { name: 'Food', pressed: true })).toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()

    await user.type(input, 'Du lịch{Enter}')
    expect(
      await screen.findByRole('button', { name: 'Du lịch', pressed: true }),
    ).toBeInTheDocument()
    expect(create).toHaveBeenCalledWith({ name: 'Du lịch', description: null })
    expect(screen.getByRole('button', { name: 'Food', pressed: true })).toBeInTheDocument()
    expect(input).toHaveValue('')
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
