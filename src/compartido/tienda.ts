// La Tienda (T-182, D-295; `modulos/tienda/ux.md` › Pantallas): lo que la ventana recibe para verla y los textos que
// arma con eso. Lo de afuera llega ya validado por el proceso principal y se muestra siempre como texto.

/** Una app en la lista de la Tienda. */
export interface AppTienda {
  id: string
  nombre: string
  descripcion: string
  /** `icono.png` o `icono.svg` si tiene; sin él, su inicial. */
  icono: string | null
  /** `instalada`: su `.exe` está en esta PC; `mas-nueva`: es de una Iridium más nueva (se ve, sin Instalar). */
  estado: 'instalada' | 'mas-nueva' | null
}

export type LecturaTienda =
  | {
      tipo: 'ok'
      apps: AppTienda[]
      /** `recordado`: no se pudo bajar y es lo último visto (con el día en `vistoEl` y el `motivo`). */
      origen: 'internet' | 'recordado'
      vistoEl: string
      motivo?: string
    }
  | { tipo: 'error'; motivo: string }

/** La ficha abierta de una app. */
export type FichaTiendaVista =
  | {
      tipo: 'ok'
      id: string
      nombre: string
      descripcion: string
      icono: string | null
      /** La cuenta de GitHub que la publica. */
      publica: string
      /** `dueño/repo` de sus versiones, para «Ver dónde se publica». */
      versiones: string
      cambios: string
      /** Los archivos de sus capturas (`captura-1.png`…), en orden. */
      capturas: string[]
      instalada: boolean
      /** La última versión que ofrece; null si no se pudo leer (con `motivoVersion`). */
      version: { numero: string; fecha?: string; tamano?: number } | null
      motivoVersion?: string
    }
  | { tipo: 'error'; motivo: string }

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** «5 de diciembre» (con el año si no es el de `hoy`), de una fecha ISO o `AAAA-MM-DD`; vacío si no se entiende. */
export function diaEnPalabras(fecha: string, hoy: Date): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha)
  if (!m) return ''
  // Con hora, el día es el de la PC; sin hora, el escrito.
  const d = fecha.length > 10 && !Number.isNaN(Date.parse(fecha)) ? new Date(fecha) : null
  const anio = d ? d.getFullYear() : Number(m[1])
  const mes = d ? d.getMonth() : Number(m[2]) - 1
  const dia = d ? d.getDate() : Number(m[3])
  if (mes < 0 || mes > 11 || dia < 1 || dia > 31) return ''
  return `${dia} de ${MESES[mes]}${anio === hoy.getFullYear() ? '' : ` de ${anio}`}`
}

/** «84 MB», «950 KB». */
export function tamanoEnPalabras(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1).replace('.', ',')} GB`
  if (bytes >= 1024 * 1024) return `${Math.round(bytes / 1024 / 1024)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** La línea de la versión de la ficha: «Versión 1.3.0 · 2 de diciembre · 84 MB · la publica usuario». */
export function lineaDeVersion(f: Extract<FichaTiendaVista, { tipo: 'ok' }>, hoy: Date): string {
  const partes: string[] = []
  if (f.version) {
    partes.push(`Versión ${f.version.numero}`)
    const dia = f.version.fecha ? diaEnPalabras(f.version.fecha, hoy) : ''
    if (dia) partes.push(dia)
    if (f.version.tamano) partes.push(tamanoEnPalabras(f.version.tamano))
  }
  partes.push(`la publica ${f.publica}`)
  return partes.join(' · ')
}

/** La línea gris de abajo de la lista cuando es lo recordado: «Sin internet: lo que viste el 5 de diciembre». */
export function pieDeLaTienda(l: Extract<LecturaTienda, { tipo: 'ok' }>, hoy: Date): string | null {
  if (l.origen !== 'recordado') return null
  const dia = diaEnPalabras(l.vistoEl, hoy)
  const visto = dia ? `lo que viste el ${dia}` : 'lo último que viste'
  return l.motivo === 'sin internet'
    ? `Sin internet: ${visto}`
    : `No se pudo poner al día (${l.motivo ?? 'sin motivo'}): ${visto}`
}

/** La inicial de una app, para el ícono mientras no hay imagen. */
export const inicialDe = (nombre: string) => (nombre.trim()[0] ?? '?').toLocaleUpperCase('es')

/** En qué va Instalar una app (el evento `tienda:instalando`, `modulos/tienda/ux.md` › La ficha de una app). */
export type InstalandoTienda =
  | { id: string; estado: 'bajando'; porcentaje: number | null }
  | { id: string; estado: 'comprobando' | 'instalando' | 'instalada' | 'cancelada' }
  | { id: string; estado: 'error'; motivo: string }

/** La señal que reemplaza a Instalar mientras trabaja: «Bajando 42 %», «Comprobando…», «Instalando…». */
export function textoDeInstalando(e: InstalandoTienda): string | null {
  if (e.estado === 'bajando') return e.porcentaje === null ? 'Bajando…' : `Bajando ${e.porcentaje} %`
  if (e.estado === 'comprobando') return 'Comprobando…'
  if (e.estado === 'instalando') return 'Instalando…'
  return null
}

/** Si Instalar está trabajando (y no se puede volver a empezar). */
export const estaInstalando = (e: InstalandoTienda | undefined): boolean =>
  e?.estado === 'bajando' || e?.estado === 'comprobando' || e?.estado === 'instalando'
