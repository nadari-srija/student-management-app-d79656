import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { getUser } from '@netlify/identity'

export type SessionUser = { id: string; name: string | null; email: string | null }

export const getServerUser = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const user = await getUser()
    return user ? { id: user.id, name: user.name ?? null, email: user.email ?? null } : null
  },
)

export const requireIdentity = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const user = await getUser()
  if (!user) throw new Error('Please sign in to continue.')
  return next({ context: { user } })
})
