import { useState } from 'react'
import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'
import { logout } from '@netlify/identity'
import { GraduationCap, LayoutDashboard, LogOut, Menu, Plus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Brand } from '@/components/Brand'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getServerUser, type SessionUser } from '@/lib/identity.functions'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ location }) => {
    const user = await getServerUser()
    if (!user) throw redirect({ to: '/login', search: { redirect: location.href } })
    return { user }
  },
  component: AppLayout,
})

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/students', label: 'Students', icon: Users, exact: false },
] as const

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  return (
    <nav aria-label="Main" className="space-y-1">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors motion-reduce:transition-none',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function displayName(user: SessionUser) {
  return user.name || user.email || 'Account'
}

function UserMenu({ user, compact }: { user: SessionUser; compact?: boolean }) {
  const router = useRouter()
  async function signOut() {
    try {
      await logout()
    } catch {
      // Session already gone — continue to the public page.
    }
    toast.success('Signed out')
    await router.invalidate()
    await router.navigate({ to: '/' })
  }
  const initial = displayName(user)[0]?.toUpperCase() ?? '?'
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-3 rounded-lg text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            compact ? 'p-1' : 'w-full p-2 hover:bg-secondary',
          )}
          aria-label="Account menu"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-display font-semibold text-accent-foreground">
            {initial}
          </span>
          {!compact && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{displayName(user)}</span>
              {user.name && user.email && (
                <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              )}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut className="size-4" aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AppLayout() {
  const { user } = Route.useRouteContext()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-card px-4 py-6 lg:flex">
        <Brand to="/dashboard" className="px-2" />
        <div className="mt-8 flex-1">
          <NavLinks />
          <Button asChild className="mt-6 w-full">
            <Link to="/students/new">
              <Plus aria-hidden="true" /> Add student
            </Link>
          </Button>
        </div>
        <div className="rounded-xl border border-border bg-secondary/60 p-4 text-xs text-muted-foreground">
          <GraduationCap className="mb-2 size-5 text-primary" aria-hidden="true" />
          Records are saved securely to your school’s database as soon as you hit save.
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <UserMenu user={user} />
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-6">
              <SheetHeader className="p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SheetDescription className="sr-only">Move between dashboard sections.</SheetDescription>
                <Brand to="/dashboard" />
              </SheetHeader>
              <div className="mt-6">
                <NavLinks onNavigate={() => setOpen(false)} />
                <Button asChild className="mt-6 w-full">
                  <Link to="/students/new" onClick={() => setOpen(false)}>
                    <Plus aria-hidden="true" /> Add student
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <Brand to="/dashboard" />
        </div>
        <UserMenu user={user} compact />
      </header>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
