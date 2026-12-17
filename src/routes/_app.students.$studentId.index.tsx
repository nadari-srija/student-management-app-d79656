import { useState, type ReactNode } from 'react'
import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { ArrowLeft, CalendarDays, Mail, MapPin, Pencil, Phone, Trash2, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DeleteStudentDialog } from '@/components/DeleteStudentDialog'
import { StatusBadge, StudentAvatar, formatDate, yearLabel } from '@/components/StudentBits'
import { loadStudent } from '@/lib/student-loader'
import { GENDER_LABELS } from '@/lib/student-schema'

export const Route = createFileRoute('/_app/students/$studentId/')({
  loader: ({ params }) => loadStudent(params.studentId),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.firstName} ${loaderData.lastName} · Rollcall` : 'Student · Rollcall' }],
  }),
  component: StudentProfilePage,
})

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1 break-words">{children || '—'}</dd>
    </div>
  )
}

function StudentProfilePage() {
  const s = Route.useLoaderData()
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const gpa = s.gpa ? Number(s.gpa) : null

  return (
    <div className="space-y-6">
      <Link to="/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> All students
      </Link>

      <header className="relative overflow-hidden rounded-2xl border border-border bg-primary p-6 text-primary-foreground sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <StudentAvatar firstName={s.firstName} lastName={s.lastName} className="size-16 bg-accent text-lg text-accent-foreground ring-4 ring-primary-foreground/15" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {s.firstName} {s.lastName}
              </h1>
              <p className="mt-1 text-sm text-primary-foreground/80">
                <span className="font-mono">{s.rollNumber}</span> · {s.program} · {yearLabel(s.yearOfStudy)}
              </p>
              <StatusBadge status={s.status} className="mt-3" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="secondary">
              <Link to="/students/$studentId/edit" params={{ studentId: String(s.id) }}>
                <Pencil aria-hidden="true" /> Edit
              </Link>
            </Button>
            <Button variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={() => setConfirming(true)}>
              <Trash2 aria-hidden="true" /> Delete
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Academic record</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <Detail label="Program">{s.program}</Detail>
            <Detail label="Year of study">{yearLabel(s.yearOfStudy)}</Detail>
            <Detail label="Enrollment date">{formatDate(s.enrollmentDate)}</Detail>
            <Detail label="Status"><StatusBadge status={s.status} /></Detail>
          </dl>
          <div className="mt-6 rounded-lg bg-secondary/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">GPA</span>
              <span className="font-display text-2xl font-semibold tabular-nums">{s.gpa ?? '—'}<span className="text-sm text-muted-foreground"> / 4.00</span></span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-background"
              role="meter"
              aria-label="GPA"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={gpa ?? 0}
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${((gpa ?? 0) / 4) * 100}%` }} />
            </div>
          </div>
          {s.notes && (
            <div className="mt-6">
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Notes</h3>
              <p className="mt-2 whitespace-pre-line">{s.notes}</p>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="font-display text-lg font-semibold">Contact & personal</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><a href={`mailto:${s.email}`} className="break-all text-primary hover:underline">{s.email}</a></li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />{s.phone ? <a href={`tel:${s.phone}`} className="hover:underline">{s.phone}</a> : '—'}</li>
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{s.address || '—'}</span></li>
            <li className="flex gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>Born {formatDate(s.dateOfBirth)}</span></li>
            <li className="flex gap-3"><UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{GENDER_LABELS[s.gender as keyof typeof GENDER_LABELS] ?? '—'}</span></li>
          </ul>
          <dl className="mt-6 border-t border-border pt-5 text-sm">
            <Detail label="Guardian">{s.guardianName}</Detail>
          </dl>
          <p className="mt-6 text-xs text-muted-foreground">
            Added {formatDate(s.createdAt)} · Updated {formatDate(s.updatedAt)}
          </p>
        </section>
      </div>

      <DeleteStudentDialog
        student={s}
        open={confirming}
        onOpenChange={setConfirming}
        onDeleted={async () => {
          await router.navigate({ to: '/students' })
          await router.invalidate()
        }}
      />
    </div>
  )
}
