import { notFound } from '@tanstack/react-router'
import { getStudent } from '@/lib/students.functions'

export async function loadStudent(studentId: string) {
  const id = Number(studentId)
  if (!Number.isInteger(id) || id <= 0) throw notFound()
  const student = await getStudent({ data: { id } })
  if (!student) throw notFound()
  return student
}
