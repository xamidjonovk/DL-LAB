@echo off
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" goto launch
where uv >nul 2>nul
if errorlevel 1 goto standard
uv venv --python 3.12 .venv || goto error
uv pip install --python .venv\Scripts\python.exe -r requirements.txt || goto error
goto launch
:standard
py -3.12 -m venv .venv || goto error
.venv\Scripts\python.exe -m pip install -r requirements.txt || goto error
:launch
.venv\Scripts\python.exe launch.py
if errorlevel 1 goto error
exit /b 0
:error
echo Python 3.12 yoki uv va kerakli paketlarni tekshiring.
pause
exit /b 1
