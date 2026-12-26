import { http, HttpResponse } from 'msw'
import { ascii, db, findRole, getRoleName, roles, type User, type UserStatus } from '../db'
import { apiUrl, authorize, delay, ok, problem, validationProblem } from '../utils'

type UserBody = Partial<Omit<User, 'id' | 'createdAt' | 'roleName'>> & { password?: string }

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0
  if (a === null || a === undefined) return 1
  if (b === null || b === undefined) return -1
  return String(a).localeCompare(String(b), 'vi', { numeric: true })
}

/** Server-side validation like FluentValidation / DataAnnotations would do. */
function validate(body: UserBody, currentId?: string): Record<string, string[]> | null {
  const errors: Record<string, string[]> = {}
  const email = body.email?.trim().toLowerCase()
  if (email && db.users.some((u) => u.email.toLowerCase() === email && u.id !== currentId)) {
    errors.Email = ['Email đã được sử dụng bởi tài khoản khác.']
  }
  if (!currentId && body.userName && db.users.some((u) => u.userName === body.userName)) {
    errors.UserName = ['Tên đăng nhập đã tồn tại.']
  }
  if (body.roleId && !findRole(body.roleId)) errors.RoleId = ['Vai trò không tồn tại.']
  return Object.keys(errors).length > 0 ? errors : null
}

export const usersHandlers = [
  // Permissions of the signed-in user: the mock grants every page.
  http.get(apiUrl('/users/me/permissions'), () =>
    ok(
      [
        'AiAssistant.Use',
        'Exercise.Use',
        'Vocabulary.View',
        'Vocabulary.Create',
        'User.View',
        'UserAccess.View',
        'Role.View',
      ].map((code) => {
        const [resource, action] = code.split('.')
        return { id: `perm-${code}`, code, name: code, resource, action, description: null }
      }),
    ),
  ),
  http.get(apiUrl('/roles'), async ({ request }) => {
    const auth = authorize(request)
    if ('response' in auth) return auth.response
    await delay(150)
    return HttpResponse.json(roles.map(({ id, name }) => ({ id, name })))
  }),

  http.get(apiUrl('/users'), async ({ request }) => {
    const auth = authorize(request, 'users.view')
    if ('response' in auth) return auth.response
    await delay()

    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') ?? 10)))
    const search = ascii(url.searchParams.get('search') ?? '').trim()
    const statuses = url.searchParams.getAll('status').flatMap((s) => s.split(','))
    const roleIds = url.searchParams.getAll('roleId').flatMap((s) => s.split(','))
    const orderBy = url.searchParams.get('orderBy')

    let result = db.users.filter((user) => {
      if (search && !ascii(`${user.fullName} ${user.email} ${user.userName}`).includes(search))
        return false
      if (statuses.length > 0 && !statuses.includes(user.status)) return false
      if (roleIds.length > 0 && !roleIds.includes(user.roleId)) return false
      return true
    })

    if (orderBy) {
      const sorts = orderBy.split(',').map((part) => {
        const [field = '', direction] = part.trim().split(' ')
        return { field: field as keyof User, desc: direction === 'desc' }
      })
      result = [...result].sort((a, b) => {
        for (const { field, desc } of sorts) {
          const diff = compare(a[field], b[field])
          if (diff !== 0) return desc ? -diff : diff
        }
        return 0
      })
    }

    const start = (page - 1) * pageSize
    return HttpResponse.json({
      items: result.slice(start, start + pageSize),
      totalCount: result.length,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(result.length / pageSize)),
    })
  }),

  http.get(apiUrl('/users/:id'), async ({ request, params }) => {
    const auth = authorize(request, 'users.view')
    if ('response' in auth) return auth.response
    await delay(200)
    const user = db.users.find((u) => u.id === params.id)
    return user
      ? HttpResponse.json(user)
      : problem(404, 'Not Found', { detail: 'Người dùng không tồn tại hoặc đã bị xoá.' })
  }),

  http.post<never, UserBody>(apiUrl('/users'), async ({ request }) => {
    const auth = authorize(request, 'users.create')
    if ('response' in auth) return auth.response
    await delay(500)
    const body = await request.json()
    const errors = validate(body)
    if (errors) return validationProblem(errors)
    const roleId = body.roleId ?? 'r-viewer'
    const user: User = {
      id: `u-${crypto.randomUUID().slice(0, 8)}`,
      userName: body.userName ?? '',
      fullName: body.fullName ?? '',
      email: body.email ?? '',
      phoneNumber: body.phoneNumber ?? null,
      roleId,
      roleName: getRoleName(roleId),
      status: body.status ?? 'active',
      department: body.department ?? null,
      dateOfBirth: body.dateOfBirth ?? null,
      createdAt: new Date().toISOString(),
    }
    db.users.unshift(user)
    return HttpResponse.json(user, { status: 201 })
  }),

  http.put<{ id: string }, UserBody>(apiUrl('/users/:id'), async ({ request, params }) => {
    const auth = authorize(request, 'users.update')
    if ('response' in auth) return auth.response
    await delay(500)
    const index = db.users.findIndex((u) => u.id === params.id)
    const current = db.users[index]
    if (!current) return problem(404, 'Not Found', { detail: 'Người dùng không tồn tại.' })
    const body = await request.json()
    const errors = validate(body, current.id)
    if (errors) return validationProblem(errors)
    const roleId = body.roleId ?? current.roleId
    const updated: User = {
      ...current,
      fullName: body.fullName ?? current.fullName,
      email: body.email ?? current.email,
      phoneNumber: body.phoneNumber ?? null,
      roleId,
      roleName: getRoleName(roleId),
      status: body.status ?? current.status,
      department: body.department ?? null,
      dateOfBirth: body.dateOfBirth ?? null,
    }
    db.users[index] = updated
    return HttpResponse.json(updated)
  }),

  http.patch<{ id: string }, { status: UserStatus }>(
    apiUrl('/users/:id/status'),
    async ({ request, params }) => {
      const auth = authorize(request, 'users.update')
      if ('response' in auth) return auth.response
      await delay(400)
      const user = db.users.find((u) => u.id === params.id)
      if (!user) return problem(404, 'Not Found')
      if (user.id === auth.account.userId) {
        return problem(400, 'Business rule violation', {
          detail: 'Bạn không thể tự khoá tài khoản của mình.',
        })
      }
      user.status = (await request.json()).status
      return HttpResponse.json(user)
    },
  ),

  http.delete(apiUrl('/users/:id'), async ({ request, params }) => {
    const auth = authorize(request, 'users.delete')
    if ('response' in auth) return auth.response
    await delay(400)
    if (params.id === auth.account.userId) {
      return problem(409, 'Conflict', { detail: 'Không thể xoá tài khoản đang đăng nhập.' })
    }
    db.users = db.users.filter((u) => u.id !== params.id)
    return new HttpResponse(null, { status: 204 })
  }),

  http.post<never, { ids: string[] }>(apiUrl('/users/bulk-delete'), async ({ request }) => {
    const auth = authorize(request, 'users.delete')
    if ('response' in auth) return auth.response
    await delay(500)
    const ids = new Set((await request.json()).ids.filter((id) => id !== auth.account.userId))
    db.users = db.users.filter((u) => !ids.has(u.id))
    return new HttpResponse(null, { status: 204 })
  }),
]
