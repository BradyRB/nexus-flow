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
* Auth.js session management
* Protected routes
* Secure user isolation

### Project Management

* Create projects
* Edit projects
* Delete projects
* Project detail views

### Task Management

* Create tasks
* Edit tasks
* Delete tasks
* Status tracking
* Priority management
* Due dates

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
