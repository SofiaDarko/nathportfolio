@echo off
REM Script para preparar o portfolio para hospedagem (Windows)

echo.
echo 🚀 Nath Portfolio - Deployment Helper
echo ======================================
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js nao esta instalado!
    echo    Download: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js: %NODE_VERSION%

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm: %NPM_VERSION%
echo.

REM Install dependencies
echo 📦 Instalando dependencias...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro ao instalar dependencias
    pause
    exit /b 1
)

echo ✅ Dependencias instaladas!
echo.

REM Build
echo 🔨 Gerando build de producao...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro ao fazer build
    pause
    exit /b 1
)

echo ✅ Build completo!
echo.

REM Summary
echo ======================================
echo 🎉 Seu site esta pronto para deploy!
echo.
echo 📁 Pasta a enviar: .\dist\
echo.
echo ✨ Proximos passos:
echo    1. Acesse https://netlify.com ou https://vercel.com
echo    2. Arraste a pasta 'dist' para fazer upload
echo    3. Seu site estara NO AR em minutos!
echo.
echo 📖 Leia DEPLOYMENT.md para mais detalhes
echo.
pause
