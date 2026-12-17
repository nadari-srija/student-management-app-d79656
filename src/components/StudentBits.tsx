import { cn } from '@/lib/utils'
import { STATUS_LABELS, type StudentStatus } from '@/lib/student-schema'

const STATUS_STYLES: Record<StudentStatus, string> = {
  active: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  'on-leave': 'bg-amber-100 text-amber-900 border-amber-200',
  graduated: 'bg-sky-100 text-sky-900 border-sky-200',
  withdrawn: 'bg-stone-200 text-stone-800 border-stone-300',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const key = (status in STATUS_LABELS ? status : 'active') as StudentStatus
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        STATUS_STYLES[key],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {STATUS_LABELS[key]}
    </span>
  )
}

const AVATAR_TONES = [
  'bg-primary text-primary-foreground',
  'bg-accent text-accent-foreground',
  'bg-emerald-700 text-white',
  'bg-rose-700 text-white',
  'bg-sky-700 text-white',
  'bg-violet-700 text-white',
]

export function StudentAvatar({
  firstName,
  lastName,
  className,
}: {
  firstName: string
  lastName: string
  className?: string
}) {
  const initials = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase()
  const tone = AVATAR_TONES[(firstName.length * 7 + lastName.length * 3) % AVATAR_TONES.length]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold',
        tone,
        className,
      )}
    >
      {initials || '?'}
    </span>
  )
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function yearLabel(year: number) {
  const suffix = year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'
  return `${year}${suffix} year`
}
