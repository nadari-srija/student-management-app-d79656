import type { ReactNode } from 'react'
import { Brand } from '@/components/Brand'

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(28rem,36rem)]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:40px_40px]" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-accent/30 blur-3xl" />
        <Brand className="relative text-primary-foreground [&_rect]:fill-primary-foreground/10" />
        <div className="relative max-w-md">
          <p className="font-display text-4xl leading-tight font-medium">
            “Every student, every record, one calm place to keep them.”
          </p>
          <ul className="mt-10 space-y-3 text-sm text-primary-foreground/80">
            <li className="flex gap-3"><span className="text-accent">●</span> Add, edit and archive student profiles in seconds</li>
            <li className="flex gap-3"><span className="text-accent">●</span> Search the whole roster by name, email or roll number</li>
            <li className="flex gap-3"><span className="text-accent">●</span> Secure sign-in, stored in a managed Postgres database</li>
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/60">© {new Date().getUTCFullYear()} Rollcall</p>
      </aside>
      <main className="flex flex-col px-4 py-8 sm:px-10">
        <Brand className="lg:hidden" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-sm text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  )
}
