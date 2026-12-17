import {
  pgTable,
  serial,
  text,
  integer,
  date,
  numeric,
  timestamp,
  index,
} from 'drizzle-orm/pg-core'

export const students = pgTable(
  'students',
  {
    id: serial().primaryKey(),
    rollNumber: text('roll_number').notNull().unique(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text().notNull(),
    phone: text().notNull().default(''),
    dateOfBirth: date('date_of_birth', { mode: 'string' }),
    gender: text().notNull().default('unspecified'),
    program: text().notNull(),
    yearOfStudy: integer('year_of_study').notNull().default(1),
    status: text().notNull().default('active'),
    gpa: numeric({ precision: 3, scale: 2 }),
    enrollmentDate: date('enrollment_date', { mode: 'string' }),
    guardianName: text('guardian_name').notNull().default(''),
    address: text().notNull().default(''),
    notes: text().notNull().default(''),
    createdBy: text('created_by').notNull(),
    updatedBy: text('updated_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('students_program_idx').on(t.program), index('students_status_idx').on(t.status)],
)

export type Student = typeof students.$inferSelect
export type NewStudent = typeof students.$inferInsert
