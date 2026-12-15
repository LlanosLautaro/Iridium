// La Tienda (T-182, D-295): los casos de uso. El catálogo con lo que se sabe en esta PC de cada app (si está
// instalada), la ficha abierta con su última versión e Instalar (bajar, comprobar la huella, la marca de internet y
// correrlo, D-312). Publicar y sacar se suman con sus pantallas (`modulos/tienda/diseno-tecnico.md` › Procesos centrales).
import { existsSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import type { TarjetaProyecto } from '../../compartido/puente'
import type {
  AppAndroidTienda,
  AppTienda,
  FichaTiendaVista,
  InstalandoTienda,
  LecturaTienda,
} from '../../compartido/tienda'
import { idDeProyecto, PAQUETE_IRIDIUM } from '../core/celular'
import {
  type AppDelCatalogo,
  type AppDelIndice,
  direccionEnInstaladores,
  direccionInstalador,
  esMayor,
  type FichaTienda,
  instaladaDeLaFicha,
  paginaEnInstaladores,
  paqueteDe,
  partesDeLaInstalada,
  partesDeLasVersionesLocales,
  porcentajeBajado,
  type VersionPublicada,
} from '../core/tienda'
import type { LectorApks } from '../infra/apk-proyectos'
import type { MandadasTienda } from '../infra/mandadas-tienda'
import { type CatalogoVisto, type LectorTienda, motivoDe } from '../infra/tienda'

export type AppEnLaTienda = AppDelCatalogo & {
  /** Si su `.exe` está en `%LOCALAPPDATA%\Programs\<carpeta>\`. */
  instalada: boolean
  /** Si la armas en esta PC: tiene su carpeta de versiones de la receta (`%LOCALAPPDATA%\<carpeta>-versiones`). */
  enEstaPC: boolean
  /** Instalada con una versión más vieja que la publicada (solo las públicas de la versión 2): Actualizar. */
  versionNueva: boolean
}

/** La versión de cada `.exe` instalado (`versionesDeLosExe`; las pruebas pasan otra). */
export type VersionesDeLosExe = (exes: readonly string[]) => Promise<Map<string, string>>

/** El `.exe` instalado de una app, si está. */
const exeInstalado = (f: FichaTienda | AppDelIndice, localAppData: string) => {
  const instalada = instaladaDeLaFicha(f)
  return instalada ? join(localAppData, ...partesDeLaInstalada(instalada)) : null
}

/**
 * Si la versión publicada de escritorio es mayor que la instalada (D-338 › Ponerse al día): la de la ficha versión 2
 * (`ultima.escritorio`) contra la del `.exe`. Sin saber la instalada, no.
 */
function hayVersionNueva(f: FichaTienda | AppDelIndice, instalada: string | undefined): boolean {
  if (f.version !== 2 || !f.ultima.escritorio || !instalada) return false
  return esMayor(f.ultima.escritorio, instalada)
}

/** Si la app de escritorio de una ficha está instalada y si la armas en esta PC (sin escritorio, ninguna). */
function enEstaPCDe(f: FichaTienda | AppDelIndice, localAppData: string, existe: (ruta: string) => boolean) {
  const instalada = instaladaDeLaFicha(f)
  return {
    instalada: !!instalada && existe(join(localAppData, ...partesDeLaInstalada(instalada))),
    enEstaPC: !!instalada && existe(join(localAppData, ...partesDeLasVersionesLocales(instalada))),
  }
}

/** Los ids de Android de las apps públicas del catálogo (lo recordado si no hay internet; ninguno si no se pudo ver). */
export async function paquetesPublicos(lector: LectorTienda): Promise<Set<string>> {
  const c = await lector.catalogo().catch(() => null)
  return new Set(
    (c?.apps ?? []).flatMap((a) => {
      const p = a.tipo === 'app' ? paqueteDe(a.app) : null
      return p ? [p] : []
    }),
  )
}

export interface TiendaVista extends Omit<CatalogoVisto, 'apps'> {
  apps: AppEnLaTienda[]
}

/** El catálogo para la sección: cada app con si está instalada. `localAppData` es `%LOCALAPPDATA%`. */
export async function verTienda(
  lector: LectorTienda,
  localAppData: string,
  existe: (ruta: string) => boolean = existsSync,
  versionesDe: VersionesDeLosExe = async () => new Map(),
): Promise<TiendaVista> {
  const visto = await lector.catalogo()
  const apps = visto.apps.map((a) =>
    a.tipo === 'app'
      ? { ...a, ...enEstaPCDe(a.app, localAppData, existe), versionNueva: false }
      : { ...a, instalada: false, enEstaPC: false, versionNueva: false },
  )
  // La versión de las instaladas que son públicas con escritorio (no las que armas acá: esas se ponen al día solas).
  const aMirar = apps.flatMap((a) =>
    a.tipo === 'app' && a.instalada && !a.enEstaPC && a.app.version === 2 && a.app.ultima.escritorio
      ? [{ a, exe: exeInstalado(a.app, localAppData) ?? '' }]
      : [],
  )
  const versiones = aMirar.length ? await versionesDe(aMirar.map((x) => x.exe)).catch(() => new Map()) : null
  for (const { a, exe } of aMirar)
    if (a.tipo === 'app') a.versionNueva = hayVersionNueva(a.app, versiones?.get(exe))
  return { ...visto, apps }
}

/**
 * La ficha abierta: la ficha entera y su última versión. Sin la versión (la app no tiene versiones públicas, sin
 * internet), la ficha igual se ve, con el motivo; Instalar no está. Una app pública (versión 2) dice su último
 * instalador de escritorio, del `latest.yml` de su versión en el repo de instaladores; si es solo de Android, su último
 * APK, de su `android.json`.
 */
export async function verFicha(
  lector: LectorTienda,
  id: string,
): Promise<{ ficha: FichaTienda; version: VersionPublicada | null; motivo?: string }> {
  const ficha = await lector.ficha(id)
  try {
    if (ficha.version === 1) return { ficha, version: await lector.version(ficha.versiones) }
    if (ficha.escritorio)
      return { ficha, version: await lector.versionEnInstaladores(ficha.instaladores, ficha.id) }
    const a = await lector.android(ficha.instaladores, ficha.id)
    return { ficha, version: { version: a.version, archivo: a.archivo, sha512: '', tamano: a.bytes } }
  } catch (e) {
    return { ficha, version: null, motivo: e instanceof Error ? e.message : String(e) }
  }
}

/** La lista para la ventana (`compartido/tienda.ts`): la última publicada primero; las de una Iridium más nueva, al final. */
export async function leerTiendaVista(
  lector: LectorTienda,
  localAppData: string,
  versionesDe?: VersionesDeLosExe,
  existe: (ruta: string) => boolean = existsSync,
): Promise<LecturaTienda> {
  try {
    const t = await verTienda(lector, localAppData, existe, versionesDe)
    const apps: AppTienda[] = t.apps
      .map((a): AppTienda & { publicadaEl: string } =>
        a.tipo === 'app'
          ? {
              id: a.app.id,
              nombre: a.app.nombre,
              descripcion: a.app.descripcion,
              icono: a.app.icono ?? null,
              estado: a.enEstaPC
                ? 'en-esta-pc'
                : a.versionNueva
                  ? 'version-nueva'
                  : a.instalada
                    ? 'instalada'
                    : null,
              ...(paqueteDe(a.app) ? { android: true } : {}),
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
  versionesDe: VersionesDeLosExe = async () => new Map(),
): Promise<FichaTiendaVista> {
  try {
    const { ficha, version, motivo } = await verFicha(lector, id)
    const aca = enEstaPCDe(ficha, localAppData, existe)
    const exe = exeInstalado(ficha, localAppData)
    // La instalada, si es pública con escritorio y no la armas acá: con una versión más vieja, Actualizar.
    const instaladaVersion =
      aca.instalada && !aca.enEstaPC && ficha.version === 2 && exe
        ? (await versionesDe([exe]).catch(() => new Map<string, string>())).get(exe)
        : undefined
    const publicada = version?.version ?? (ficha.version === 2 ? ficha.ultima.escritorio : undefined)
    const actualizar =
      !!instaladaVersion &&
      !!publicada &&
      ficha.version === 2 &&
      !!ficha.escritorio &&
      esMayor(publicada, instaladaVersion)
    return {
      tipo: 'ok',
      id: ficha.id,
      nombre: ficha.nombre,
      descripcion: ficha.descripcion,
      icono: ficha.icono ?? null,
      publica: ficha.publica,
      versiones: ficha.version === 1 ? ficha.versiones : null,
      pagina:
        ficha.version === 1
          ? `https://github.com/${ficha.versiones}/releases`
          : paginaEnInstaladores(ficha.instaladores, ficha.id),
      ...(paqueteDe(ficha) ? { android: true, paquete: paqueteDe(ficha) ?? '' } : {}),
      ...(ficha.version === 2 && ficha.escritorio ? { escritorio: true } : {}),
      cambios: ficha.cambios,
      capturas: ficha.capturas,
      ...aca,
      ...(actualizar && instaladaVersion ? { actualizar: { instalada: instaladaVersion } } : {}),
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

/** Lo que necesita Instalar; las pruebas y la Tienda de muestra pasan otro `correr`, `marcar` y `existe`. */
export interface ParaInstalar {
  lector: LectorTienda
  /** `%LOCALAPPDATA%`: la app queda en `Programs\<carpeta>\<exe>`. */
  localAppData: string
  /** Dónde baja el instalador (`%TEMP%\iridium-tienda`); se borra al terminar. */
  temporal: string
  /** Le pone la marca de internet al instalador (D-312). */
  marcar: (ruta: string, url: string) => Promise<void>
  /** Corre el instalador y espera a que termine. */
  correr: (ruta: string) => Promise<void>
  existe?: (ruta: string) => boolean
  /** Si la app de ese `.exe` está abierta (`estaAbierta`); sin él, nunca. */
  abierta?: (exe: string) => Promise<boolean>
  /** La versión de los `.exe` instalados (`versionesDeLosExe`): Actualizar y la lista con «Versión nueva». */
  versionesDe?: VersionesDeLosExe
  /** En qué va (el evento `tienda:instalando`). */
  avisar: (e: InstalandoTienda) => void
  /** Cancelar mientras baja (o cerrar Iridium). */
  senal: AbortSignal
}

class HuellaDistinta extends Error {}
class NoQuedo extends Error {}
class Abierta extends Error {}

/** El texto del error de Instalar, como lo dice la ficha (`modulos/tienda/ux.md` › La ficha de una app › Error). */
function motivoDeInstalar(e: unknown, publica: string): string {
  if (e instanceof Abierta) return `Cierra ${e.message} para actualizarla`
  if (e instanceof HuellaDistinta) return `El instalador no es el que publicó ${publica}: no se instaló`
  if (e instanceof NoQuedo)
    return 'No se instaló: Windows o un antivirus la frenó. Si tienes Smart App Control prendido, Windows no deja instalar apps sin firma'
  const motivo = motivoDe(e)
  if (motivo === 'sin internet') return 'Sin internet: para instalarla hace falta conexión'
  return `No se instaló: ${motivo}`
}

/**
 * Instala una app de la Tienda, siempre por tu clic (D-295 › Instalar): lee su última versión de `latest.yml`, baja el
 * instalador calculando su huella y lo compara con la publicada (si no coincide, lo borra sin correrlo; si se publicó
 * una versión nueva justo en el medio, reintenta una vez), le pone la marca de internet (D-312), lo corre y mira si
 * quedó el `.exe` de la app. Cada paso va por `avisar`; termina siempre con `instalada`, `cancelada` o `error`, y
 * borra el instalador bajado.
 */
export async function instalar(p: ParaInstalar, id: string): Promise<InstalandoTienda> {
  const existe = p.existe ?? existsSync
  const carpeta = join(p.temporal, id)
  let publica = 'su autor'
  const fin = (e: InstalandoTienda) => {
    p.avisar(e)
    return e
  }
  try {
    p.avisar({ id, estado: 'bajando', porcentaje: null })
    const ficha = await p.lector.ficha(id)
    publica = ficha.publica
    // La versión 1 baja del repo de versiones de la app; la 2, del repo de instaladores (D-338). Una app solo de
    // Android no se instala en la PC.
    const instalada = instaladaDeLaFicha(ficha)
    if (!instalada) throw new Error('esta app no se instala en la PC')
    const exe = join(p.localAppData, ...partesDeLaInstalada(instalada))
    // Actualizar instala encima: con la app abierta, Windows tiene su `.exe` trabado (D-338 › Ponerse al día).
    if (existe(exe) && (await (p.abierta ?? (async () => false))(exe))) throw new Abierta(ficha.nombre)
    const ultimaVersion = () =>
      ficha.version === 1
        ? p.lector.version(ficha.versiones)
        : p.lector.versionEnInstaladores(ficha.instaladores, ficha.id)
    const direccion = (archivo: string) =>
      ficha.version === 1
        ? direccionInstalador(ficha.versiones, archivo)
        : direccionEnInstaladores(ficha.instaladores, ficha.id, archivo)
    for (let intento = 0; ; intento++) {
      const v = await ultimaVersion()
      await rm(carpeta, { recursive: true, force: true })
      await mkdir(carpeta, { recursive: true })
      const destino = join(carpeta, v.archivo)
      let ultimo: number | null = null
      p.avisar({ id, estado: 'bajando', porcentaje: porcentajeBajado(0, v.tamano) })
      const huella = await p.lector.bajarInstalador(
        direccion(v.archivo),
        v,
        destino,
        (bajado) => {
          const n = porcentajeBajado(bajado, v.tamano)
          if (n !== ultimo) {
            ultimo = n
            p.avisar({ id, estado: 'bajando', porcentaje: n })
          }
        },
        p.senal,
      )
      p.avisar({ id, estado: 'comprobando' })
      if (huella !== v.sha512) {
        await rm(destino, { force: true })
        if (intento === 0) continue
        throw new HuellaDistinta()
      }
      if (p.senal.aborted) return fin({ id, estado: 'cancelada' })
      await p.marcar(destino, direccion(v.archivo))
      p.avisar({ id, estado: 'instalando' })
      let fallo: unknown = null
      await p.correr(destino).catch((e: unknown) => {
        fallo = e
      })
      if (!existe(exe)) throw new NoQuedo(String(fallo ?? ''))
      // Al actualizar, el `.exe` ya estaba: tiene que haber quedado la versión nueva.
      if (ficha.version === 2 && p.versionesDe) {
        const ahora = (await p.versionesDe([exe]).catch(() => new Map<string, string>())).get(exe)
        if (ahora && esMayor(v.version, ahora)) throw new NoQuedo(String(fallo ?? ''))
      }
      return fin({ id, estado: 'instalada' })
    }
  } catch (e) {
    if (p.senal.aborted) return fin({ id, estado: 'cancelada' })
    return fin({ id, estado: 'error', motivo: motivoDeInstalar(e, publica) })
  } finally {
    await rm(carpeta, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined)
  }
}

/**
 * Las apps de Android de tus proyectos para la Tienda de la PC (T-252), por nombre: las de los proyectos sin archivar
 * que dejaron su APK en `.iridium/apk/`, menos la app de Iridium del celular (se pone al día por su lado). Son las mismas
 * que el celular ve en Apps; un APK roto o que falta no aparece.
 */
export async function appsAndroid(
  tarjetas: readonly TarjetaProyecto[],
  leer: LectorApks,
  /** Los ids de Android de las apps públicas: esas se ven en el catálogo, no acá (D-338). */
  publicas: ReadonlySet<string> = new Set(),
): Promise<AppAndroidTienda[]> {
  const leidas = await Promise.all(
    tarjetas.filter((t) => !t.archivado).map(async (t) => ({ t, apk: await leer(t.ruta).catch(() => null) })),
  )
  return leidas
    .flatMap(({ t, apk }) =>
      apk && apk.ficha.paquete !== PAQUETE_IRIDIUM && !publicas.has(apk.ficha.paquete)
        ? [
            {
              id: idDeProyecto(t.ruta),
              ruta: t.ruta,
              nombre: t.nombre,
              inicial: t.inicial,
              icono: t.icono,
              version: apk.ficha.version,
              bytes: apk.bytes,
            },
          ]
        : [],
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

/** Lo que usan Mandar al celular, Dejar de mandar y poner al día las mandadas (D-338 › Android). */
export interface ParaMandar {
  lector: LectorTienda
  mandadas: MandadasTienda
  /** El ícono de la app como `data:` (de las imágenes de la Tienda); null sin ícono o si no se pudo. */
  icono: (id: string, archivo: string) => Promise<string | null>
  senal?: AbortSignal
  ahora?: () => Date
}

export type ResultadoMandar = { tipo: 'ok'; version: string } | { tipo: 'error'; motivo: string }

/** El texto del error de Mandar al celular, como lo dice la ficha. */
function motivoDeMandar(e: unknown, publica: string): string {
  if (e instanceof HuellaDistinta) return `El APK no es el que publicó ${publica}: no se mandó`
  const motivo = motivoDe(e)
  if (motivo === 'sin internet') return 'Sin internet: para mandarla hace falta conexión'
  return `No se mandó: ${motivo}`
}

/**
 * Manda al celular una app de Android de la Tienda (D-338 › En la Iridium de otra PC › Android): lee su último APK de
 * `android.json` en el repo de instaladores, lo baja a los datos de Iridium calculando su SHA-256 y lo compara con el
 * publicado (si no coincide, lo borra; si se publicó otro justo en el medio, reintenta una vez). Comprobado, queda en
 * las mandadas, que el celular ve en Apps. Si ya estaba mandada con esa versión, no baja nada.
 */
export async function mandarAlCelular(p: ParaMandar, id: string): Promise<ResultadoMandar> {
  let publica = 'su autor'
  try {
    const ficha = await p.lector.ficha(id)
    publica = ficha.publica
    if (ficha.version !== 2 || !ficha.android) throw new Error('esta app no es para el celular')
    const instaladores = ficha.instaladores
    const icono = ficha.icono ? await p.icono(id, ficha.icono).catch(() => null) : null
    for (let intento = 0; ; intento++) {
      const a = await p.lector.android(instaladores, id)
      if (a.paquete !== ficha.android.paquete) throw new Error('el APK publicado es de otra app')
      const antes = await p.mandadas.una(id)
      if (antes && antes.mandada.sha256 === a.sha256) return { tipo: 'ok', version: antes.mandada.version }
      const destino = await p.mandadas.lugarParaBajar(id)
      const huella = await p.lector.bajarInstalador(
        direccionEnInstaladores(instaladores, id, a.archivo),
        { version: a.version, archivo: a.archivo, sha512: '', tamano: a.bytes },
        destino,
        () => undefined,
        p.senal ?? new AbortController().signal,
        'sha256',
      )
      if (huella !== a.sha256) {
        await rm(destino, { force: true })
        if (intento === 0) continue
        throw new HuellaDistinta()
      }
      await p.mandadas.guardar(
        {
          ...a,
          id,
          nombre: ficha.nombre,
          icono,
          bajadaEl: (p.ahora ?? (() => new Date()))().toISOString(),
        },
        destino,
      )
      return { tipo: 'ok', version: a.version }
    }
  } catch (e) {
    return { tipo: 'error', motivo: motivoDeMandar(e, publica) }
  }
}

/** Deja de mandarla: sale de Apps del celular y se borra el APK de la PC (lo instalado en el celular queda). */
export async function dejarDeMandar(p: Pick<ParaMandar, 'mandadas'>, id: string): Promise<void> {
  await p.mandadas.borrar(id)
}

/**
 * Pone al día las mandadas (D-338: es de una app que ya elegiste): por cada una que el catálogo ofrece con una versión
 * de Android mayor, baja la nueva. Una que salió del catálogo queda como está. Devuelve qué pasó con cada una que
 * cambió, para el registro.
 */
export async function ponerAlDiaMandadas(
  p: ParaMandar,
): Promise<{ id: string; resultado: ResultadoMandar }[]> {
  const mandadas = await p.mandadas.lista()
  if (mandadas.length === 0) return []
  const c = await p.lector.catalogo().catch(() => null)
  if (!c || c.origen === 'recordado') return []
  const hechas: { id: string; resultado: ResultadoMandar }[] = []
  for (const { mandada } of mandadas) {
    const a = c.apps.find((x) => x.tipo === 'app' && x.app.id === mandada.id)
    const publicada = a?.tipo === 'app' && a.app.version === 2 ? a.app.ultima.android : undefined
    if (!publicada || !esMayor(publicada, mandada.version)) continue
    hechas.push({ id: mandada.id, resultado: await mandarAlCelular(p, mandada.id) })
  }
  return hechas
}
