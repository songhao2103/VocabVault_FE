import { http, HttpResponse } from 'msw'
import { db } from '../db'
import { apiUrl, authorize, delay } from '../utils'

export const miscHandlers = [
  http.get(apiUrl('/dashboard/summary'), async ({ request }) => {
    const auth = authorize(request)
    if ('response' in auth) return auth.response
    await delay(400)
    const monthStart = new Date()
    monthStart.setDate(1)
    return HttpResponse.json({
      totalUsers: db.users.length,
      activeUsers: db.users.filter((u) => u.status === 'active').length,
      lockedUsers: db.users.filter((u) => u.status === 'locked').length,
      newUsersThisMonth: db.users.filter((u) => new Date(u.createdAt) >= monthStart).length,
      storageUsedPercent: 64,
    })
  }),

  http.get(apiUrl('/notifications'), async ({ request }) => {
    const auth = authorize(request)
    if ('response' in auth) return auth.response
    await delay(200)
    return HttpResponse.json(db.notifications)
  }),

  http.post(apiUrl('/notifications/read-all'), async ({ request }) => {
    const auth = authorize(request)
    if ('response' in auth) return auth.response
    await delay(300)
    db.notifications.forEach((n) => (n.isRead = true))
    return new HttpResponse(null, { status: 204 })
  }),
]
