// Los accesos de Iridium anclados a la barra de tareas (T-163).
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { shell } from 'electron'
import { accesoArreglado, ID_DE_WINDOWS } from '../core/identidad'

/** La carpeta donde Windows guarda los accesos anclados a la barra de tareas del usuario. */
export function carpetaAnclados(appData: string): string {
  return join(appData, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar')
}

/**
 * Deja los accesos anclados de Iridium con su identidad y apuntando a la instalada, así la ventana se junta con el
 * ícono anclado en vez de abrir otro. Devuelve los que cambió; si algo falla, no cambia nada más.
 */
export async function arreglarAnclados(carpeta: string, exeInstalado: string): Promise<string[]> {
  const cambiados: string[] = []
  let nombres: string[]
  try {
    nombres = await readdir(carpeta)
  } catch {
    return cambiados
  }
  for (const nombre of nombres.filter((n) => n.toLowerCase().endsWith('.lnk'))) {
    const ruta = join(carpeta, nombre)
    try {
      const leido = shell.readShortcutLink(ruta)
      const arreglo = accesoArreglado({ destino: leido.target, id: leido.appUserModelId }, exeInstalado)
      if (!arreglo) continue
      const ok = shell.writeShortcutLink(ruta, 'update', {
        target: arreglo.destino,
        appUserModelId: ID_DE_WINDOWS,
        icon: arreglo.destino,
        iconIndex: 0,
      })
      if (ok) cambiados.push(nombre)
    } catch {
      // Un acceso que no se lee (roto, de otro programa) se deja como está.
    }
  }
  return cambiados
}
