// La identidad de Iridium ante Windows (T-163): un solo ícono en la barra de tareas.

/**
 * El «AppUserModelID»: Windows junta en un solo ícono de la barra de tareas las ventanas y los accesos directos que
 * dicen el mismo. El instalador lo pone en el acceso del escritorio y del menú Inicio (el `appId` de
 * `electron-builder.yml`); si el programa no dice el mismo, la ventana abre un ícono aparte del anclado.
 */
export const ID_DE_WINDOWS = 'com.lautaro.iridium'

/** Lo que importa de un acceso directo anclado a la barra de tareas. */
export interface AccesoAnclado {
  destino: string
  id?: string | undefined
}

/** Cómo dejar un acceso anclado de Iridium para que se junte con la ventana, o `null` si no es de Iridium o ya está. */
export function accesoArreglado(acceso: AccesoAnclado, exeInstalado: string): AccesoAnclado | null {
  const comparable = (ruta: string): string => ruta.replace(/\\/g, '/').toLowerCase()
  const destino = comparable(acceso.destino)
  const esLaInstalada = destino === comparable(exeInstalado)
  // El anclado de antes de D-198 apunta a la copia de `release/win-unpacked`, que abre la instalada y se cierra: otro
  // programa, otro ícono. Se pasa a la instalada, que es la que queda abierta.
  if (!esLaInstalada && !destino.endsWith('/win-unpacked/iridium.exe')) return null
  if (esLaInstalada && acceso.id === ID_DE_WINDOWS) return null
  return { destino: exeInstalado, id: ID_DE_WINDOWS }
}
