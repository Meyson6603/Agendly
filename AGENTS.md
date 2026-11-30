<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agendly engineering guide

## Project and architecture

- This repository uses Next.js App Router, React, TypeScript, Tailwind CSS, and Zod.
- Keep HTTP and UI entry points in `src/app` thin: pages compose components and call services; do not put business rules or persistence logic in route components.
- Put reusable UI in `src/components`, business rules in `src/services`, database access in `src/repositories`, and boundary schemas in `src/lib/schemas`.
- Keep server-only secrets in environment variables. Never prefix a secret with `NEXT_PUBLIC_`; commit only placeholders in `.env.example`.
- Use a typed ORM (Prisma or Drizzle) for database access. Do not introduce direct SQL or a database client in a page/component.
- Validate all untrusted input at the boundary with Zod, including form and API payloads.
- Use TypeScript `strict` mode. Do not use `any`; prefer a real type, `unknown` plus narrowing, or a schema-inferred type.
- Keep code files under 250 lines. Split cohesive responsibilities into focused modules rather than suppressing the limit.

## Changes and safety

- Preserve existing user-visible behavior unless the task explicitly asks to change it.
- Ask for confirmation before changing critical configuration, authentication/authorization policy, database migrations, or production environment settings.
- Do not add a success-shaped response when an operation is not actually configured or persisted.
- Use semantic commit messages in English (for example, `feat: add appointment booking flow`).

## Required verification

Before completing a task, run all of the following and fix errors caused by the change:

1. `npm run typecheck`
2. `npm run lint`
3. `npm run test`
4. `npm run build`
