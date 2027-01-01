@echo off
rem E-182: las tres medidas de E-163 que toca la primera tanda. medir.cmd antes | despues, con la app ya armada.
rem Van una detras de otra a proposito: miden tiempos y a la vez se estorban.
for %%p in (conversacion bandeja disco) do node --experimental-strip-types docs/evidencia/E-163/medir.ts %%p docs\evidencia\E-182\datos\%1-%%p.json
