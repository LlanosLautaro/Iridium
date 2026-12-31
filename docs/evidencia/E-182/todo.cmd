@echo off
rem E-182: con la app de antes ya armada: la prueba nueva (tiene que fallar) y las medidas; despues arma la de ahora y repite.
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts > docs\evidencia\E-182\datos\antes-prueba.txt 2>&1
call docs\evidencia\E-182\medir.cmd antes
call npx electron-vite build
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts > docs\evidencia\E-182\datos\despues-prueba.txt 2>&1
type docs\evidencia\E-182\datos\despues-prueba.txt
call docs\evidencia\E-182\medir.cmd despues
