# Auditoría de Iridium: lo repetido, lo que sobra y lo lento

**Fecha:** 2026-12-31 (E-163) · sobre el código de `6785455c` · **BORRADOR: faltan las mediciones y las tandas**

## Notas de trabajo (se borran al terminar)
- Medir: `docs/evidencia/E-163/todo.cmd` con `correr` (con: pruebas) deja los números en `docs/evidencia/E-163/datos/`.
- Los 25 que tapan la ventana: 23 cuadros + Ajustes + el visor. Tab queda adentro en 8 (Ajustes y Confirmar de PanelPlugin con lo suyo; acciones.tsx, CuadroBorrar, OrdenarEtiquetas, CuadroSacar, Publicar de la tienda y Visor con `useFocoEnVentana`); en 17 no. Clic afuera cierra en 4 (Ajustes, borrar entrada, borrar idea, visor). Esc: RetomarDemo y FinDemo no lo atienden.
- Rojo: «peligroso» en 3 (acciones, CuadroBorrar, Ideas) y «principal peligroso» en 12. FinDemo borra con «secundario». Palabras: No / Sí, borrar · Cancelar / Borrar · Cancelar / Eliminar.
- Confirmar en el mismo lugar (sin cuadro): AjusteMascota:323, Celular:172.
- Error crudo «Error invoking remote method»: 4 lo limpian (Guias:153, CartelDemo:26, CuadroBorrar:43, tienda/Publicar:36); 20 archivos no.
- Pegar imagen: Ideas y su nota buscan en el portapapeles de Windows (Q-189); el chat (Conversacion:2075, solo la primera y sin mirar `items`) y la Bandeja (Pendiente:451) no. Tres formas de pasar a base64.
- useAhora/useCorrida(s): Scripts:21 y PanelPlugin:33. cuentaAtras: BajarLaApp:12 y Celular:15. Codex iniciar sesión: Capacidades:243 e Ia:106. `plural` en 8 lugares. sin acentos en 18. git en 8 formas.
- Sin uso, comprobado: canales `enviarComentario`, `trabajoProyecto` (`empezarParalelo` lo usan las pruebas: se queda); clases `.proxima`, `.sin-icono`, `.con-linea`, `.enjambre-texto` (`xterm-viewport` es de xterm; `di-g-*`, `tipo-*`, `archivos-git-*` se arman por nombre); 15 declaraciones y 13 funciones que solo usan sus pruebas.
- Dependencias: ninguna de sobra (`@openai/codex` y `@capacitor/android` se usan por nombre).
- jscpd: 0,42 % de renglones calcados (42 pares en 682 archivos).
