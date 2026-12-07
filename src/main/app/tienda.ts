// La Tienda (T-182, D-295): los casos de uso de ver. El catálogo con lo que se sabe en esta PC de cada app (si está
// instalada) y la ficha abierta con su última versión. Instalar, publicar y sacar se suman con sus pantallas
// (`modulos/tienda/diseno-tecnico.md` › Procesos centrales).
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  type AppDelCatalogo,
  type FichaTienda,
  partesDeLaInstalada,
  type VersionPublicada,
} from '../core/tienda'
import type { CatalogoVisto, LectorTienda } from '../infra/tienda'

export type AppEnLaTienda = AppDelCatalogo & {
  /** Si su `.exe` está en `%LOCALAPPDATA%\Programs\<carpeta>\`. */
  instalada: boolean
}

export interface TiendaVista extends Omit<CatalogoVisto, 'apps'> {
  apps: AppEnLaTienda[]
}

/** El catálogo para la sección: cada app con si está instalada. `localAppData` es `%LOCALAPPDATA%`. */
export async function verTienda(
  lector: LectorTienda,
  localAppData: string,
  existe: (ruta: string) => boolean = existsSync,
): Promise<TiendaVista> {
  const visto = await lector.catalogo()
  return {
    ...visto,
    apps: visto.apps.map((a) => ({
      ...a,
      instalada: a.tipo === 'app' && existe(join(localAppData, ...partesDeLaInstalada(a.app))),
    })),
  }
}

/**
 * La ficha abierta: la ficha entera y su última versión. Sin la versión (la app no tiene versiones públicas, sin
 * internet), la ficha igual se ve, con el motivo; Instalar no está.
 */
export async function verFicha(
  lector: LectorTienda,
  id: string,
): Promise<{ ficha: FichaTienda; version: VersionPublicada | null; motivo?: string }> {
  const ficha = await lector.ficha(id)
  try {
    return { ficha, version: await lector.version(ficha.versiones) }
  } catch (e) {
    return { ficha, version: null, motivo: e instanceof Error ? e.message : String(e) }
  }
}
