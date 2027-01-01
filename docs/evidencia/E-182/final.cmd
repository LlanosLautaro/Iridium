@echo off
rem E-182: las pruebas nuevas sobre el codigo de antes (tienen que fallar); despues, con los arreglos, las medidas y las pruebas de lo tocado.
set D=docs\evidencia\E-182\datos
git diff --output=%D%\arreglos.patch 0c79f0f1~1 0c79f0f1 -- src
git apply -R %D%\arreglos.patch || exit /b 1
call npx electron-vite build > %D%\armar.txt 2>&1
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts > %D%\antes-prueba.txt 2>&1
git apply %D%\arreglos.patch || exit /b 1
del %D%\arreglos.patch
call npx electron-vite build > %D%\armar.txt 2>&1
del %D%\armar.txt
node --experimental-strip-types docs/evidencia/E-163/medir.ts conversacion %D%\despues-conversacion.json
call npx playwright test tests/e2e/e182-menos-trabajo.spec.ts > %D%\despues-prueba.txt 2>&1
call npx playwright test d060 d061 i2-conversar i3-pendientes i4-tres i5-git i8-frentes ma2-mapa or2- or3-trabajo or4-mapa r102 r11-otro t111 t172 t173 t222 t256 t322 t402 t412 t373 t391 tienda en1-enlaces de1-demo de4-guias q290 pa16 pa22 pa3-pegado r220 id1
call pnpm test
