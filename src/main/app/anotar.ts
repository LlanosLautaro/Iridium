// Anotar con el conector de Iridium (T-118): una pregunta, un trabajo o una decisión que la IA pasa por sus partes y
// Iridium escribe con su número y su formato (el texto lo arma `core/anotar.ts`). Cómo no pisa lo que escribe otra IA a
// la vez:
// - el número lo da la misma cuenta que `iridium-numero` (con su candado), compartida por el proyecto y sus copias;
// - cada archivo se escribe de a una anotación por vez (una fila por archivo en este proceso), y con
//   `cambiarConCuidado`: se lee, se cambia y se escribe solo si el archivo sigue igual; si una IA lo cambió en el medio,
//   se vuelve a leer y se suma sobre lo suyo;
// - la IA que edita el archivo con sus propias herramientas ve que cambió y lo relee (Claude no edita un archivo que
//   cambió desde que lo leyó; Codex aplica sus cambios sobre el texto que encuentra).
// Antes de escribir, el texto nuevo pasa por el control: si tiene algo mal escrito, no se escribe y se dice qué.
import { join } from 'node:path'
import { diaDe } from '../../compartido/notas'
import {
  agregarDecision,
  agregarPregunta,
  agregarTrabajo,
  leerDecision,
  leerPregunta,
  leerTrabajo,
  lineasDePregunta,
} from '../core/anotar'
import { type ArchivosControl, type Aviso, correrControl, tieneFramework } from '../core/control'
import { type Cosa, TOPE_ARRIBA, TOPE_JUNTO } from '../core/muestra'
import type { TipoNumero } from '../core/paralelo'
import { listaDeMuestra } from '../core/responder'
import { leerPreguntas } from '../core/visor/preguntas'
import { leerSiExiste } from '../infra/documentos'
import { cambiarConCuidado } from '../infra/trabajo'
import { imagenesQueFaltan, leerArchivosControl } from './control'

export type QueAnotar = 'pregunta' | 'trabajo' | 'decision'

export interface DependenciasAnotar {
  /** El número que sigue, de la cuenta del proyecto (`darNumero`): `Q-431`. */
  numerar: (tipo: TipoNumero) => Promise<string>
  /** Si la carpeta es una copia en paralelo, la carpeta de su frente (`docs/modulos/<frente>`); si no, null. */
  frenteDeCopia: () => Promise<string | null>
  hoy?: () => Date
}

export interface ResultadoAnotar {
  ok: boolean
  texto: string
}

/** Una anotación por vez en cada archivo (la clave es la ruta entera). */
const filas = new Map<string, Promise<unknown>>()
function enFila<T>(clave: string, f: () => Promise<T>): Promise<T> {
  const k = clave.toLowerCase()
  const p = (filas.get(k) ?? Promise.resolve()).catch(() => {}).then(f)
  const cola = p.catch(() => {})
  filas.set(k, cola)
  cola.then(() => {
    if (filas.get(k) === cola) filas.delete(k)
  })
  return p
}

const sinAcentos = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** El control con un archivo cambiado. */
function conArchivo(a: ArchivosControl, ruta: string, texto: string): ArchivosControl {
  const cambiar = <T extends { ruta: string; texto: string }>(xs: readonly T[]) => {
    const r = xs.map((x) => (x.ruta === ruta ? { ...x, texto } : x))
    return r.some((x) => x.ruta === ruta) ? r : [...r, { ruta, texto } as T]
  }
  return {
    ...a,
    estados: /(^|\/)estado\.md$/.test(ruta) ? cambiar(a.estados) : a.estados,
    documentos: cambiar(a.documentos),
    trabajo: ruta === 'docs/trabajo.md' ? texto : a.trabajo,
  }
}

const REGLAS: Record<QueAnotar, string[]> = {
  pregunta: ['preguntas'],
  trabajo: ['trabajo'],
  decision: ['decisiones'],
}

/**
 * Lo que el control marca con el texto nuevo y no marcaba antes, en ese archivo: lo que nombra el código nuevo y lo que
 * aparece de más (sin mirar los números de línea, que se corren al sumar líneas).
 */
