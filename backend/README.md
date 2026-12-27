# SpeakSmart AI — Backend (FastAPI)

Phase 2 backend foundation (**Step 2A** + **Step 2B** MySQL database connection layer).
No application tables or auth endpoints are connected yet.

## Setup (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Generate a local `SECRET_KEY` and paste it into `backend/.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Configure MySQL 8.0 Connection (Step 2B)

1. Ensure **MySQL Server 8.0** is running locally on port `3306`.
2. Ensure the `speaksmart_ai` database and `speaksmart_app` user exist with access to `speaksmart_ai`.
3. In your local `backend/.env` (never commit this file), replace `YOUR_PASSWORD` in:

```env
DATABASE_URL=mysql+pymysql://speaksmart_app:YOUR_PASSWORD@localhost:3306/speaksmart_ai
```

4. Test database connectivity using SQLAlchemy (`SELECT 1`):

```powershell
python -c "from app.database import check_database_connection; print(check_database_connection())"
```

Expected output when MySQL is reachable:

```text
(True, 'Database connection successful.')
```

> **Security note:** Never commit `backend/.env` or print credentials. `check_database_connection()` intentionally returns generic error messages so passwords and connection strings are never exposed.

## Run the API

```powershell
uvicorn app.main:app --reload
```

- Health check: `http://127.0.0.1:8000/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- Alternative ReDoc: `http://127.0.0.1:8000/redoc`

## Run Tests

```powershell
pytest -v
```

Unit tests in `tests/test_database.py` use an isolated in-memory SQLite database and mocks, so they pass even when MySQL is stopped.
