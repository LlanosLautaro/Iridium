# El texto de las capturas de la Tienda (T-182, D-295): lo lee el OCR de Windows (Windows.Media.Ocr), en la PC y sin
# instalar nada, para que el repaso de privacidad avise si una captura muestra una ruta o el nombre de otro proyecto.
# Corre con Windows PowerShell 5.1 (con PowerShell 7 no carga). Lo llama `src/main/infra/ocr.ts`.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File ocr.ps1 <imagen> [<imagen> ...]
# Sale un JSON: { "idioma": "es-AR", "capturas": [ { "imagen": "...", "texto": "..." } o { "imagen": "...", "error": "..." } ] }
param([Parameter(Mandatory, ValueFromRemainingArguments)][string[]]$Imagenes)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Esperar($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (-not $motor) { [Console]::Error.WriteLine('Sin motor de OCR para los idiomas de esta PC'); exit 3 }
$capturas = @()
foreach ($imagen in $Imagenes) {
    try {
        $archivo = Esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path -LiteralPath $imagen).Path)) ([Windows.Storage.StorageFile])
        $flujo = Esperar ($archivo.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
        try {
            $deco = Esperar ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($flujo)) ([Windows.Graphics.Imaging.BitmapDecoder])
            $mapa = Esperar ($deco.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
            $res = Esperar ($motor.RecognizeAsync($mapa)) ([Windows.Media.Ocr.OcrResult])
            $capturas += [pscustomobject]@{ imagen = $imagen; texto = (@($res.Lines | ForEach-Object { $_.Text }) -join "`n") }
        } finally { $flujo.Dispose() }
    } catch {
        $capturas += [pscustomobject]@{ imagen = $imagen; error = $_.Exception.Message }
    }
}
ConvertTo-Json -Compress -Depth 3 -InputObject ([pscustomobject]@{ idioma = $motor.RecognizerLanguage.LanguageTag; capturas = @($capturas) })
