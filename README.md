# Psicología con Cecil

Professional website and practice-management platform for psychology and vocational guidance.

## Structure
- `apps/web`: Next.js public website, admin area and client portal.
- `apps/api`: NestJS API and business logic.

## Requirements
- Node.js 22.12+
- npm 10+

## Local development
```bash
npm install
npm run dev:web
```
Open http://localhost:3000. In another terminal:
```bash
npm run dev:api
```
API health check: http://localhost:3001/api/health.

## Architecture decisions
- Next.js App Router and TypeScript for the web application.
- NestJS and TypeScript for the API.
- Supabase will provide PostgreSQL, authentication and private file storage.
- Client accounts are invitation-only.
- Initially there is one administrator; permissions should accommodate future collaborators.
- Clinical notes and client-visible information must have separate authorization boundaries.

This branch establishes the scaffold only. Authentication, database schema, clinical workflows and production deployment are future milestones.

Never commit secrets, environment files or real client information.
