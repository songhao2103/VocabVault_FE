import { authHandlers } from './auth.handlers'
import { miscHandlers } from './misc.handlers'
import { usersHandlers } from './users.handlers'

export const handlers = [...authHandlers, ...usersHandlers, ...miscHandlers]
