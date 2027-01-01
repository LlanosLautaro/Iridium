// El motivo de un pedido que falló, sin lo que Electron le agrega adelante (T-418). La página de un plugin no pasa por
// este puente y limpia lo suyo en `src/main/plugins/pagina.ts`.

/** «Error invoking remote method 'revision:eliminar': Error: R-1 ya no está» → «R-1 ya no está». */
export function sinTextoDeMaquina(e: unknown): string {
  const texto = e instanceof Error ? e.message : String(e)
  return texto.replace(/^Error invoking remote method '[^']+': (?:[A-Za-z]*Error: )*/, '')
}
