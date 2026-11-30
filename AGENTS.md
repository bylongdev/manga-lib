# Repository Guidelines

## Project Structure & Module Organization

- `front/`: Next.js App Router frontend. Pages and API handlers live in `app/`, page components in `app/components/`, UI primitives in `components/ui/`, helpers in `lib/`, and static assets in `public/`.
- `server/`: Express API in TypeScript. Routes are in `src/routes/`, MongoDB connections in `src/database/`, and environment configuration in `src/config/`. API responses use MongoDB and Redis caching.
- `worker/`: Python ingestion service. `main.py` runs the polling loop, `fetcher/fetcherClient.py` fetches MangaDex data, and `database/mongo.py` handles persistence.
- Docker Compose files define infrastructure; `nginx/` contains proxy configuration. Local MongoDB data belongs in ignored `mongo/data/`.

## Build, Test, and Development Commands

Run from the repository root:

- `pnpm --dir front install --frozen-lockfile` and `pnpm --dir server install --frozen-lockfile`: install locked dependencies.
- `npm --prefix front run dev`: start Next.js on port 3000.
- `npm --prefix front run lint`: run ESLint with Next.js/TypeScript rules.
- `npm --prefix front run build`: build the frontend; `npm --prefix front start` serves it.
- PowerShell: `$env:PORT='4000'; npm --prefix server run dev`: start Express. Configure MongoDB and Redis access first.
- `npm --prefix server run build`: compile TypeScript; `npm --prefix server start` runs the compiled server.
- Create and activate a Python 3.12 environment, then run `python -m pip install -r worker/requirements.txt` and `python worker/main.py`.
- `docker compose up --build -d`: start the development services; check environment configuration and Redis availability first.

## Coding Style & Naming Conventions

Follow surrounding formatting: TypeScript generally uses tabs; Python uses two-space indentation. Avoid unrelated reformatting. Use PascalCase for components/classes and preserve existing function naming conventions. Keep Next.js filenames such as `page.tsx` and `route.ts`; use the frontend's `@/` alias. Server ESM imports use `.js` extensions.

## Testing Guidelines

No automated test framework or coverage threshold is configured. The server's `npm test` is a failing placeholder. Run lint/build checks, verify affected API responses and pages, and report results and limitations. Mock external services for regression checks. New tests should use `*.test.ts(x)` or `test_*.py` and document their runner.

## Commit & Pull Request Guidelines

History uses action-led subjects, sometimes prefixed with `feat:` or `comp:`. Keep commits focused. PRs should describe behavior changes, validation, related issues, and UI screenshots when applicable. Base branches on `origin/main` so GitHub can compare them.

## Security & Configuration

Keep credentials and database files out of Git. Copy `front/.env.example` to `front/.env.local` and configure server-only `API_BASE_URL`. Review Compose credentials and database ports before deployment.
