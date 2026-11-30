# NexusFlow

Plan, Build, and Deliver Faster.

NexusFlow is a production-style project management SaaS built with Next.js 15,
TypeScript, Tailwind CSS, shadcn/ui-style components, Auth.js, PostgreSQL,
Prisma ORM, React Hook Form, and Zod.

## Features

- Marketing landing page with product positioning and CTA
- Google and email/password signup, login, logout, session handling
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
Use the exact public origin and callback path for each deployed environment.
In Google Cloud, configure the OAuth consent screen and add test users while the
app is in testing mode. Start the app on the same origin as `AUTH_URL`.

Google requires a verified email. If an email/password account already exists,
sign in with the original credentials and use **Settings > Connect Google** to
link the accounts explicitly. Accounts are never linked based on email alone.
If Google rejects the login, check the authorized redirect URI, OAuth consent
screen and test-user access, and ensure that the client ID and secret belong to
the same Google Cloud OAuth web client. Auth.js logs provide server-side error
details; do not share secrets, cookies, or authorization codes.

`AUTH_SECRET` must be a long, random value and must remain stable between
deployments. Generate one with `openssl rand -base64 32`. Changing it signs out
existing sessions. In production set `AUTH_URL` to the deployed HTTPS origin.

## Local Setup

Requires Node.js 20.9 or newer and pnpm.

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
