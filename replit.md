# CodeAlpha Social Media

A polished, seeded social media internship demonstration with a React/Vite frontend and a small Express API service.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/codealpha-social-media run dev` — run the social media frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Managed workflows provide `PORT` and `BASE_PATH` for the app preview.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite
- API: Express 5 with an intentionally small in-memory demo data store
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/codealpha-social-media/src/App.tsx` — all social screens and interactions
- `artifacts/codealpha-social-media/src/index.css` — Poppy visual theme and responsive utilities
- `artifacts/api-server/src/routes/social.ts` — seeded demo data and social API mutations
- `lib/api-spec/openapi.yaml` — source-of-truth API contract
- `README.md` — Windows setup and run instructions

## Architecture decisions

- The demo uses an in-memory API store so the internship presentation is easy to run and explain.
- The OpenAPI contract drives generated React Query hooks, keeping frontend requests aligned with backend routes.
- Fictional demo content is seeded in the API so the first page always feels alive.
- The frontend is built as one responsive app with route-level screens rather than separate deployments.

## Product

Users can browse a social feed, view stories, publish posts, like and comment, follow suggested people, explore profiles, chat in seeded conversations, and review activity notifications.

## User preferences

The requested visual direction is a modern social media interface with purple/pink/orange gradients, white cards, rounded avatars, hover animations, and mobile responsiveness.

## Gotchas

- Restart both managed workflows after changing API or frontend run configuration.
- Re-run API codegen after changing `lib/api-spec/openapi.yaml`.
- API interaction state resets when the backend workflow restarts.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
