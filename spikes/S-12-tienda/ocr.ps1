# S-12 (frente Tienda): ¿Windows lee el texto de una captura sin salir a internet? Windows PowerShell 5.1 (no pwsh 7).
# Uso: powershell -NoProfile -File spikes/S-12-tienda/ocr.ps1 <imagen.png>
param([Parameter(Mandatory)][string]$Imagen)
$ErrorActionPreference = 'Stop'
$reloj = [Diagnostics.Stopwatch]::StartNew()
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Esperar($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (-not $motor) { Write-Output 'Sin motor de OCR para los idiomas de esta PC'; exit 1 }
$archivo = Esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $Imagen).Path)) ([Windows.Storage.StorageFile])
$flujo = Esperar ($archivo.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$deco = Esperar ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($flujo)) ([Windows.Graphics.Imaging.BitmapDecoder])
$mapa = Esperar ($deco.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$cargar = $reloj.ElapsedMilliseconds
$res = Esperar ($motor.RecognizeAsync($mapa)) ([Windows.Media.Ocr.OcrResult])
Write-Output ("idioma: {0} - {1}x{2} - cargar {3} ms - leer {4} ms - {5} lineas" -f $motor.RecognizerLanguage.LanguageTag, $mapa.PixelWidth, $mapa.PixelHeight, $cargar, ($reloj.ElapsedMilliseconds - $cargar), @($res.Lines).Count)
$res.Lines | Select-Object -First 12 | ForEach-Object { $_.Text }
