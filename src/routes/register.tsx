import { useState, type FormEvent } from 'react'
import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { AuthError, signup } from '@netlify/identity'
import { MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getServerUser } from '@/lib/identity.functions'

export const Route = createFileRoute('/register')({
  beforeLoad: async () => {
    const user = await getServerUser()
    if (user) throw redirect({ to: '/dashboard' })
  },
  head: () => ({ meta: [{ title: 'Create account · Rollcall' }] }),
  component: RegisterPage,
})

function RegisterPage() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkEmail, setCheckEmail] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    const email = String(fields.get('email')).trim()
    const password = String(fields.get('password'))
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (password !== String(fields.get('confirm'))) {
      setError('The two passwords don’t match.')
      return
    }
    setPending(true)
    setError(null)
    try {
      const user = await signup(email, password, { full_name: name })
      if (user.emailVerified) {
        toast.success('Account created — welcome to Rollcall!')
        await router.invalidate()
        await router.navigate({ to: '/dashboard' })
      } else {
        setCheckEmail(email)
      }
    } catch (err) {
      if (err instanceof AuthError && err.status === 403) {
        setError('Registration is invite-only. Ask an administrator for an invite.')
      } else if (err instanceof AuthError && err.status === 422) {
        setError('That email is already registered or the password is too weak.')
      } else {
        setError('We couldn’t create your account. Please try again.')
      }
    } finally {
      setPending(false)
    }
  }

  if (checkEmail) {
    return (
      <AuthShell
        title="Check your inbox"
        subtitle="One last step to activate your account."
        footer={<Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">Go to sign in</Link>}
      >
        <div role="status" className="flex gap-4 rounded-xl border border-border bg-card p-5">
          <MailCheck className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm">
            If a confirmation email can be sent to <strong className="break-all">{checkEmail}</strong>, it’s on its way. Open the link inside to confirm your address — you’ll be signed in automatically.
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register to manage student records."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <fieldset disabled={pending} className="space-y-5">
          <legend className="sr-only">Registration details</legend>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" autoComplete="name" required maxLength={120} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm</Label>
              <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">At least 8 characters.</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg">
            {pending ? 'Creating account…' : 'Create account'}
          </Button>
        </fieldset>
      </form>
    </AuthShell>
  )
}