export function avisosNuevos(
  a: ArchivosControl,
  ruta: string,
  antes: string,
  despues: string,
  que: QueAnotar,
  codigo: string,
): Aviso[] {
  const de = (texto: string) =>
    correrControl(conArchivo(a, ruta, texto)).filter(
      (x) => x.archivo === ruta && REGLAS[que].includes(x.regla),
    )
  const clave = (x: Aviso) => `${x.regla}|${x.texto.replace(/\d+/g, '#')}`
  const cuenta = new Map<string, number>()
  for (const x of de(antes)) cuenta.set(clave(x), (cuenta.get(clave(x)) ?? 0) + 1)
  const nombra = new RegExp(`\\b${codigo}\\b(?!\\d)`)
  return de(despues).filter((x) => {
    const k = clave(x)
    const n = cuenta.get(k) ?? 0
    if (n > 0 && !nombra.test(x.texto)) {
      cuenta.set(k, n - 1)
      return false
    }
    return true
  })
}

/** Anota en el proyecto de esa carpeta lo que mandó la IA. Nunca tira: un error vuelve como texto para la IA. */
export async function anotar(
  carpeta: string,
  que: QueAnotar,
  args: Record<string, unknown>,
  d: DependenciasAnotar,
): Promise<ResultadoAnotar> {
  const mal = (texto: string): ResultadoAnotar => ({ ok: false, texto })
  try {
    if (!tieneFramework((await leerSiExiste(carpeta, 'docs/README.md'))?.texto ?? null))
      return mal(
        'Este proyecto no sigue el framework (`docs/README.md` sin `**Framework:**`): no tiene dónde anotar.',
      )
    const leido =
      que === 'pregunta' ? leerPregunta(args) : que === 'trabajo' ? leerTrabajo(args) : leerDecision(args)
    if ('error' in leido) return mal(`No se anotó: ${leido.error}`)
    const archivos = await leerArchivosControl(carpeta)
    const copia = await d.frenteDeCopia()
    const frenteCopia = copia ? archivos.frentes.find((f) => f.carpeta === copia) : undefined

    // El frente, por su carpeta o su nombre, se escribe con su nombre; en una copia, el de la copia si no dice otro.
    const pedido = 'frente' in leido.ok ? leido.ok.frente : null
    let frente: string | null = null
    if (pedido && sinAcentos(pedido) !== 'nucleo') {
      const f = archivos.frentes.find(
        (x) => sinAcentos(x.carpeta) === sinAcentos(pedido) || sinAcentos(x.nombre) === sinAcentos(pedido),
      )
      if (!f)
        return mal(
          `No se anotó: el frente «${pedido}» no existe. Los que hay: ${archivos.frentes.map((x) => x.nombre).join(', ') || 'ninguno'}.`,
        )
      frente = f.nombre
    } else if (!pedido && que === 'pregunta' && frenteCopia) frente = frenteCopia.nombre

    const fecha = diaDe(d.hoy?.() ?? new Date())
    const ruta =
      que === 'pregunta'
        ? copia
          ? `docs/modulos/${copia}/estado.md`
          : 'docs/estado.md'
        : que === 'trabajo'
          ? 'docs/trabajo.md'
          : 'docs/decisiones.md'
    if (que === 'pregunta' && !(await leerSiExiste(carpeta, ruta)))
      return mal(`No se anotó: no está \`${ruta}\`.`)
    const armar = (antes: string): string => {
      const ok = leido.ok
      if ('tipo' in ok) return agregarPregunta(antes, lineasDePregunta(codigo, ok, frente))
      if ('estado' in ok) return agregarTrabajo(antes, codigo, ok, frente, fecha)
      return agregarDecision(antes, codigo, ok, fecha)
    }
    // Una imagen que no está se dice ahora, no al terminar el turno (D-491).
    if ('tipo' in leido.ok) {
      const sola = lineasDePregunta('Q-0', leido.ok, frente).join('\n')
      const suyas = await imagenesQueFaltan(carpeta, [{ ruta, texto: `## Preguntas abiertas\n${sola}\n` }])
      archivos.imagenesQueFaltan = new Set([...(archivos.imagenesQueFaltan ?? []), ...suyas])
    }
    const codigo = await d.numerar(que === 'pregunta' ? 'Q' : que === 'trabajo' ? 'T' : 'D')

    let seVera = ''
    const r = await enFila(join(carpeta, ruta), () =>
      cambiarConCuidado(carpeta, ruta, (antes) => {
        const despues = armar(antes)
        const avisos = avisosNuevos(archivos, ruta, antes, despues, que, codigo)
        if (avisos.length)
          return {
            error: `el control de Iridium lo marcaría: ${avisos.map((x) => x.texto).join('; ')}${que === 'pregunta' ? ` Lo demás ${loQueSeVera(despues, codigo, avisos)}` : ''}`,
          }
        if (que === 'pregunta') seVera = loQueSeVera(despues, codigo)
        return { texto: despues, dato: codigo }
      }),
    )
    if (r.tipo === 'error') return mal(`No se anotó: ${r.mensaje}`)
    return {
      ok: true,
      texto: `${confirmacion(que, codigo, ruta, frente, archivos, leido.ok)}${seVera && ` ${seVera.charAt(0).toUpperCase()}${seVera.slice(1)}`} ${guardalo(ruta)}`,
    }
  } catch (e) {
    return mal(`No se anotó: ${e instanceof Error ? e.message : String(e)}`)
  }
}

