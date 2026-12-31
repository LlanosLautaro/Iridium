@echo off
rem E-163: todas las mediciones, una detras de otra. Desde la raiz del repo, con la app de pnpm build ya armada.
set S=docs\evidencia\E-163\datos
if not exist %S% mkdir %S%
node --experimental-strip-types docs/evidencia/E-163/comprobar.ts %S%\cuadros.json
for %%p in (arranque bandeja secciones conversacion disco memoria) do node --experimental-strip-types docs/evidencia/E-163/medir.ts %%p %S%\%%p.json
