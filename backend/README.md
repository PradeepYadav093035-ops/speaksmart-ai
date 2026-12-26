# SpeakSmart AI — Backend (FastAPI)

Phase 2, **Step 2A** backend foundation. No database is connected yet; PostgreSQL integration is planned for **Step 2B**.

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
