# Rollcall — Student Management

Rollcall is a responsive student management web app. Staff register and sign in, then add, view, search, edit and delete student records. Every record is stored in a PostgreSQL database.

## Features

- **Student accounts** — registration with email confirmation, sign in, sign out and password reset.
- **Add students** — a validated form covering identity, contact details, program, year, GPA, status, enrollment date, guardian, address and notes.
- **View all records** — a searchable roster (name, email, roll number) with status and program filters and sorting.
- **Edit and delete** — edit any field from a student's profile; deletion asks for confirmation.
- **Overview dashboard** — totals, active and graduated counts, average GPA, and breakdowns by status, program and year.
- **Responsive** — a sidebar and table on desktop; a slide-out menu and cards on phones.

## Technology

| Layer     | Choice                                                                     |
| --------- | -------------------------------------------------------------------------- |
| Frontend  | React 19, HTML and CSS (Tailwind CSS 4), TanStack Start and Router, shadcn/ui |
| Backend   | Node.js server functions (TanStack Start) running as Netlify Functions     |
| Database  | PostgreSQL via Netlify Database, using the Drizzle ORM                     |
| Auth      | Netlify Identity                                                           |
| Hosting   | Netlify, deployed from the connected Git repository                        |

The original spec suggested Express and Vercel. On Netlify, the same Node.js backend runs as server functions, so there's no separate Express server to host or scale. The API is the set of typed functions in `src/lib/students.functions.ts`.

## Running locally

```bash
pnpm install
netlify dev                      # app + Netlify emulation at http://localhost:8888
env -u NETLIFY_DB_URL netlify db migrations apply   # once, with netlify dev running, to create the local tables
```

Netlify Identity isn't emulated under `netlify dev`. To try the sign-in flow, use a deploy preview or the live site.

## Database changes

1. Edit `db/schema.ts`.
2. Run `npx drizzle-kit generate --name <describe_change>`. This writes a migration to `netlify/database/migrations/`.
3. Deploy. Netlify applies migrations automatically before the deploy goes live.

## Possible next steps

- Roles: separate admin/staff permissions from student self-service, for example so students can only view their own profile.
- CSV import and export of the roster.
- Attendance, courses and grade tracking per term.
- Photo uploads for student profiles, using Netlify Blobs.
