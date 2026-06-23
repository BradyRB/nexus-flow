# NexusFlow

Plan, Build, and Deliver Faster.

NexusFlow is a production-style project management SaaS built with Next.js 15,
TypeScript, Tailwind CSS, shadcn/ui-style components, Auth.js, PostgreSQL,
Prisma ORM, React Hook Form, and Zod.

## Features

- Marketing landing page with product positioning and CTA
- Email/password signup, login, logout, session handling
- Protected dashboard, project, task, and settings routes
- Server-side authorization for every project/task read and mutation
- Project CRUD with status, priority, owner, due date, and activity
- Task CRUD with assignment, status, priority, due date, and description
- Activity feed for important project and task events
- Empty, loading, error, filter, badge, table, and confirmation-dialog states
- Responsive light SaaS dashboard design

## Environment Variables

Create `.env` from `.env.example`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/nexusflow?sslmode=require"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

Use a Neon PostgreSQL connection string for `DATABASE_URL`.
Create a Google OAuth client in Google Cloud Console and add
`http://localhost:3000/api/auth/callback/google` as a local redirect URI.

## Local Setup

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open `http://localhost:3000`.

## Validation

```bash
pnpm lint
pnpm build
```

The app is designed so builds can complete without a live database connection,
but runtime CRUD requires a valid PostgreSQL database and migrated schema.
