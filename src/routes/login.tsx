import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { AuthError, login, requestPasswordRecovery } from '@netlify/identity'
import { z } from 'zod'
import { toast } from 'sonner'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getServerUser } from '@/lib/identity.functions'

export const Route = createFileRoute('/login')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: async () => {
    const user = await getServerUser()
    if (user) throw redirect({ to: '/dashboard' })
  },
  head: () => ({ meta: [{ title: 'Sign in · Rollcall' }] }),
  component: LoginPage,
})

function safeRedirect(target: string | undefined) {
  return target && target.startsWith('/') && !target.startsWith('//') ? target : '/dashboard'
}

function LoginPage() {
  const router = useRouter()
  const search = Route.useSearch()
  const [mode, setMode] = useState<'login' | 'forgot'>('login')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    try {
      const user = await login(String(fields.get('email')), String(fields.get('password')))
      toast.success(`Welcome back${user.name ? `, ${user.name.split(' ')[0]}` : ''}`)
      await router.invalidate()
      await router.navigate({ href: safeRedirect(search.redirect) })
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        setError('That email and password don’t match an account.')
      } else if (err instanceof AuthError && /confirm/i.test(err.message)) {
        setError('Please confirm your email first — check your inbox for the link.')
      } else {
        setError('We couldn’t sign you in right now. Please try again.')
      }
    } finally {
      setPending(false)
    }
  }

  async function submitForgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    try {
      await requestPasswordRecovery(String(fields.get('email')))
      setSent(true)
    } catch (err) {
      if (err instanceof AuthError && err.status === 429) {
        setError('A reset email was sent recently. Check your inbox or try again in a few minutes.')
      } else {
        setError('We couldn’t send the reset email. Please try again.')
      }
    } finally {
      setPending(false)
    }
  }

  if (mode === 'forgot') {
    return (
      <AuthShell
        title="Reset your password"
        subtitle="Enter your account email and we’ll send you a reset link."
        footer={
          <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => { setMode('login'); setSent(false); setError(null) }}>
            ← Back to sign in
          </button>
        }
      >
        {sent ? (
          <p role="status" className="rounded-lg border border-border bg-card p-4 text-sm">
            If an account exists for that address, a reset link is on its way. The link brings you back here to choose a new password.
          </p>
        ) : (
          <form onSubmit={submitForgot} className="space-y-5">
            <fieldset disabled={pending} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="forgot-email">Email</Label>
                <Input id="forgot-email" name="email" type="email" autoComplete="email" required />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" size="lg">
                {pending ? 'Sending…' : 'Send reset link'}
              </Button>
            </fieldset>
          </form>
        )}
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access the student dashboard."
      footer={
        <>
          New to Rollcall?{' '}
          <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submitLogin} className="space-y-5">
        <fieldset disabled={pending} className="space-y-5">
          <legend className="sr-only">Sign in details</legend>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <button type="button" onClick={() => { setMode('forgot'); setError(null) }} className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                Forgot password?
              </button>
            </div>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg">
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </fieldset>
      </form>
    </AuthShell>
  )
}
