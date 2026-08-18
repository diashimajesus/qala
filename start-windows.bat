@echo off
chcp 65001 >nul
title QALA Demo
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js не найден. Установите Node.js LTS с nodejs.org
  pause
  exit /b 1
)
if not exist node_modules (
  echo Устанавливаю зависимости...
  call npm install
  if errorlevel 1 (
    echo Не удалось установить зависимости.
    pause
    exit /b 1
  )
)
start "" http://localhost:3000
call npm run dev
