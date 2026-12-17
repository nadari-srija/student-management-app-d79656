import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  Database,
  LockKeyhole,
  PencilLine,
  Search,
  Smartphone,
  UserPlus,
} from 'lucide-react'
import { Brand } from '@/components/Brand'
import { Button } from '@/components/ui/button'
import { useIdentity } from '@/components/IdentityProvider'
import { StatusBadge, StudentAvatar } from '@/components/StudentBits'

export const Route = createFileRoute('/')({
  component: Home,
})

const FEATURES = [
  { icon: UserPlus, title: 'Add students fast', body: 'A structured form for identity, academics, guardian details and notes — validated as you type.' },
  { icon: Search, title: 'Find anyone instantly', body: 'Search the full roster by name, email or roll number, then filter by program and status.' },
  { icon: PencilLine, title: 'Edit & delete safely', body: 'Update any field in place. Deletions always ask for confirmation first.' },
  { icon: LockKeyhole, title: 'Secure accounts', body: 'Registration with email confirmation, sign-in and password reset built in.' },
  { icon: Database, title: 'Real Postgres storage', body: 'Every record lives in a managed PostgreSQL database — nothing is lost on refresh.' },
  { icon: Smartphone, title: 'Works on any screen', body: 'A dashboard that becomes cards and a slide-out menu on phones and tablets.' },
]

const PREVIEW = [
  { first: 'Amara', last: 'Okafor', program: 'Computer Science', year: 3, gpa: '3.82', status: 'active' },
  { first: 'Rohan', last: 'Mehta', program: 'Mechanical Engineering', year: 2, gpa: '3.41', status: 'active' },
  { first: 'Lucía', last: 'Fernández', program: 'Business Administration', year: 4, gpa: '3.67', status: 'on-leave' },
  { first: 'Kenji', last: 'Watanabe', program: 'Physics', year: 4, gpa: '3.95', status: 'graduated' },
]

function PrimaryCta() {
  const { user, ready } = useIdentity()
  if (ready && user) {
    return (
      <Button asChild size="lg" className="h-12 px-6 text-base">
        <Link to="/dashboard">
          Open dashboard <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    )
  }
  return (
    <>
      <Button asChild size="lg" className="h-12 px-6 text-base">
        <Link to="/register">
          Create free account <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
        <Link to="/login">Sign in</Link>
      </Button>
    </>
  )
}

function Home() {
  const { user, ready } = useIdentity()
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-content items-center justify-between px-4 py-5 sm:px-6">
        <Brand />
        <nav className="flex items-center gap-2">
          {ready && user ? (
            <Button asChild size="sm">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-content items-center gap-12 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" /> Student records, minus the spreadsheets
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Every student.
              <br />
              <span className="relative inline-block">
                One roll call.
                <svg viewBox="0 0 300 14" className="absolute -bottom-2 left-0 h-3 w-full text-accent" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 10C70 3 160 2 298 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-muted-foreground">
              Rollcall is a calm, fast student management dashboard. Register, sign in, and keep every profile — contact details, program, year, GPA and status — in one secure place.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <PrimaryCta />
            </div>
          </div>

          {/* Product preview */}
          <div className="relative" aria-hidden="true">
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-accent/40 via-secondary to-transparent blur-2xl" />
            <div className="rotate-1 rounded-2xl border border-border bg-card p-4 shadow-2xl shadow-primary/10 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-semibold">Students</p>
                <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">+ Add student</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  ['248', 'Total'],
                  ['221', 'Active'],
                  ['3.48', 'Avg GPA'],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-lg bg-secondary/70 p-3">
                    <p className="font-display text-xl font-semibold tabular-nums">{v}</p>
                    <p className="text-xs text-muted-foreground">{l}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-4 divide-y divide-border rounded-lg border border-border">
                {PREVIEW.map((p) => (
                  <li key={p.first} className="flex items-center gap-3 px-3 py-2.5">
                    <StudentAvatar firstName={p.first} lastName={p.last} className="size-8 text-xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.first} {p.last}</p>
                      <p className="truncate text-xs text-muted-foreground">{p.program} · Year {p.year}</p>
                    </div>
                    <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">{p.gpa}</span>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-content px-4 py-20 sm:px-6">
            <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything a registrar’s desk needs, nothing it doesn’t.
            </h2>
            <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="bg-card p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                    <f.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-content px-4 py-20 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
            <div className="pointer-events-none absolute -top-24 left-1/2 size-96 -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
            <h2 className="relative font-display text-3xl font-semibold tracking-tight sm:text-4xl">Take attendance of your data.</h2>
            <p className="relative mx-auto mt-4 max-w-lg text-primary-foreground/80">
              Create an account in under a minute and add your first student right after.
            </p>
            <div className="relative mt-8 flex justify-center">
              <Button asChild size="lg" variant="secondary" className="h-12 px-6 text-base">
                <Link to={ready && user ? '/dashboard' : '/register'}>
                  {ready && user ? 'Open dashboard' : 'Get started'} <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-content flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Brand />
          <p>Built for schools, colleges and tutoring centres.</p>
        </div>
      </footer>
    </div>
  )
}
