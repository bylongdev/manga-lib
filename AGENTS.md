# Repository Guidelines

## Project Structure & Module Organization

- `front/`: Next.js frontend. Pages/API handlers live in `app/`, components in `components/`, UI primitives in `components/ui/`, helpers in `lib/`, and assets in `public/`.
- `server/`: Express API in TypeScript. `src/routes/` defines endpoints under `/api`, `src/database/` manages MongoDB connections, and `config/env.ts` loads configuration.
- `worker/`: Python ingestion. `main.py` polls MangaDex; `src/fetcher.py`, `src/db.py`, and `src/process/` handle fetching, persistence, and processing.
- `docker-compose.yml`: MongoDB and worker services. Local database files in `mongo/data/` are ignored. No automated test directories currently exist.

## Build, Test, and Development Commands

Run from the repository root:

- `npm --prefix front ci` and `npm --prefix server ci`: install Node dependencies from lockfiles.
- `npm --prefix front run dev`: start the frontend at `http://localhost:3000`.
- `npm --prefix front run build`: build the frontend; `npm --prefix front start` serves that build.
- `npm --prefix front run lint`: run ESLint with Next.js and TypeScript rules.
- PowerShell: `$env:PORT='4000'; npm --prefix server run dev`. Set `API_BASE_URL` in `front/.env.local` using `front/.env.example`.
- `python -m venv worker/.venv`: create a Python environment. Activate it, then run `python -m pip install -r worker/requirements.txt` and `python worker/main.py` with `MONGO_URI` configured.
- `docker network create app_net`: create the external network once; `docker compose up --build -d` starts MongoDB and the worker.

## Coding Style & Naming Conventions

Match surrounding formatting: TypeScript commonly uses tabs, configuration files use two spaces, and Python uses two-space indentation. Avoid unrelated reformatting. Use PascalCase for components/classes, camelCase for TypeScript functions, and snake_case for Python functions. Preserve filenames and Next.js conventions: `page.tsx` and `route.ts`. Use the frontend's `@/` import alias.

## Testing Guidelines

No test framework or coverage threshold is configured; `server`'s `npm test` is a failing placeholder. Run frontend lint/build checks and manually verify affected pages, API responses, and worker writes. Document results in PRs. When adding tests, use `*.test.ts(x)` or `test_*.py` and document the runner command.

## Commit & Pull Request Guidelines

History uses English subjects such as “Add carousel for top 10 manga.” Use concise, action-led subjects; Conventional Commits are not required. Keep changes focused. PRs should describe behavior changes, validation, related issues, and screenshots for UI changes.

## Security & Configuration

Keep credentials in environment variables and commit only sanitized `.env.example` templates. The worker reads process environment variables directly. Compose credentials and the exposed MongoDB port are for local development. Never commit database data, virtual environments, or generated builds.
