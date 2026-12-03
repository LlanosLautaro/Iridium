@echo off
rem iridium-numero: el siguiente Q-n, D-n o T-n del proyecto (D-254). Corre el .ps1 de al lado.
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0iridium-numero.ps1" %*
