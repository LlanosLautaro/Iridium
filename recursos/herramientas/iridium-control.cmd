@echo off
rem iridium-control: lo que el control de Iridium devolveria al terminar el turno (T-183). Corre el .ps1 de al lado.
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0iridium-control.ps1" %*
