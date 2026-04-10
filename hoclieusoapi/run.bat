@echo off
cd /d %~dp0
call venv\Scripts\activate
echo.
echo ========================================
echo   HỌC LIỆU SỐ - Django Server
echo ========================================
echo.
echo Server đang chạy tại:
echo   - Admin:   http://localhost:8000/admin/
echo   - Swagger: http://localhost:8000/swagger/
echo   - ReDoc:   http://localhost:8000/redoc/
echo.
echo Nhấn Ctrl+C để dừng server
echo ========================================
echo.
python manage.py runserver 0.0.0.0:8000
pause
