import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { deleteStudent } from '@/lib/students.functions'

export function DeleteStudentDialog({
  student,
  open,
  onOpenChange,
  onDeleted,
}: {
  student: { id: number; firstName: string; lastName: string; rollNumber: string } | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => Promise<void> | void
}) {
  const [pending, setPending] = useState(false)

  async function confirm() {
    if (!student) return
    setPending(true)
    try {
      await deleteStudent({ data: { id: student.id } })
      toast.success(`${student.firstName} ${student.lastName} was removed`)
      onOpenChange(false)
      await onDeleted()
    } catch {
      toast.error('The record couldn’t be deleted. Please try again.')
    } finally {
      setPending(false)
    }
  }

  let body: ReactNode = null
  if (student) {
    body = (
      <>
        This permanently deletes <strong>{student.firstName} {student.lastName}</strong> ({student.rollNumber}) and all of their details. This can’t be undone.
      </>
    )
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete student record?</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Keep record
          </Button>
          <Button variant="destructive" onClick={() => void confirm()} disabled={pending}>
            {pending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
