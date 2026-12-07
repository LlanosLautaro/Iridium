@echo off
rem iridium-repaso: el repaso de privacidad de la Tienda para el script de publicar de una app (T-182, D-304).
rem Corre el .ps1 de al lado.
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0iridium-repaso.ps1" %*
