@echo off
rem (c) 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.
rem Opens Jingle Jam in Chrome with sound allowed from the first second, so the music starts by itself.
set URL=https://hubarahman2001-lab.github.io/Xmas-games/
set CH=
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set CH=%ProgramFiles%\Google\Chrome\Application\chrome.exe
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set CH=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set CH=%LocalAppData%\Google\Chrome\Application\chrome.exe
if "%CH%"=="" (echo Chrome was not found. & pause & exit /b)
start "" "%CH%" --autoplay-policy=no-user-gesture-required --user-data-dir="%TEMP%\JingleJamChrome" --no-first-run --start-maximized "%URL%"
