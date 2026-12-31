@echo off
rem E-182: las cinco que fallaron en final.cmd, solas; si alguna vuelve a fallar, tambien sobre el codigo de antes.
set D=docs\evidencia\E-182\datos
set P=tests/e2e/t111-falla.spec.ts tests/e2e/i5-git.spec.ts:425 tests/e2e/t391-espera-programa.spec.ts:505 tests/e2e/t391-espera-programa.spec.ts:524
call npx vitest run tests/pa20-donde-sigue.test.ts
call npx electron-vite build > nul 2>&1
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts
call npx playwright test %P% && exit /b 0
echo ==== EL CODIGO DE ANTES ====
git diff --output=%D%\arreglos.patch dev HEAD -- src
git apply -R %D%\arreglos.patch || exit /b 1
call npx electron-vite build > nul 2>&1
call npx playwright test %P%
git apply %D%\arreglos.patch || exit /b 1
del %D%\arreglos.patch
call npx electron-vite build > nul 2>&1
