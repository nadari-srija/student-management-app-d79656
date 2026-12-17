import { useForm, type Control } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  GENDERS,
  GENDER_LABELS,
  PROGRAMS,
  STATUSES,
  STATUS_LABELS,
  studentFormSchema,
  type StudentFormValues,
} from '@/lib/student-schema'

type TextFieldName = Exclude<keyof StudentFormValues, 'gender' | 'status'>

function TextField({
  control,
  name,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  description,
  required,
}: {
  control: Control<StudentFormValues>
  name: TextFieldName
  label: string
  type?: string
  placeholder?: string
  autoComplete?: string
  description?: string
  required?: boolean
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            {required && <span className="text-destructive" aria-hidden="true">*</span>}
          </FormLabel>
          <FormControl>
            <Input type={type} placeholder={placeholder} autoComplete={autoComplete} {...field} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-border py-8 first:pt-0 last:border-b-0 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

export function StudentForm({
  defaultValues,
  submitLabel,
  pendingLabel,
  onSubmit,
  onCancel,
}: {
  defaultValues: StudentFormValues
  submitLabel: string
  pendingLabel: string
  onSubmit: (values: StudentFormValues) => Promise<void>
  onCancel: () => void
}) {
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues,
  })

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors('root')
    try {
      await onSubmit(values)
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : ''
      if (/roll number/i.test(message)) {
        form.setError('rollNumber', { message })
      } else {
        form.setError('root', {
          message: message || 'The record couldn’t be saved. Please try again.',
        })
      }
    }
  })

  const programOptions = Array.from(new Set([...PROGRAMS, defaultValues.program].filter(Boolean)))

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={form.formState.isSubmitting}>
          <legend className="sr-only">Student details</legend>
          <Section title="Identity" description="Who the student is and how to reach them.">
            <TextField control={form.control} name="firstName" label="First name" autoComplete="off" required />
            <TextField control={form.control} name="lastName" label="Last name" autoComplete="off" required />
            <TextField control={form.control} name="email" label="Email" type="email" placeholder="name@school.edu" autoComplete="off" required />
            <TextField control={form.control} name="phone" label="Phone" type="tel" placeholder="+1 555 010 2030" autoComplete="off" />
            <TextField control={form.control} name="dateOfBirth" label="Date of birth" type="date" />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {GENDERS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {GENDER_LABELS[g]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Section>

          <Section title="Academics" description="Enrollment, program and standing.">
            <TextField
              control={form.control}
              name="rollNumber"
              label="Roll number"
              placeholder="CS-2026-014"
              description="Unique per student. Saved in capitals."
              required
            />
            <FormField
              control={form.control}
              name="program"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Program<span className="text-destructive" aria-hidden="true">*</span>
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programOptions.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="yearOfStudy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year of study</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {['1', '2', '3', '4', '5', '6'].map((y) => (
                        <SelectItem key={y} value={y}>
                          Year {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <TextField control={form.control} name="gpa" label="GPA" placeholder="3.40" description="On a 4.00 scale. Leave blank if not graded yet." />
            <TextField control={form.control} name="enrollmentDate" label="Enrollment date" type="date" />
          </Section>

          <Section title="Family & notes" description="Guardian contact, address and anything else worth recording.">
            <TextField control={form.control} name="guardianName" label="Guardian name" autoComplete="off" />
            <TextField control={form.control} name="address" label="Address" autoComplete="off" />
            <div className="sm:col-span-2">
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea rows={4} placeholder="Scholarships, accommodations, advisor remarks…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Section>

          {form.formState.errors.root && (
            <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}

          <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:mx-0 sm:flex-row sm:justify-end sm:rounded-b-xl sm:px-0">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" className="sm:min-w-36">
              {form.formState.isSubmitting ? pendingLabel : submitLabel}
            </Button>
          </div>
        </fieldset>
      </form>
    </Form>
  )
}
