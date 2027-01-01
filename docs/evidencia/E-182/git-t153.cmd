@echo off
rem E-182: con lo ultimo de dev junto, las pruebas nuevas y las de Git; despues, T-153 tal como esta en dev con el codigo de dev. Deja src como estaba.
echo ==== CON LOS ARREGLOS ====
call npx electron-vite build > nul 2>&1 || exit /b 1
call npx playwright test --workers=1 --output=test-results/con e182-menos-trabajo t111-falla i5-git t432
echo ==== DEV, SIN TOCAR ====
git restore --source=dev -- src tests/e2e/i5-git.spec.ts || exit /b 1
call npx electron-vite build > nul 2>&1
call npx playwright test --workers=1 --repeat-each=3 --output=test-results/dev i5-git -g T-153
git restore --source=HEAD -- src tests/e2e/i5-git.spec.ts || exit /b 1
call npx electron-vite build > nul 2>&1 || exit /b 1
echo ==== RESTAURADO ====
