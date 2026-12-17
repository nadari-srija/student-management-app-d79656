import { useEffect, useState } from 'react'
import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { z } from 'zod'
import { Eye, MoreHorizontal, Pencil, Plus, Search, Trash2, UserRoundSearch, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DeleteStudentDialog } from '@/components/DeleteStudentDialog'
import { StatusBadge, StudentAvatar, yearLabel } from '@/components/StudentBits'
import { listPrograms, listStudents } from '@/lib/students.functions'
import { STATUSES, STATUS_LABELS, type StudentRecord } from '@/lib/student-schema'

const searchSchema = z.object({
  q: z.string().max(100).optional().catch(undefined),
  status: z.enum(STATUSES).optional().catch(undefined),
  program: z.string().max(80).optional().catch(undefined),
  sort: z.enum(['newest', 'name', 'roll', 'gpa']).optional().catch(undefined),
})

export const Route = createFileRoute('/_app/students/')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [students, programs] = await Promise.all([
      listStudents({ data: deps }),
      listPrograms(),
    ])
    return { students, programs }
  },
  head: () => ({ meta: [{ title: 'Students · Rollcall' }] }),
  pendingComponent: StudentsSkeleton,
  component: StudentsPage,
})

const ALL = '__all'

function RowActions({ student, onDelete }: { student: StudentRecord; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${student.firstName} ${student.lastName}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link to="/students/$studentId" params={{ studentId: String(student.id) }}>
            <Eye aria-hidden="true" /> View profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/students/$studentId/edit" params={{ studentId: String(student.id) }}>
            <Pencil aria-hidden="true" /> Edit details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 aria-hidden="true" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function StudentsPage() {
  const { students, programs } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const [query, setQuery] = useState(search.q ?? '')
  const [toDelete, setToDelete] = useState<StudentRecord | null>(null)

  useEffect(() => {
    setQuery(search.q ?? '')
  }, [search.q])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed === (search.q ?? '')) return
    const timer = setTimeout(() => {
      void navigate({ search: (prev) => ({ ...prev, q: trimmed || undefined }), replace: true })
    }, 300)
    return () => clearTimeout(timer)
  }, [query, search.q, navigate])

  const filtered = Boolean(search.q || search.status || search.program)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Roster</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Students</h1>
        </div>
        <Button asChild size="lg">
          <Link to="/students/new">
            <Plus aria-hidden="true" /> Add student
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-3 shadow-xs md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or roll number"
            aria-label="Search students"
            className="pl-9"
          />
        </div>
        <Select
          value={search.status ?? ALL}
          onValueChange={(v) =>
            void navigate({ search: (prev) => ({ ...prev, status: v === ALL ? undefined : (v as (typeof STATUSES)[number]) }) })
          }
        >
          <SelectTrigger className="w-full md:w-40" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.program ?? ALL}
          onValueChange={(v) => void navigate({ search: (prev) => ({ ...prev, program: v === ALL ? undefined : v }) })}
        >
          <SelectTrigger className="w-full md:w-52" aria-label="Filter by program">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All programs</SelectItem>
            {Array.from(new Set([...programs, ...(search.program ? [search.program] : [])])).map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.sort ?? 'newest'}
          onValueChange={(v) =>
            void navigate({ search: (prev) => ({ ...prev, sort: v === 'newest' ? undefined : (v as 'name' | 'roll' | 'gpa') }) })
          }
        >
          <SelectTrigger className="w-full md:w-40" aria-label="Sort students">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="name">Name A–Z</SelectItem>
            <SelectItem value="roll">Roll number</SelectItem>
            <SelectItem value="gpa">Highest GPA</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground" role="status">
        {students.length === 1 ? '1 student' : `${students.length} students`}
        {filtered && ' match your filters'}
        {filtered && (
          <>
            {' · '}
            <Link to="/students" className="font-medium text-primary hover:underline">Clear filters</Link>
          </>
        )}
      </p>

      {students.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            {filtered ? <UserRoundSearch className="size-6" aria-hidden="true" /> : <Users className="size-6" aria-hidden="true" />}
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold">{filtered ? 'No matches' : 'No students yet'}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            {filtered ? 'Try a different name or loosen the filters.' : 'Add your first student record to get started.'}
          </p>
          {!filtered && (
            <Button asChild className="mt-6">
              <Link to="/students/new"><Plus aria-hidden="true" /> Add student</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-xs md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead>Roll no.</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="text-right">GPA</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="pl-5">
                      <Link
                        to="/students/$studentId"
                        params={{ studentId: String(s.id) }}
                        className="group flex items-center gap-3 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <StudentAvatar firstName={s.firstName} lastName={s.lastName} className="size-9" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium group-hover:underline">{s.firstName} {s.lastName}</span>
                          <span className="block max-w-56 truncate text-xs text-muted-foreground">{s.email}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{s.rollNumber}</TableCell>
                    <TableCell className="max-w-48 truncate">{s.program}</TableCell>
                    <TableCell>{s.yearOfStudy}</TableCell>
                    <TableCell className="text-right tabular-nums">{s.gpa ?? '—'}</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell className="pr-3">
                      <RowActions student={s} onDelete={() => setToDelete(s)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {students.map((s) => (
              <li key={s.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs">
                <StudentAvatar firstName={s.firstName} lastName={s.lastName} />
                <Link to="/students/$studentId" params={{ studentId: String(s.id) }} className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.firstName} {s.lastName}</p>
                  <p className="truncate text-sm text-muted-foreground">{s.program}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <StatusBadge status={s.status} />
                    <span className="font-mono">{s.rollNumber}</span>
                    <span>· {yearLabel(s.yearOfStudy)}</span>
                    {s.gpa && <span>· GPA {s.gpa}</span>}
                  </div>
                </Link>
                <RowActions student={s} onDelete={() => setToDelete(s)} />
              </li>
            ))}
          </ul>
        </>
      )}

      <DeleteStudentDialog
        student={toDelete}
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        onDeleted={() => router.invalidate()}
      />
    </div>
  )
}

function StudentsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading students">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-16 rounded-xl" />
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    </div>
  )
}
