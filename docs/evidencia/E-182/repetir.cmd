@echo off
rem E-182: con lo ultimo de dev junto, las cinco que fallaron en final.cmd, las nuevas y pnpm test. De a tres a la vez; lo que falle, solo.
call npx electron-vite build > nul 2>&1 || exit /b 1
set R=0
call npx playwright test --workers=3 e182-menos-trabajo t111-falla i5-git t391-espera-programa t430- pa10-enjambre
if errorlevel 1 (
  echo ==== LO QUE FALLO, SOLO ====
  call npx playwright test --workers=1 --last-failed || set R=1
)
call npx vitest run --reporter=dot || set R=1
exit /b %R%
