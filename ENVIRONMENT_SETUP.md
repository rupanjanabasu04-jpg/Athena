# ENVIRONMENT_SETUP.md

## Prerequisites

- Python 3.11+
- Node.js 18+ (LTS)
- PostgreSQL 14+ (local instance for offline dev, or use the hosted dev DB directly — TODO: team to decide by Hour 2 whether local Postgres is required or everyone develops against the shared hosted instance; leaning toward shared hosted instance to avoid setup friction, per `RISK_REGISTER.md` "team merge conflicts / setup drift" risk)
- Git

## Environment Variables

See `.env.example` (repo root — created alongside this document, never containing real secret values):

```
DATABASE_URL=postgresql://user:password@host:5432/dbname
API_BASE_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:5173
ENVIRONMENT=development
```

Frontend uses its own Vite-prefixed variable, set in `frontend/.env.local` (also git-ignored):

```
VITE_API_BASE_URL=http://localhost:8000
```

## Python Environment (Backend)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt  # TODO: requirements.txt to be created by Member 4 at Hour 2 (fastapi, uvicorn, pydantic, sqlalchemy, ortools, psycopg2-binary, pytest, httpx)
```

## Node Environment (Frontend)

```bash
cd frontend
npm install
```

## PostgreSQL

- Local: `createdb athena_dev` (exact command TODO — depends on team's chosen local Postgres install method; alternatively use the shared hosted dev DB per the note above).
- Apply schema: TODO — decide between SQLAlchemy `create_all()` for hackathon speed vs. a lightweight Alembic migration. Leaning `create_all()` given the timeline; documented here as TODO pending Member 6's Hour 2–6 decision.
- Seed: `python -m app.database.seed` (TODO: confirm exact module path once `database/seed.py` exists).

## Backend Startup

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```
Verify: `curl http://localhost:8000/health` → `{"status": "ok", ...}`. Swagger UI at `http://localhost:8000/docs`.

## Frontend Startup

```bash
cd frontend
npm run dev
```
Verify: open `http://localhost:5173`.

## Test Commands

```bash
# Backend
cd backend && pytest

# Frontend (TODO: confirm test runner — Vitest assumed given Vite, to be confirmed by Member 5 at Hour 2)
cd frontend && npm test
```

## TODOs Summary (unresolved as of documentation freeze)

- [ ] Confirm `requirements.txt` exact pinned versions (Member 4, Hour 2).
- [ ] Confirm local vs. shared-hosted DB approach for development (Member 6, Hour 2).
- [ ] Confirm migration approach (`create_all()` vs Alembic) (Member 6, Hour 2–6).
- [ ] Confirm frontend test runner (Vitest assumed) (Member 5, Hour 2).
- [ ] Confirm exact seed script invocation path (Member 6, Hour 6).

These are intentionally left as TODO rather than guessed — per documentation quality rule "never invent an implementation the team has not agreed on."
