import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  getUser,
  handleAuthCallback,
  onAuthChange,
  type CallbackResult,
  type User,
} from '@netlify/identity'

type IdentityState = {
  user: User | null
  ready: boolean
  error: string | null
  callback: CallbackResult | null
}

type IdentityContextValue = IdentityState & { clearCallback: () => void }

const IdentityContext = createContext<IdentityContextValue | null>(null)

const CALLBACK_KEYS = [
  'confirmation_token',
  'recovery_token',
  'invite_token',
  'email_change_token',
  'access_token',
]

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<IdentityState>({
    user: null,
    ready: false,
    error: null,
    callback: null,
  })

  useEffect(() => {
    let active = true
    const unsubscribe = onAuthChange((_event, user) => {
      if (active) setState((previous) => ({ ...previous, user }))
    })
    async function initialize() {
      try {
        const parameters = new URLSearchParams(window.location.hash.slice(1))
        const hasCallback = CALLBACK_KEYS.some((name) => parameters.has(name))
        const callback = hasCallback ? await handleAuthCallback() : null
        const user = await getUser()
        if (active) setState({ user, ready: true, error: null, callback })
      } catch {
        if (active)
          setState({
            user: null,
            ready: true,
            error: 'That link has expired or was already used. Please sign in again.',
            callback: null,
          })
      }
    }
    void initialize()
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const value: IdentityContextValue = {
    ...state,
    clearCallback: () => setState((previous) => ({ ...previous, callback: null, error: null })),
  }

  return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>
}

export function useIdentity() {
  const state = useContext(IdentityContext)
  if (!state) throw new Error('IdentityProvider is required')
  return state
}
