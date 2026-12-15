// La papelera de Diseño (T-260; `modulos/diseno/diseno-tecnico.md` › La papelera): lo que Diseño saca de
// `docs/diseno/` (la maqueta de antes al quedarse con una versión, las versiones que no se eligieron, una dirección
// elegida o descartada) queda un mes en la papelera de la sección, de donde se recupera; después se borra solo. Puro:
// qué es cada archivo, cuándo vence y adónde vuelve.
import { carpetaVersiones, letraDe, proximaLetra, versionesDe } from './versiones'

/** Cuántos días queda algo en la papelera antes de borrarse. */
export const DIAS_PAPELERA = 30
const DIA_MS = 24 * 60 * 60 * 1000

export type TipoEnPapelera = 'maqueta' | 'version' | 'direccion'

/** Qué es un archivo de `docs/diseno/` para la papelera, o null si no es algo que Diseño saque. */
export function queEs(archivo: string): TipoEnPapelera | null {
  if (/^pantallas\/[^/]+\.html?$/i.test(archivo)) return 'maqueta'
  if (/^versiones\/[^/]+\/[^/]+\.html?$/i.test(archivo)) return 'version'
  if (/^direcciones\/[^/]+\.css$/i.test(archivo)) return 'direccion'
  return null
}

/** Cuándo se borra solo algo que entró a la papelera en `fecha` (ms). */
export function venceEl(fecha: number): number {
  return fecha + DIAS_PAPELERA * DIA_MS
}

/** Si ya pasó su mes. */
export function vencido(fecha: number, ahora: number): boolean {
  return ahora >= venceEl(fecha)
}

/** Los días que le quedan, redondeados hacia arriba (el último día dice 1). */
export function diasQueQuedan(fecha: number, ahora: number): number {
  return Math.max(0, Math.ceil((venceEl(fecha) - ahora) / DIA_MS))
}

/** La maqueta del índice de una versión: `versiones/lista/b.html` → `pantallas/lista.html` (o `.htm`), si existe. */
export function maquetaDeVersion(version: string, existentes: ReadonlySet<string>): string | null {
  const m = /^versiones\/([^/]+)\/[^/]+\.html?$/i.exec(version)
  if (!m?.[1]) return null
  for (const ext of ['html', 'htm']) {
    const p = `pantallas/${m[1]}.${ext}`
    if (existentes.has(p)) return p
  }
  return null
}

/** Adónde vuelve algo de la papelera, o por qué no puede volver. */
export type Vuelta =
  | {
      ok: true
      destino: string
      /** Una maqueta de antes cuyo lugar ya está ocupado vuelve como una versión de la de hoy. */
      comoVersion: boolean
    }
  | { ok: false; motivo: string }

/** La primera versión libre de una maqueta, o null si ya tiene las 26. */
function versionLibre(maqueta: string, existentes: ReadonlySet<string>): string | null {
  const carpeta = carpetaVersiones(maqueta)
  const letra = proximaLetra(versionesDe(maqueta, existentes))
  return carpeta && letra ? `${carpeta}${letra}.html` : null
}

/**
 * Adónde vuelve un archivo de la papelera. A su lugar si está libre; si no: una dirección, con otro nombre
 * (`azul-2.css`); una versión, con la primera letra libre; una maqueta de antes, como versión de la de hoy (así se mira
 * lado a lado y se elige con Quedarme con esta). Una versión cuya maqueta ya no está no tiene adónde volver.
 */
export function dondeVuelve(tipo: TipoEnPapelera, archivo: string, existentes: ReadonlySet<string>): Vuelta {
  const libre = !existentes.has(archivo)
  if (tipo === 'direccion') {
    if (libre) return { ok: true, destino: archivo, comoVersion: false }
    const base = archivo.replace(/\.css$/i, '')
    for (let n = 2; n < 100; n++) {
      const otro = `${base}-${n}.css`
      if (!existentes.has(otro)) return { ok: true, destino: otro, comoVersion: false }
    }
    return { ok: false, motivo: 'Ya hay demasiadas direcciones con ese nombre' }
  }
  if (tipo === 'version') {
    const maqueta = maquetaDeVersion(archivo, existentes)
    if (!maqueta) return { ok: false, motivo: 'Su maqueta ya no está' }
    if (libre) return { ok: true, destino: archivo, comoVersion: false }
    const otra = versionLibre(maqueta, existentes)
    return otra
      ? { ok: true, destino: otra, comoVersion: false }
      : { ok: false, motivo: 'Esa maqueta ya tiene 26 versiones: quédate con una antes de recuperar otra' }
  }
  if (libre) return { ok: true, destino: archivo, comoVersion: false }
  const otra = versionLibre(archivo, existentes)
  return otra
    ? { ok: true, destino: otra, comoVersion: true }
    : {
        ok: false,
        motivo: 'Esa maqueta ya tiene 26 versiones: quédate con una antes de recuperar la de antes',
      }
}

/** El nombre que se muestra en la papelera: `Lista · versión B`, `azul-apagado`. */
export function nombreEnPapelera(tipo: TipoEnPapelera, archivo: string, titulo: string | null): string {
  const archivoSolo = (archivo.split('/').pop() ?? archivo).replace(/\.(html?|css)$/i, '')
  if (tipo === 'direccion') return archivoSolo
  if (tipo === 'maqueta') return titulo ?? archivoSolo
  const de = archivo.split('/')[1] ?? archivoSolo
  return `${titulo ?? de} · versión ${letraDe(archivo)}`
}

/** Escapa una frase para el atributo `content`. */
function atributo(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

/** La maqueta con su `<meta name="descripcion">` (la frase de una versión): reemplaza la que tenga o la suma al `<head>`. */
export function conDescripcion(html: string, frase: string): string {
  const meta = `<meta name="descripcion" content="${atributo(frase)}">`
  const existente =
    /<meta\s+(?:name\s*=\s*["']descripcion["']\s+content\s*=\s*"[^"]*"|content\s*=\s*"[^"]*"\s+name\s*=\s*["']descripcion["'])\s*\/?>/i
  if (existente.test(html)) return html.replace(existente, meta)
  const head = /<head[^>]*>/i.exec(html)
  if (head) {
    const fin = head.index + head[0].length
    return `${html.slice(0, fin)}\n  ${meta}${html.slice(fin)}`
  }
  return `${meta}\n${html}`
}

/** Cuántos días sin abrirse aguanta una versión o una dirección antes de ir sola a la papelera (D-353). */
export const DIAS_SIN_ABRIR = 30

/** Lo que va solo a la papelera si nadie lo abre: las versiones y las direcciones (también las «anterior-…»), nunca
 * las maquetas del índice ni `tokens.css` (D-353). */
export function seJuntaSola(archivo: string): boolean {
  const tipo = queEs(archivo)
  return tipo === 'version' || tipo === 'direccion'
}

/**
 * Las versiones y direcciones olvidadas: las que pasaron 30 días desde lo último que les pasó (se abrieron, Iridium las
 * vio por primera vez o cambió su archivo). Sin fecha de apertura no se mueve nada: primero hay que empezar a contar.
 */
export function olvidadas(
  archivos: readonly { archivo: string; ms: number }[],
  abiertos: ReadonlyMap<string, number>,
  ahora: number,
): string[] {
  return archivos
    .filter((a) => {
      if (!seJuntaSola(a.archivo)) return false
      const abierto = abiertos.get(a.archivo)
      if (abierto === undefined) return false
      return ahora - Math.max(abierto, a.ms) >= DIAS_SIN_ABRIR * DIA_MS
    })
    .map((a) => a.archivo)
}
