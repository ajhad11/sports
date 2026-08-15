@echo off
echo ====================================================
echo Starting Django Backend Server on http://127.0.0.1:8000
echo ====================================================
cd backend
python manage.py runserver 127.0.0.1:8000
pause
