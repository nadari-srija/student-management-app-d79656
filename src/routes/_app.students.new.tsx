import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { StudentForm } from '@/components/StudentForm'
import { createStudent } from '@/lib/students.functions'
import { emptyStudentForm } from '@/lib/student-schema'

export const Route = createFileRoute('/_app/students/new')({
  head: () => ({ meta: [{ title: 'Add student · Rollcall' }] }),
  component: NewStudentPage,
})

function NewStudentPage() {
  const router = useRouter()
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-8">
      <div>
        <Link to="/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> All students
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Add a student</h1>
        <p className="mt-2 text-muted-foreground">Fields marked * are required. Everything else can be filled in later.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-8">
        <StudentForm
          defaultValues={{ ...emptyStudentForm, enrollmentDate: today }}
          submitLabel="Save student"
          pendingLabel="Saving…"
          onCancel={() => void router.navigate({ to: '/students' })}
          onSubmit={async (values) => {
            const created = await createStudent({ data: values })
            toast.success(`${created.firstName} ${created.lastName} was added`)
            await router.invalidate()
            await router.navigate({ to: '/students/$studentId', params: { studentId: String(created.id) } })
          }}
        />
      </div>
    </div>
  )
}
