# iridium-repaso: el repaso de privacidad de la Tienda para el script de publicar de una app (T-182, D-304): abre su
# instalador sin instalarlo y dice si lleva algo privado. Uso: iridium-repaso <instalador.exe> [--notas <texto>]
# Corre con el Node del proyecto el repaso que Iridium deja en repaso\ (con su 7-Zip), al lado de este archivo.
# Salida: 0 nada frena, 1 frena (no se publica), 2 no se pudo repasar (tampoco se publica).
# Solo ASCII: Windows PowerShell lee un .ps1 sin BOM con la pagina de codigos de la PC.
$script = Join-Path $PSScriptRoot 'repaso\iridium-repaso.mjs'
if (-not (Test-Path -LiteralPath $script)) {
  [Console]::Error.WriteLine('iridium-repaso: falta el repaso de Iridium: abri Iridium una vez para que lo deje.')
  exit 2
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  [Console]::Error.WriteLine('iridium-repaso: corre con Node y no esta en el PATH.')
  exit 2
}
& node $script @args
exit $LASTEXITCODE
