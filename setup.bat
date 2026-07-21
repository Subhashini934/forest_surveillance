@echo off
echo Installing Backend Dependencies...
cd backend
pip install -r requirements.txt
cd ..

echo Installing Frontend Dependencies...
call npm install
call npm install react-router-dom

echo Setup Complete! You can now run run_system.bat
pause
