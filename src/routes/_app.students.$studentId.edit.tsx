import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { StudentForm } from '@/components/StudentForm'
import { updateStudent } from '@/lib/students.functions'
import { loadStudent } from '@/lib/student-loader'
import { toFormValues } from '@/lib/student-schema'

export const Route = createFileRoute('/_app/students/$studentId/edit')({
  loader: ({ params }) => loadStudent(params.studentId),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Edit ${loaderData.firstName} ${loaderData.lastName} · Rollcall` : 'Edit student · Rollcall' }],
  }),
  component: EditStudentPage,
})

function EditStudentPage() {
  const student = Route.useLoaderData()
  const router = useRouter()
  const params = { studentId: String(student.id) }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/students/$studentId" params={params} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to profile
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Edit {student.firstName} {student.lastName}
        </h1>
        <p className="mt-2 text-muted-foreground">Changes are saved to the student’s record when you hit save.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-8">
        <StudentForm
          key={student.updatedAt}
          defaultValues={toFormValues(student)}
          submitLabel="Save changes"
          pendingLabel="Saving…"
          onCancel={() => void router.navigate({ to: '/students/$studentId', params })}
          onSubmit={async (values) => {
            await updateStudent({ data: { id: student.id, values } })
            toast.success('Changes saved')
            await router.invalidate()
            await router.navigate({ to: '/students/$studentId', params })
          }}
        />
      </div>
    </div>
  )
}
