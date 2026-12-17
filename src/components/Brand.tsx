import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M9 11.5 16 8l7 3.5-7 3.5-7-3.5Z" className="fill-accent" />
      <path
        d="M11.5 14.5v4.2c0 1.5 2 2.8 4.5 2.8s4.5-1.3 4.5-2.8v-4.2"
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <path d="M23 11.5v6" strokeWidth="1.6" strokeLinecap="round" className="stroke-accent" />
    </svg>
  )
}

export function Brand({ className, to = '/' }: { className?: string; to?: '/' | '/dashboard' }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none', className)}>
      <BrandMark />
      <span className="font-display text-xl font-semibold tracking-tight">Rollcall</span>
    </Link>
  )
}
