@echo off
call npx electron-vite build > docs\evidencia\E-182\datos\armar.txt 2>&1
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts -g T-417
node --experimental-strip-types docs/evidencia/E-182/desglose.ts conversacion docs\evidencia\E-182\datos\desglose.json
