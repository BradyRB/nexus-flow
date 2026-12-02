# NexusFlow

**Plan, Build, and Deliver Faster.**

NexusFlow is a modern full-stack project management platform inspired by products such as Linear, Notion Projects, and Jira. Built with a production-oriented architecture, it demonstrates authentication, authorization, database design, server-side validation, and real-world SaaS application development.

**Live Demo:** https://nexus-flow-jet.vercel.app

---

## Overview

NexusFlow was designed to showcase professional full-stack engineering capabilities through a complete SaaS workflow.

The application allows users to:

* Sign in securely with Google OAuth
* Create and manage projects
* Create, update, and organize tasks
* Track activity across projects
* Access protected application areas
* Persist data in a cloud-hosted PostgreSQL database

The project emphasizes clean architecture, strong type safety, modern authentication patterns, and production readiness.

---

## Features

### Authentication

* Google OAuth Authentication
* Email and password signup and login
* Explicit Google account linking from settings
* Auth.js session management
* Protected routes
* Secure user isolation
* Team membership with owner-managed, single-use invitation links

### Project Management

* Create projects
* Edit projects
* Delete projects
* Project detail views
* Personal and team projects with server-side membership checks

### Task Management

* Create tasks
* Edit tasks
* Delete tasks
* Status tracking
* Priority management
* Due dates
* Assign tasks to members of the project's team

### Activity Tracking

* Activity feed
* Project history
* Task change visibility

### User Experience

* Responsive design
* Mobile-friendly interface
* Modern SaaS dashboard
* Clean information architecture
* Accessibility-conscious UI
* Search across your projects and tasks

---

## Tech Stack

### Frontend

* Next.js 15
* React
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend

* Next.js Server Actions
* Auth.js
* Prisma ORM

### Database

* PostgreSQL
* Neon Database

### Validation & Forms

* React Hook Form
* Zod

### Deployment

* Vercel

---

## Architecture Highlights

* Server Components where appropriate
* Protected server-side operations
* User-scoped authorization
* Type-safe database access through Prisma
* Centralized validation with Zod
* Production-ready authentication flow

---

## Database Models

Core entities include:

* User
* Account
* Session
* Project
* Task
* Activity

Relationships are structured to ensure users can only access and manage their own data.

---

## Production Deployment

The application is deployed on Vercel and uses:

* Neon PostgreSQL
* Google OAuth
* Auth.js
* Prisma ORM

All production credentials are managed through environment variables.

---

## Local Setup

Requires Node.js 20.9 or newer and pnpm. Set these variables in a local `.env`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/nexusflow?sslmode=require"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

Use a Neon PostgreSQL connection string for `DATABASE_URL`. Create a Google
OAuth web client and configure the consent screen, adding test users while the
app is in testing mode. Add `http://localhost:3000/api/auth/callback/google`
as a local authorized redirect URI. For deployment, use the exact HTTPS origin
and callback path, and set `AUTH_URL` to that origin.

Google requires a verified email. If an email/password account already exists,
sign in using the original credentials and select **Settings > Connect Google**.
Accounts are not linked based on email alone. If login fails, check the consent
screen, test-user access, and that the OAuth client ID, secret, and redirect URI
belong to the same Google Cloud web client.

`AUTH_SECRET` must be long, random, and stable across deployments. Generate one
with `openssl rand -base64 32`; changing it signs out existing sessions. Never
commit or share environment secrets, cookies, or OAuth authorization codes.

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

For an existing database, back it up before deploying schema changes and run
`pnpm exec prisma migrate deploy` using a direct PostgreSQL connection in
`DATABASE_URL` (with Neon, use the non-pooler endpoint for migrations). Use the
pooled connection for application traffic if desired. Existing projects remain personal until their
owners explicitly share them with a team. Team invitation links are manually
shared, expire after seven days, and can be used once; no email service is used.

For validation, run `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
`node --env-file=.env scripts/verify-auth.cjs` runs integration checks against
a running local server and a **dedicated test database**, creating and removing
temporary test users and their data. Never run it against an unknown database.
`node --env-file=.env scripts/verify-teams.cjs` creates and removes a uniquely
named temporary PostgreSQL schema to exercise invitations and authorization;
it requires schema creation privileges and uses Neon's direct endpoint when possible.
See [FUNCIONALIDADES.md](FUNCIONALIDADES.md) for the feature list and current limits.

---

## Project Goals

This project was built as part of a software engineering portfolio focused on demonstrating:

* Full-stack application development
* Authentication and authorization
* Database architecture
* API and server-side logic
* Production deployment workflows
* Modern SaaS engineering practices

---

## Author

**Brady Rodriguez**

Software Engineering Student | Full-Stack Developer

GitHub: https://github.com/BradyRB
