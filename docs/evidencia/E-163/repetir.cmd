@echo off
rem E-163: solo las partes que se pasan: repetir.cmd bandeja memoria
set S=docs\evidencia\E-163\datos
node --experimental-strip-types docs/evidencia/E-163/comprobar.ts %S%\cuadros.json
for %%p in (%*) do node --experimental-strip-types docs/evidencia/E-163/medir.ts %%p %S%\%%p.json
