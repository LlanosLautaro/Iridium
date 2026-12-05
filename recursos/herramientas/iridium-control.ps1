# iridium-control: corre el control de Iridium sobre un proyecto, a mitad del turno (T-183), y muestra lo que le
# devolveria a la IA al terminarlo. Uso: iridium-control [carpeta]   (sin carpeta, la de la terminal).
#
# El control es codigo de Iridium: se lo pide a Iridium abierto por el tubo con nombre de IRIDIUM_CONTROL, que Iridium
# pone en el entorno de las sesiones que abre (src/main/infra/control-comando.ts). El pedido es la carpeta y un salto
# de linea; la respuesta, el codigo de salida en la primera linea y el texto debajo.
# Salida: 0 nada mal escrito, 1 hay avisos, 2 no corre (sin framework, sin carpeta), 3 Iridium no responde.
# Solo ASCII: Windows PowerShell lee un .ps1 sin BOM con la pagina de codigos de la PC.
param([string]$Carpeta = '')

$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding($false)
[Console]::OutputEncoding = $utf8

if (-not $Carpeta) { $Carpeta = (Get-Location).ProviderPath }
$Carpeta = [IO.Path]::GetFullPath($Carpeta)

$tubo = $env:IRIDIUM_CONTROL
if (-not $tubo) {
  [Console]::Error.WriteLine('iridium-control: corre solo desde una conversacion abierta por Iridium (falta IRIDIUM_CONTROL).')
  exit 3
}

$cliente = New-Object IO.Pipes.NamedPipeClientStream('.', $tubo, [IO.Pipes.PipeDirection]::InOut)
try {
  try { $cliente.Connect(5000) } catch {
    [Console]::Error.WriteLine('iridium-control: Iridium no responde (esta cerrado o se reinicio): proba de nuevo mas tarde.')
    exit 3
  }
  $pedido = $utf8.GetBytes("$Carpeta`n")
  $cliente.Write($pedido, 0, $pedido.Length)
  $cliente.Flush()
  $lector = New-Object IO.StreamReader($cliente, $utf8)
  $respuesta = $lector.ReadToEnd()
} catch {
  [Console]::Error.WriteLine("iridium-control: se corto el pedido: $($_.Exception.Message)")
  exit 3
} finally {
  $cliente.Dispose()
}

$fin = $respuesta.IndexOf("`n")
if ($fin -lt 1) {
  [Console]::Error.WriteLine('iridium-control: Iridium no dio respuesta.')
  exit 3
}
$codigo = 0
if (-not [int]::TryParse($respuesta.Substring(0, $fin).Trim(), [ref]$codigo)) { $codigo = 3 }
[Console]::Out.Write($respuesta.Substring($fin + 1))
exit $codigo