const QUE_ES: Record<Cosa['tipo'], string> = {
  maqueta: 'maqueta',
  imagen: 'imagen',
  sitio: 'sitio',
  plugin: 'de un plugin',
  documento: 'documento',
  mal: 'no se entiende',
}

/** Qué va a ver el usuario además del texto (D-491), en palabras; sin lo que nombran los `avisos`: no se encontró. */
function loQueSeVera(texto: string, codigo: string, avisos: readonly Aviso[] = []): string {
  const q = leerPreguntas(texto).find((x) => x.codigo === codigo)
  const l = q ? listaDeMuestra(q) : null
  if (!q || !l) return ''
  const de = (donde: string, cosas: readonly Cosa[], tope: number) => {
    const estan = cosas
      .slice(0, tope)
      .filter(
        (c) => c.tipo !== 'mal' && !avisos.some((a) => a.texto.includes(c.cita.replace(/^`[^`]*` › /, ''))),
      )
    return estan.length === 0
      ? []
      : [
          `${donde}, ${estan
            .map((c) => {
              const que = /^`(?:docs\/)?scripts\.md`/i.test(c.cita) ? 'script' : QUE_ES[c.tipo]
              return c.nombre ? `${c.nombre} (${que}: ${c.cita})` : `${c.cita} (${que})`
            })
            .join(', ')}`,
        ]
  }
  const todo = [
    ...de('debajo de «Qué se decide»', l.decide, TOPE_ARRIBA),
    ...de('arriba', l.arriba, TOPE_ARRIBA),
    ...l.puntos.flatMap((c, i) => de(`en la casilla ${i + 1}`, c, TOPE_JUNTO)),
    ...l.opciones.flatMap((c, i) => de(`en la opción ${q.opciones[i]?.letra}`, c, TOPE_JUNTO)),
  ]
  return todo.length === 0 ? 'no muestra nada además del texto.' : `se va a ver: ${todo.join('; ')}.`
}

/** Suelto, frena a los frentes que traen ese mismo archivo (E-185). */
const guardalo = (ruta: string) =>
  `Si el proyecto usa git, guarda \`${ruta}\` en un commit con tu trabajo, en este turno: sin guardar, frena lo que juntan los demás frentes.`

function confirmacion(
  que: QueAnotar,
  codigo: string,
  ruta: string,
  frente: string | null,
  a: ArchivosControl,
  ok: object,
): string {
  if (que === 'pregunta')
    return `Anotada ${codigo} en \`${ruta}\` › Preguntas abiertas. Cítala así en el Próximo paso o en la ruta del frente que la espera.`
  if (que === 'decision')
    return `Anotada ${codigo} al final de \`${ruta}\` (y en su índice, si lo tiene). Si reemplaza a otra, marca la vieja «reemplazada por ${codigo}».`
  const estado = (ok as { estado: string }).estado
  const carpetaFrente = a.frentes.find((f) => f.nombre === frente)?.carpeta
  return frente && estado !== 'nueva' && carpetaFrente
    ? `Anotado ${codigo} en \`${ruta}\`. Es del frente ${frente}: súmalo a la \`## Ruta\` de \`docs/modulos/${carpetaFrente}/estado.md\` donde le toca, con su tamaño (y \`sola\` si va sin el usuario).`
    : `Anotado ${codigo} en \`${ruta}\`.`
}
