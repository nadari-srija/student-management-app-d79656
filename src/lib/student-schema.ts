import { z } from 'zod'

export const PROGRAMS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Commerce',
  'Mathematics',
  'Physics',
  'Biology',
  'Arts & Humanities',
] as const

export const STATUSES = ['active', 'on-leave', 'graduated', 'withdrawn'] as const
export type StudentStatus = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<StudentStatus, string> = {
  active: 'Active',
  'on-leave': 'On leave',
  graduated: 'Graduated',
  withdrawn: 'Withdrawn',
}

export const GENDERS = ['female', 'male', 'non-binary', 'unspecified'] as const
export const GENDER_LABELS: Record<(typeof GENDERS)[number], string> = {
  female: 'Female',
  male: 'Male',
  'non-binary': 'Non-binary',
  unspecified: 'Prefer not to say',
}

const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Use the format YYYY-MM-DD.')

/** Form values (all strings so inputs stay controlled). Shared by client forms and server validation. */
export const studentFormSchema = z.object({
  rollNumber: z.string().trim().min(1, 'Roll number is required.').max(32, 'Keep it under 32 characters.'),
  firstName: z.string().trim().min(1, 'First name is required.').max(80),
  lastName: z.string().trim().min(1, 'Last name is required.').max(80),
  email: z.email('Enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine((v) => v === '' || /^[+()\d\s-]{6,}$/.test(v), 'Enter a valid phone number.'),
  dateOfBirth: optionalDate,
  gender: z.enum(GENDERS),
  program: z.string().trim().min(1, 'Choose a program.').max(80),
  yearOfStudy: z.string().regex(/^[1-6]$/, 'Choose a year between 1 and 6.'),
  status: z.enum(STATUSES),
  gpa: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d(\.\d{1,2})?$/.test(v) && Number(v) <= 4), 'GPA must be between 0.00 and 4.00.'),
  enrollmentDate: optionalDate,
  guardianName: z.string().trim().max(120),
  address: z.string().trim().max(300),
  notes: z.string().trim().max(2000),
})

export type StudentFormValues = z.infer<typeof studentFormSchema>

export const emptyStudentForm: StudentFormValues = {
  rollNumber: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: 'unspecified',
  program: '',
  yearOfStudy: '1',
  status: 'active',
  gpa: '',
  enrollmentDate: '',
  guardianName: '',
  address: '',
  notes: '',
}

/** Client-safe shape returned by the server. */
export type StudentRecord = {
  id: number
  rollNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string | null
  gender: string
  program: string
  yearOfStudy: number
  status: string
  gpa: string | null
  enrollmentDate: string | null
  guardianName: string
  address: string
  notes: string
  createdAt: string
  updatedAt: string
}

export function toFormValues(s: StudentRecord): StudentFormValues {
  return {
    rollNumber: s.rollNumber,
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    phone: s.phone,
    dateOfBirth: s.dateOfBirth ?? '',
    gender: (GENDERS as readonly string[]).includes(s.gender) ? (s.gender as StudentFormValues['gender']) : 'unspecified',
    program: s.program,
    yearOfStudy: String(s.yearOfStudy),
    status: (STATUSES as readonly string[]).includes(s.status) ? (s.status as StudentStatus) : 'active',
    gpa: s.gpa ?? '',
    enrollmentDate: s.enrollmentDate ?? '',
    guardianName: s.guardianName,
    address: s.address,
    notes: s.notes,
  }
}
