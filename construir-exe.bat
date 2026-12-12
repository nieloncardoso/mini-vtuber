@echo off
REM Gera o Mini VTuber (.exe) com um clique. Precisa do Node.js LTS (https://nodejs.org).
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js LTS em https://nodejs.org e rode de novo. & pause & exit /b 1)
echo [1/2] Instalando dependencias (a primeira vez demora e baixa uns 250 MB)...
call npm install
if errorlevel 1 (echo. & echo Falhou no npm install. Veja a secao "Problemas comuns" do LEIA-ME.md. & pause & exit /b 1)
echo [2/2] Gerando o executavel...
call npm run dist
if errorlevel 1 (echo. & echo Falhou ao gerar. Abra este arquivo como administrador ou ative o Modo de Desenvolvedor do Windows. & pause & exit /b 1)
echo.
echo Pronto! Os arquivos estao na pasta dist.
start "" "%~dp0dist"
pause
