# Athena backend

The persistence layer uses SQLAlchemy 2.x and PostgreSQL in deployed environments.
For a dependency-free local demo configuration it defaults to `sqlite:///./athena_dev.db` when `DATABASE_URL` is not set.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.database.seed
pytest
```

Set `DATABASE_URL` to a PostgreSQL connection string for Render/production. The seed command is idempotent and uses only synthetic data; it does not delete existing rows.
