@echo off
cd /d "%~dp0"
if exist "offline\index.html" (
 start "" "%~dp0offline\index.html"
) else if exist "dist\index.html" (
 start "" "%~dp0dist\index.html"
) else (
 echo Run npm ci and npm run build first.
 pause
)
