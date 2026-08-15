@echo off
echo ====================================================
echo Starting SportsGear Full-Stack Application...
echo ====================================================
start "Django Backend Server (Port 8000)" cmd /k "cd backend && python manage.py runserver 127.0.0.1:8000"
start "React Frontend Server (Port 5173)" cmd /k "cd frontend && npm run dev"
echo.
echo Both servers are starting up in separate terminal windows:
echo - Frontend: http://localhost:5173/
echo - Backend API: http://localhost:8000/api/
echo - Django Admin: http://localhost:8000/admin/
echo.
pause
