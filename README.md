# SmartStock - VS Code Starter Project

A runnable college-project starter for a stock analysis website.

## Requirements
- Node.js (LTS) and npm
- Python 3.10+
- VS Code

## Run backend (Terminal 1)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# If activation is blocked, use:
# .venv\Scripts\python.exe -m pip install -r requirements.txt
# .venv\Scripts\python.exe app.py
pip install -r requirements.txt
python app.py
```
Backend: http://127.0.0.1:5000

## Run frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open the URL shown by Vite (usually http://localhost:5173).

## Important
This starter uses clearly-labelled demonstration stock data. It does NOT claim to show live NSE/BSE prices.
Connect a licensed market-data provider in `backend/app.py` before displaying live prices publicly.
Authentication is a classroom starter, not production-grade security. Add email verification, rate limiting,
CSRF protection, secure deployment settings and a proper password-reset email flow before real use.
