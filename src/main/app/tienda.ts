// La Tienda (T-182, D-295): los casos de uso de ver. El catálogo con lo que se sabe en esta PC de cada app (si está
// instalada) y la ficha abierta con su última versión. Instalar, publicar y sacar se suman con sus pantallas
// (`modulos/tienda/diseno-tecnico.md` › Procesos centrales).
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { AppTienda, FichaTiendaVista, LecturaTienda } from '../../compartido/tienda'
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

/** La lista para la ventana (`compartido/tienda.ts`): la última publicada primero; las de una Iridium más nueva, al final. */
export async function leerTiendaVista(lector: LectorTienda, localAppData: string): Promise<LecturaTienda> {
  try {
    const t = await verTienda(lector, localAppData)
    const apps: AppTienda[] = t.apps
      .map((a): AppTienda & { publicadaEl: string } =>
        a.tipo === 'app'
          ? {
              id: a.app.id,
              nombre: a.app.nombre,
              descripcion: a.app.descripcion,
              icono: a.app.icono ?? null,
              estado: a.instalada ? 'instalada' : null,
              publicadaEl: a.app.publicadaEl,
            }
          : {
              id: a.id,
              nombre: a.nombre,
              descripcion: a.descripcion,
              icono: null,
              estado: 'mas-nueva',
              publicadaEl: '',
            },
      )
      .sort((a, b) => b.publicadaEl.localeCompare(a.publicadaEl))
      .map(({ publicadaEl: _, ...a }) => a)
    return {
      tipo: 'ok',
      apps,
      origen: t.origen,
      vistoEl: t.vistoEl,
      ...(t.motivo ? { motivo: t.motivo } : {}),
    }
  } catch (e) {
    return { tipo: 'error', motivo: e instanceof Error ? e.message : String(e) }
  }
}

/** La ficha abierta para la ventana: la ficha, si está instalada y su última versión (o por qué no se sabe). */
export async function leerFichaVista(
  lector: LectorTienda,
  id: string,
  localAppData: string,
  existe: (ruta: string) => boolean = existsSync,
): Promise<FichaTiendaVista> {
  try {
    const { ficha, version, motivo } = await verFicha(lector, id)
    return {
      tipo: 'ok',
      id: ficha.id,
      nombre: ficha.nombre,
      descripcion: ficha.descripcion,
      icono: ficha.icono ?? null,
      publica: ficha.publica,
      versiones: ficha.versiones,
      cambios: ficha.cambios,
      capturas: ficha.capturas,
      instalada: existe(join(localAppData, ...partesDeLaInstalada(ficha))),
      version: version
        ? {
            numero: version.version,
            ...(version.fecha ? { fecha: version.fecha } : {}),
            ...(version.tamano ? { tamano: version.tamano } : {}),
          }
        : null,
      ...(motivo ? { motivoVersion: motivo } : {}),
    }
  } catch (e) {
    return { tipo: 'error', motivo: e instanceof Error ? e.message : String(e) }
  }
}
