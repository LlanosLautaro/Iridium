# iridium-numero: el siguiente Q-n, D-n o T-n de un proyecto (frente En paralelo, D-254 punto 4).
# Uso: iridium-numero Q|D|T [carpeta]   (sin carpeta, la de la terminal). Escribe el numero (D-255) y lo anota.
#
# El proyecto y sus copias en paralelo (git worktree) comparten la cuenta: se identifican por su repositorio comun.
# El siguiente es el mayor entre lo ya dado (numeros/<id>.json, en los datos de Iridium) y lo escrito en el proyecto y
# en cada copia, mas uno. Un candado (numeros/<id>.lock, un archivo) hace que dos pedidos a la vez no saquen el mismo.
# Iridium hace lo mismo desde su codigo (src/main/infra/numeros.ts): el formato de los dos archivos es el mismo.
# Solo ASCII: Windows PowerShell lee un .ps1 sin BOM con la pagina de codigos de la PC.
param([string]$Tipo = '', [string]$Carpeta = '')

$ErrorActionPreference = 'Continue'
$Tipo = $Tipo.Trim().ToUpperInvariant()
if ($Tipo -notin @('Q', 'D', 'T')) {
  [Console]::Error.WriteLine('Uso: iridium-numero Q|D|T  (Q pregunta, D decision, T trabajo)')
  exit 2
}
if (-not $Carpeta) { $Carpeta = (Get-Location).ProviderPath }
$Carpeta = [IO.Path]::GetFullPath($Carpeta)
if (-not (Test-Path -LiteralPath $Carpeta -PathType Container)) {
  [Console]::Error.WriteLine("iridium-numero: no existe la carpeta $Carpeta")
  exit 2
}

function Normalizar([string]$r) {
  return ([IO.Path]::GetFullPath($r.Replace('/', '\'))).TrimEnd('\').ToLowerInvariant()
}

# El repositorio comun (el mismo para el proyecto y sus copias) y las carpetas donde se mira lo escrito.
$comun = $null
$raices = @()
$salida = & git -C $Carpeta rev-parse --path-format=absolute --git-common-dir 2>$null
if ($LASTEXITCODE -eq 0 -and $salida) {
  $comun = "$salida".Trim()
  $lista = & git -C $Carpeta worktree list --porcelain 2>$null
  if ($LASTEXITCODE -eq 0) {
    foreach ($l in $lista) {
      if ("$l".StartsWith('worktree ')) { $raices += "$l".Substring(9).Trim().Replace('/', '\') }
    }
  }
}
if ($raices.Count -eq 0) { $raices = @($Carpeta) }
$clave = if ($comun) { Normalizar $comun } else { Normalizar $Carpeta }
$sha = [Security.Cryptography.SHA1]::Create()
$bytes = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($clave))
$id = (-join ($bytes | ForEach-Object { $_.ToString('x2') })).Substring(0, 16)

$datos = Split-Path -Parent $PSScriptRoot
$numeros = Join-Path $datos 'numeros'
[void][IO.Directory]::CreateDirectory($numeros)
$candado = Join-Path $numeros "$id.lock"
$archivo = Join-Path $numeros "$id.json"

# El candado: un archivo creado con CreateNew, que Windows crea de un solo golpe o falla si ya esta (New-Item de una
# carpeta mira y despues crea: dos a la vez pasaban los dos). Si esta, se espera hasta 5 s; uno de mas de 10 s quedo
# abandonado.
$limite = [DateTime]::UtcNow.AddSeconds(5)
while ($true) {
  try {
    $h = [IO.File]::Open($candado, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    $h.Close()
    break
  } catch {
    # Si el candado se suelta justo ahora, Windows da la fecha 1601 (no existe): eso no es uno abandonado, y borrarlo
    # borraria el que otro acaba de tomar.
    try {
      $cuando = [IO.File]::GetLastWriteTimeUtc($candado)
      $edad = [DateTime]::UtcNow - $cuando
      if ($cuando.Year -ge 2000 -and $edad.TotalSeconds -gt 10) { [IO.File]::Delete($candado); continue }
    } catch { }
    if ([DateTime]::UtcNow -gt $limite) {
      [Console]::Error.WriteLine('iridium-numero: otro pedido tiene el candado hace rato; proba de nuevo')
      exit 1
    }
    Start-Sleep -Milliseconds 40
  }
}

try {
  $dados = @{ Q = 0; D = 0; T = 0 }
  if (Test-Path -LiteralPath $archivo) {
    try {
      $leido = [IO.File]::ReadAllText($archivo) | ConvertFrom-Json
      foreach ($t in @('Q', 'D', 'T')) {
        $v = $leido.$t
        if ($v -is [int] -or $v -is [long] -or $v -is [double]) { $dados[$t] = [int]$v }
      }
    } catch { }
  }

  # Lo escrito: los estado.md, decisiones.md, trabajo.md y (para Q) los nombres de respuestas/.
  $mayor = 0
  $patron = [regex]('\b' + $Tipo + '-0*(\d{1,5})\b')
  foreach ($raiz in $raices) {
    $docs = Join-Path $raiz 'docs'
    $archivos = @('estado.md', 'decisiones.md', 'trabajo.md') | ForEach-Object { Join-Path $docs $_ }
    $modulos = Join-Path $docs 'modulos'
    if (Test-Path -LiteralPath $modulos) {
      Get-ChildItem -LiteralPath $modulos -Directory -ErrorAction SilentlyContinue | ForEach-Object {
        $archivos += (Join-Path $_.FullName 'estado.md')
      }
    }
    foreach ($a in $archivos) {
      if (-not (Test-Path -LiteralPath $a -PathType Leaf)) { continue }
      try { $texto = [IO.File]::ReadAllText($a) } catch { continue }
      foreach ($m in $patron.Matches($texto)) {
        $n = [int]$m.Groups[1].Value
        if ($n -gt $mayor) { $mayor = $n }
      }
    }
    if ($Tipo -eq 'Q') {
      $respuestas = Join-Path $docs 'respuestas'
      if (Test-Path -LiteralPath $respuestas) {
        Get-ChildItem -LiteralPath $respuestas -ErrorAction SilentlyContinue | ForEach-Object {
          $m = [regex]::Match($_.Name, '^Q-0*(\d{1,5})(\.md)?$', 'IgnoreCase')
          if ($m.Success -and [int]$m.Groups[1].Value -gt $mayor) { $mayor = [int]$m.Groups[1].Value }
        }
      }
    }
  }

  $siguiente = [Math]::Max($dados[$Tipo], $mayor) + 1
  $dados[$Tipo] = $siguiente
  $json = '{"Q":' + $dados['Q'] + ',"D":' + $dados['D'] + ',"T":' + $dados['T'] + '}'
  # Se anota antes de decirlo: un numero que no quedo anotado no se entrega. Move-Item -Force no siempre pisa y
  # File.Replace no acepta sin copia de respaldo: se copia encima (con el candado tomado nadie lee a medias).
  $temporal = "$archivo.$PID.tmp"
  try {
    [IO.File]::WriteAllText($temporal, $json)
    [IO.File]::Copy($temporal, $archivo, $true)
    [IO.File]::Delete($temporal)
  } catch {
    try { [IO.File]::Delete($temporal) } catch { }
    [Console]::Error.WriteLine("iridium-numero: no se pudo anotar el numero: $($_.Exception.Message)")
    exit 1
  }
  Write-Output "$Tipo-$siguiente"
} finally {
  try { [IO.File]::Delete($candado) } catch { }
}
exit 0
