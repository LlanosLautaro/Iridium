@echo off
rem E-182: la prueba T-153 de i5-git. Con los arreglos y la espera; despues, la de dev con el codigo de dev. Deja src como estaba.
echo ==== CON LOS ARREGLOS Y LA ESPERA ====
call npx playwright test --workers=1 --repeat-each=2 --output=test-results/con i5-git -g T-153
echo ==== DEV, SIN TOCAR ====
git restore --source=dev -- src tests/e2e/i5-git.spec.ts || exit /b 1
call npx electron-vite build > nul 2>&1
call npx playwright test --workers=1 --repeat-each=2 --output=test-results/dev i5-git -g T-153
git restore --source=HEAD -- src tests/e2e/i5-git.spec.ts || exit /b 1
call npx electron-vite build > nul 2>&1 || exit /b 1
echo ==== RESTAURADO ====
