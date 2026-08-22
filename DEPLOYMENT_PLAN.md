# DEPLOYMENT_PLAN.md

Owner: Member 6 (DevOps), with Member 4/Member 5 support for backend/frontend-specific config.

## 1. Deployment Architecture

```mermaid
flowchart LR
    subgraph Vercel["Vercel"]
        FE[React build — static + edge]
    end
    subgraph Render["Render"]
        BE[FastAPI service — Docker/Python runtime]
    end
    subgraph DB["Hosted PostgreSQL"]
        PG[(PostgreSQL instance)]
    end

    User((Judge / User Browser)) -->|HTTPS| FE
    FE -->|HTTPS REST, CORS-allowed origin| BE
    BE -->|TLS connection string| PG
```

## 2. Environments

| Environment | Frontend | Backend | Database |
|---|---|---|---|
| **Local** | `npm run dev` (Vite dev server, `localhost:5173`) | `uvicorn app.main:app --reload` (`localhost:8000`) | Local PostgreSQL or a dev instance of the hosted DB |
| **Production (demo)** | Vercel deployment (auto-deploy from `main`) | Render web service (auto-deploy from `main`) | Hosted PostgreSQL (same provider family as Render, or any managed Postgres) |

There is no separate staging environment for this hackathon timeline — `main` is deployed directly once `develop` is merged in (see `GIT_WORKFLOW.md`).

## 3. Frontend Deployment (Vercel)

- Framework preset: Vite.
- Build command: `npm run build`. Output directory: `dist`.
- Environment variable: `VITE_API_BASE_URL` set to the Render backend URL.
- Vercel auto-generates a preview URL per PR — useful for Member 5 to share progress without merging.

## 4. Backend Deployment (Render)

- Web service, Python runtime (or Docker if a `Dockerfile` proves simpler — TODO: decide by Hour 6, owner Member 6).
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Environment variables: `DATABASE_URL`, `CORS_ORIGINS` (must include the Vercel frontend URL), `ENVIRONMENT=production`.
- Health check path configured to `GET /health` so Render's own monitoring reflects real service health.

## 5. Database Deployment

- Managed PostgreSQL instance provisioned early (Hour 2–6 window) so the connection string is available for both local and deployed backend testing well before Hour 30.
- `database/seed.py` run once against the production database before the demo (and re-run if the demo state needs resetting between rehearsals).

## 6. CORS Configuration

`CORS_ORIGINS` is a comma-separated env var read in `main.py`; must include both the Vercel production URL and `http://localhost:5173` for local frontend-against-deployed-backend testing during integration.

## 7. Production Build

Frontend: standard Vite production build (minified, tree-shaken). Backend: no special build step beyond dependency install (`pip install -r requirements.txt`); no bytecode compilation step needed for this scale.

## 8. Deployment Checklist

- [ ] `DATABASE_URL` set on Render, migrations/seed applied.
- [ ] `CORS_ORIGINS` on Render includes the live Vercel URL.
- [ ] `VITE_API_BASE_URL` on Vercel points at the live Render URL (not localhost).
- [ ] `GET /health` returns 200 from the public Render URL.
- [ ] `POST /schedule/generate` succeeds against the deployed DB (not just local).
- [ ] Full disruption demo flow succeeds against the deployed stack (§9 Smoke Testing / `TESTING_PLAN.md` #9).
- [ ] No secrets committed (`SECURITY.md`).

## 9. Smoke Testing

Run the checklist above and `DEMO_SCRIPT.md` end-to-end against the **deployed** URLs (not localhost) at least twice: once right after first deploy (Hour 33) and once immediately before presenting (Hour 35–36). Any failure at this stage is a P0 bug — see `RISK_REGISTER.md`.

## 10. Local Development

Full step-by-step in `ENVIRONMENT_SETUP.md`. This document only covers the deployed path.
