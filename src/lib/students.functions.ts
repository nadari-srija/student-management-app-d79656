import { createServerFn } from '@tanstack/react-start'
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../../db/index.js'
import { students, type Student } from '../../db/schema.js'
import { requireIdentity } from '@/lib/identity.functions'
import {
  STATUSES,
  studentFormSchema,
  type StudentFormValues,
  type StudentRecord,
} from '@/lib/student-schema'

function toRecord(s: Student): StudentRecord {
  return {
    id: s.id,
    rollNumber: s.rollNumber,
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    phone: s.phone,
    dateOfBirth: s.dateOfBirth,
    gender: s.gender,
    program: s.program,
    yearOfStudy: s.yearOfStudy,
    status: s.status,
    gpa: s.gpa,
    enrollmentDate: s.enrollmentDate,
    guardianName: s.guardianName,
    address: s.address,
    notes: s.notes,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }
}

function toColumns(v: StudentFormValues) {
  return {
    rollNumber: v.rollNumber.toUpperCase(),
    firstName: v.firstName,
    lastName: v.lastName,
    email: v.email.toLowerCase(),
    phone: v.phone,
    dateOfBirth: v.dateOfBirth || null,
    gender: v.gender,
    program: v.program,
    yearOfStudy: Number(v.yearOfStudy),
    status: v.status,
    gpa: v.gpa === '' ? null : Number(v.gpa).toFixed(2),
    enrollmentDate: v.enrollmentDate || null,
    guardianName: v.guardianName,
    address: v.address,
    notes: v.notes,
  }
}

function isUniqueViolation(error: unknown): boolean {
  let e: unknown = error
  for (let i = 0; i < 4 && e && typeof e === 'object'; i++) {
    if ((e as { code?: string }).code === '23505') return true
    e = (e as { cause?: unknown }).cause
  }
  return false
}

const DUPLICATE_MESSAGE = 'Another student already uses this roll number.'

const listInput = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  program: z.string().trim().max(80).optional(),
  sort: z.enum(['newest', 'name', 'roll', 'gpa']).optional(),
})

export const listStudents = createServerFn({ method: 'GET' })
  .middleware([requireIdentity])
  .validator(listInput)
  .handler(async ({ data }) => {
    const filters: SQL[] = []
    if (data.q) {
      const term = `%${data.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`
      const match = or(
        ilike(students.firstName, term),
        ilike(students.lastName, term),
        ilike(students.email, term),
        ilike(students.rollNumber, term),
        ilike(sql`${students.firstName} || ' ' || ${students.lastName}`, term),
      )
      if (match) filters.push(match)
    }
    if (data.status) filters.push(eq(students.status, data.status))
    if (data.program) filters.push(eq(students.program, data.program))

    const order =
      data.sort === 'name'
        ? [asc(students.lastName), asc(students.firstName)]
        : data.sort === 'roll'
          ? [asc(students.rollNumber)]
          : data.sort === 'gpa'
            ? [sql`${students.gpa} desc nulls last`]
            : [desc(students.createdAt)]

    const rows = await db
      .select()
      .from(students)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(...order)
      .limit(500)
    return rows.map(toRecord)
  })

export const getStudent = createServerFn({ method: 'GET' })
  .middleware([requireIdentity])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const [row] = await db.select().from(students).where(eq(students.id, data.id)).limit(1)
    return row ? toRecord(row) : null
  })

export const createStudent = createServerFn({ method: 'POST' })
  .middleware([requireIdentity])
  .validator(studentFormSchema)
  .handler(async ({ data, context }) => {
    try {
      const [row] = await db
        .insert(students)
        .values({ ...toColumns(data), createdBy: context.user.id, updatedBy: context.user.id })
        .returning()
      return toRecord(row)
    } catch (error) {
      if (isUniqueViolation(error)) throw new Error(DUPLICATE_MESSAGE)
      throw error
    }
  })

export const updateStudent = createServerFn({ method: 'POST' })
  .middleware([requireIdentity])
  .validator(z.object({ id: z.number().int().positive(), values: studentFormSchema }))
  .handler(async ({ data, context }) => {
    try {
      const [row] = await db
        .update(students)
        .set({ ...toColumns(data.values), updatedBy: context.user.id, updatedAt: new Date() })
        .where(eq(students.id, data.id))
        .returning()
      if (!row) throw new Error('This student record no longer exists.')
      return toRecord(row)
    } catch (error) {
      if (isUniqueViolation(error)) throw new Error(DUPLICATE_MESSAGE)
      throw error
    }
  })

export const deleteStudent = createServerFn({ method: 'POST' })
  .middleware([requireIdentity])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const deleted = await db
      .delete(students)
      .where(eq(students.id, data.id))
      .returning({ id: students.id })
    return { deleted: deleted.length > 0 }
  })

export const getDashboardStats = createServerFn({ method: 'GET' })
  .middleware([requireIdentity])
  .handler(async () => {
    const [byStatus, byProgram, byYear, recent, [gpaRow]] = await Promise.all([
      db.select({ status: students.status, total: count() }).from(students).groupBy(students.status),
      db
        .select({ program: students.program, total: count() })
        .from(students)
        .groupBy(students.program)
        .orderBy(desc(count()))
        .limit(6),
      db
        .select({ year: students.yearOfStudy, total: count() })
        .from(students)
        .groupBy(students.yearOfStudy)
        .orderBy(asc(students.yearOfStudy)),
      db.select().from(students).orderBy(desc(students.createdAt)).limit(5),
      db.select({ avg: sql<string | null>`avg(${students.gpa})` }).from(students),
    ])
    const total = byStatus.reduce((sum, r) => sum + Number(r.total), 0)
    return {
      total,
      byStatus: byStatus.map((r) => ({ status: r.status, total: Number(r.total) })),
      byProgram: byProgram.map((r) => ({ program: r.program, total: Number(r.total) })),
      byYear: byYear.map((r) => ({ year: r.year, total: Number(r.total) })),
      averageGpa: gpaRow?.avg ? Number(gpaRow.avg).toFixed(2) : null,
      recent: recent.map(toRecord),
    }
  })

export const listPrograms = createServerFn({ method: 'GET' })
  .middleware([requireIdentity])
  .handler(async () => {
    const rows = await db
      .selectDistinct({ program: students.program })
      .from(students)
      .orderBy(asc(students.program))
    return rows.map((r) => r.program)
  })
