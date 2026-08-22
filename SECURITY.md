# SECURITY.md

This is a hackathon MVP with no real institutional data and no end users beyond judges/demo operators. Security here is **practical, not exhaustive** — the goal is not to ship vulnerabilities, not to build enterprise-grade hardening.

## In Scope

- **Environment variables** — all configuration that varies by environment (`DATABASE_URL`, `CORS_ORIGINS`, `API_BASE_URL`, `ENVIRONMENT`) lives in environment variables, never hardcoded. See `ENVIRONMENT_SETUP.md` and `.env.example`.
- **No secrets committed** — `.env` is git-ignored; only `.env.example` (with placeholder values, never real ones) is committed. Enforced by a pre-commit check if time allows (P2, `TASK_BREAKDOWN.md`).
- **Input validation** — every request body and query parameter is validated by Pydantic schemas at the API boundary (`schemas/*.py`); invalid input returns `422` before it reaches service logic.
- **CORS** — `CORS_ORIGINS` is an explicit allow-list (never `*` in production), covering only the known Vercel frontend URL and localhost for development.
- **API error sanitization** — unhandled exceptions return a generic `500` message without stack traces or internal details to the client; full detail is logged server-side only (`OBSERVABILITY.md`).
- **Database parameterization** — all queries go through SQLAlchemy's ORM/Core query builder, which parameterizes values by default; no raw string-interpolated SQL anywhere in the codebase.
- **Basic request validation** — path/query parameter types enforced by FastAPI's type-hint-driven validation.

## Explicitly Out of Scope (documented, not forgotten)

- Authentication / authorization / user accounts / RBAC — no login exists; every endpoint is open. Acceptable for a demo environment with no sensitive real data.
- Rate limiting / abuse protection.
- Encryption at rest beyond what the hosted PostgreSQL provider offers by default.
- Audit logging of who changed what (no "who," since there's no auth).
- Penetration testing / dependency vulnerability scanning as a formal process (a `pip-audit`/`npm audit` pass is a reasonable P2 task if time allows, not a blocker).

See `FUTURE_ROADMAP.md` for "Authentication/RBAC" as a listed future feature.

## Data Sensitivity

All data in the system is synthetic seed data (`SEED_DATA_PLAN.md`) — no real student, faculty, or institutional records. This materially lowers the bar for what's acceptable to leave out of scope for a 36-hour build.
