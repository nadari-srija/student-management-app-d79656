import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, BookOpen, GraduationCap, Plus, TrendingUp, Users } from 'lucide-react'
import type { ComponentType } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge, StudentAvatar, formatDate, yearLabel } from '@/components/StudentBits'
import { getDashboardStats } from '@/lib/students.functions'
import { STATUSES, STATUS_LABELS } from '@/lib/student-schema'

export const Route = createFileRoute('/_app/dashboard')({
  loader: () => getDashboardStats(),
  head: () => ({ meta: [{ title: 'Overview · Rollcall' }] }),
  pendingComponent: DashboardSkeleton,
  component: DashboardPage,
})

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string
  hint: string
  icon: ComponentType<{ className?: string }>
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

function BarList({
  title,
  rows,
  empty,
}: {
  title: string
  rows: { label: string; value: number }[]
  empty: string
}) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate">{r.label}</span>
                <span className="font-medium tabular-nums">{r.value}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(4, (r.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DashboardPage() {
  const stats = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const statusCount = (s: string) => stats.byStatus.find((r) => r.status === s)?.total ?? 0
  const active = statusCount('active')
  const firstName = user.name?.split(' ')[0]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Overview</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {firstName ? `Good to see you, ${firstName}` : 'Student overview'}
          </h1>
        </div>
        <Button asChild size="lg">
          <Link to="/students/new">
            <Plus aria-hidden="true" /> Add student
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total students" value={String(stats.total)} hint="All records on file" icon={Users} />
        <StatCard
          label="Active"
          value={String(active)}
          hint={stats.total ? `${Math.round((active / stats.total) * 100)}% of the roster` : 'No students yet'}
          icon={BookOpen}
        />
        <StatCard label="Graduated" value={String(statusCount('graduated'))} hint="Completed their program" icon={GraduationCap} />
        <StatCard label="Average GPA" value={stats.averageGpa ?? '—'} hint="Across graded students" icon={TrendingUp} />
      </div>

      {stats.total === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Users className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold">Your roster is empty</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Add your first student to start building profiles, tracking status and seeing program breakdowns here.
          </p>
          <Button asChild className="mt-6">
            <Link to="/students/new">
              <Plus aria-hidden="true" /> Add the first student
            </Link>
          </Button>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-border bg-card shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-lg font-semibold">Recently added</h2>
              <Link to="/students" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="divide-y divide-border">
              {stats.recent.map((s) => (
                <li key={s.id}>
                  <Link
                    to="/students/$studentId"
                    params={{ studentId: String(s.id) }}
                    className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-secondary/50 motion-reduce:transition-none"
                  >
                    <StudentAvatar firstName={s.firstName} lastName={s.lastName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {s.firstName} {s.lastName}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {s.program} · {yearLabel(s.yearOfStudy)}
                      </p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <StatusBadge status={s.status} />
                      <p className="mt-1 text-xs text-muted-foreground">Added {formatDate(s.createdAt)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-6">
            <BarList
              title="By status"
              rows={STATUSES.map((s) => ({ label: STATUS_LABELS[s], value: statusCount(s) }))}
              empty="No students yet."
            />
          </div>

          <BarList
            title="Top programs"
            rows={stats.byProgram.map((r) => ({ label: r.program, value: r.total }))}
            empty="No programs yet."
          />
          <BarList
            title="By year of study"
            rows={stats.byYear.map((r) => ({ label: yearLabel(r.year), value: r.total }))}
            empty="No students yet."
          />
        </div>
      )}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading overview">
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  )
}
