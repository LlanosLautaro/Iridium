; Lo propio del instalador de Iridium (T-275), sumado a las plantillas de electron-builder con `nsis.include`.
;
; Al poner una versión nueva, el instalador saca primero la de antes. Si un archivo sigue en uso (un antivirus, un
; programa que lo mira), prueba cinco veces, la deja como estaba y muestra «Fallo al desinstalar archivos antiguos».
; Ese cartel de electron-builder no tiene respuesta automática: con /S, escondido, esperaba para siempre un Aceptar que
; nadie veía (2026-12-09, 2026-12-14 y 2026-12-16: quince minutos y la versión no entraba). Acá se contesta solo y el
; instalador termina con 2: la ventanita (`tools/ventana-actualizando.ps1`) ve que no entró y prueba una vez más.
; Instalando a mano, el cartel se ve igual que siempre.
; La Biblioteca trae estas macros para las demás apps (`recetas/actualizacion-en-esta-pc.md`): si cambian acá, se corrigen
; también ahí, con `biblioteca_guardar`.
!macro iridiumRevisarDesinstalado
  ${if} ${Errors}
    DetailPrint `Uninstall was not successful. Not able to launch uninstaller!`
  ${elseif} $R0 != 0
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(uninstallFailed): $R0" /SD IDOK
    DetailPrint `Uninstall was not successful. Uninstaller error code: $R0.`
    SetErrorLevel 2
    Quit
  ${endif}
!macroend

!macro customUnInstallCheck
  !insertmacro iridiumRevisarDesinstalado
!macroend

!macro customUnInstallCheckCurrentUser
  !insertmacro iridiumRevisarDesinstalado
!macroend
