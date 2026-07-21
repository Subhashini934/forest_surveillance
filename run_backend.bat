@echo off
cd backend
python -u -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
