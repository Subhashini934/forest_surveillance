@echo off
start cmd /k "run_backend.bat"
start cmd /k "npm run dev"
echo System Starting...
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
