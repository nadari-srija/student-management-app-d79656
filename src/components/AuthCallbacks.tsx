import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { AuthError, updateUser } from '@netlify/identity'
import { toast } from 'sonner'
import { useIdentity } from '@/components/IdentityProvider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

/** Reacts to links from Identity emails (confirmation, password reset). */
export function AuthCallbacks() {
  const { callback, error, clearCallback } = useIdentity()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (error) {
      toast.error(error)
      clearCallback()
      return
    }
    if (!callback) return
    if (callback.type === 'confirmation' || callback.type === 'oauth' || callback.type === 'email_change') {
      toast.success(callback.type === 'confirmation' ? 'Email confirmed — you’re signed in.' : 'You’re signed in.')
      clearCallback()
      void router.invalidate().then(() => router.navigate({ to: '/dashboard' }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callback, error])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const password = String(fields.get('password'))
    if (password.length < 8) return setFormError('Use at least 8 characters.')
    if (password !== String(fields.get('confirm'))) return setFormError('The two passwords don’t match.')
    setPending(true)
    setFormError(null)
    try {
      await updateUser({ password })
      toast.success('Password updated.')
      clearCallback()
      await router.invalidate()
      await router.navigate({ to: '/dashboard' })
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : 'We couldn’t update your password.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={callback?.type === 'recovery'} onOpenChange={(open) => !open && !pending && clearCallback()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose a new password</DialogTitle>
          <DialogDescription>Your reset link worked. Set a new password to finish.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={pending} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input id="new-password" name="password" type="password" autoComplete="new-password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password-confirm">Confirm new password</Label>
              <Input id="new-password-confirm" name="confirm" type="password" autoComplete="new-password" required />
            </div>
            {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
            <Button type="submit" className="w-full">{pending ? 'Saving…' : 'Save password'}</Button>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  )
}
