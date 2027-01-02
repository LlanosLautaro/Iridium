// Qué muestra una pregunta (T-401, T-483, D-491): la pieza que la lee y arma la lista, cada cosa con su lugar (arriba, una
// casilla o una opción), su nombre, su ruta y si está. La tarjeta (`renderer/secciones/pendientes/`) y el celular muestran
// esa lista y no miran el texto. Hay dos lectores: el de la línea `Muestra:`, lo que la IA puso a propósito
// (`core/muestra.ts`), y el de las preguntas de antes, que no la tienen: lo que citan, todo arriba (D-332, D-424).
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { esCaptura } from '../../compartido/captura-juego'
import type { CitadoAVista, CitaVista, LoJunto, PendienteVista, SeDecideVista } from '../../compartido/puente'
import { tipoDeFicha } from '../../compartido/tipos-proyecto'
import { citasDePlugin, sinCitasDePlugin } from '../core/cita-plugin'
import {
  capturasCitadas,
  dibujoDe,
  loQueSeDecide,
  maquetasCitadas,
  nombreDeMaqueta,
  recortarParaVer,
  sitioDe,
  sitiosCitados,
  TOPE_CAPTURAS_CITADAS,
  TOPE_DIBUJOS,
  TOPE_MAQUETAS,
  TOPE_SITIOS,
} from '../core/citado'
import type { Cita } from '../core/citas'
import { leerIndice } from '../core/diseno/indice'
import { type Cosa, TOPE_ARRIBA, TOPE_JUNTO } from '../core/muestra'
import { listaDeMuestra, partesDelContexto, textosConScripts } from '../core/responder'
import type { PreguntaLeida } from '../core/visor/preguntas'
import { RUTA_SCRIPTS } from '../core/visor/scripts'
import { listarDiseno } from '../infra/diseno/archivos'
import type { DocumentosProyecto } from './visor'

/** La parte de la vista de un pendiente que dice qué se ve además de su texto. */
export type LoQueSeMuestra = Pick<
  PendienteVista,
  'aProposito' | 'seDecide' | 'citado' | 'scripts' | 'junto' | 'citas'
>

export function loQueSeMuestra(
  d: DocumentosProyecto,
  q: PreguntaLeida,
  documento: string,
  diseno: DisenoDelProyecto,
): LoQueSeMuestra {
  const lista = listaDeMuestra(q)
  if (!lista) return comoAntes(d, q, documento, diseno)
  const ver = (cosas: readonly Cosa[], tope: number, titulo: string) =>
    lugarDe(d, cosas.slice(0, tope), documento, q.codigo, diseno, titulo)
  const { puntos } = partesDelContexto(q.contexto)
  // Lo que se aprueba va debajo de «Qué se decide»: el primer documento o sección puesto ahí. Lo demás, arriba.
  const seDecide = ver(lista.decide, TOPE_ARRIBA, '').citado.secciones?.[0] ?? null
  const arriba = ver([...lista.decide, ...lista.arriba], TOPE_ARRIBA, '')
  const { secciones = [], ...citado } = arriba.citado
  const otras = secciones.slice(seDecide ? 1 : 0)
  return {
    aProposito: true,
    seDecide,
    citado: { ...citado, ...(otras.length > 0 ? { secciones: otras } : {}) },
    scripts: arriba.scripts,
    junto: {
      puntos: puntos.map((p, i) => ver(lista.puntos[i] ?? [], TOPE_JUNTO, enCorto(p))),
      opciones: q.opciones.map((o, i) => ver(lista.opciones[i] ?? [], TOPE_JUNTO, enCorto(o.texto))),
    },
    // Lo que nombra el texto es un enlace, no una cita plegada.
    citas: [],
  }
}

const vacio = (): CitadoAVista => ({ maquetas: [], capturas: [], plugins: [], dibujos: [], sitios: [] })

/** Un texto en una línea corta, sin sus marcas: cómo se llama en el visor lo que no trae nombre. */
function enCorto(texto: string): string {
  const t = sinCitasDePlugin(texto).replace(/[*`]/g, '').replace(/\s+/g, ' ').trim()
  return t.length > 90 ? `${t.slice(0, 90).replace(/\s+\S*$/, '')}…` : t
}

/** Las cosas de un lugar, buscadas en el proyecto. `titulo`: el del lugar, para la única que no trae nombre. */
function lugarDe(
  d: DocumentosProyecto,
  cosas: readonly Cosa[],
  documento: string,
  propio: string,
  diseno: DisenoDelProyecto,
  titulo: string,
): LoJunto {
  const c = vacio()
  const secciones: SeDecideVista[] = []
  const faltan: NonNullable<CitadoAVista['faltan']> = []
  const scripts: LoJunto['scripts'] = []
  const imagen = (ruta: string, nombre: string) => {
    const esta = d.imagenCitada(ruta)
    const sola = nombre === '' && titulo !== '' && cosas.length === 1
    c.capturas.push({
      ruta: esta?.ruta ?? ruta,
      src: esta?.src ?? null,
      nombre: nombre || (sola ? titulo : (ruta.split('/').at(-1) ?? ruta)),
      ...(sola ? { sinPie: true as const } : {}),
    })
  }
  for (const x of cosas) {
    if (x.tipo === 'mal') faltan.push({ nombre: '', cita: x.cita })
    else if (x.tipo === 'maqueta') {
      // Solo en un juego una captura de `app-hoy/` es una maqueta (T-347).
      if (esCaptura(x.archivo) && !diseno.juego) imagen(`docs/diseno/${x.archivo}`, x.nombre)
      else
        c.maquetas.push({
          archivo: x.archivo,
          nombre: x.nombre || nombreDeMaqueta(x.archivo, diseno.nombres),
          falta: !diseno.archivos.has(x.archivo.toLowerCase()),
        })
    } else if (x.tipo === 'imagen') imagen(x.ruta, x.nombre)
    else if (x.tipo === 'sitio')
      c.sitios.push({ url: x.url, sitio: sitioDe(x.url), ...(x.nombre ? { nombre: x.nombre } : {}) })
    else if (x.tipo === 'plugin') {
      const captura = x.captura === null ? null : d.imagenCitada(x.captura)
      c.plugins.push({
        carpeta: x.carpeta,
        que: x.que,
        nombre: x.nombre,
        plugin: d.nombreDePlugin(x.carpeta),
        captura: captura ? { ruta: captura.ruta, src: captura.src } : null,
      })
    } else {
      const cita = d.citaDeMuestra(x.cita, documento, propio)
      const script =
        cita?.tipo === 'seccion' && cita.ruta === RUTA_SCRIPTS
          ? d.scripts().find((s) => s.id === cita.ancla)
          : undefined
      const entero = cita && cita.ruta !== RUTA_SCRIPTS ? verEntero(d, cita, x.nombre) : null
      if (script) scripts.push(script)
      else if (entero) secciones.push(entero)
      else faltan.push({ nombre: x.nombre, cita: x.cita.replace(/`/g, '') })
    }
  }
  return {
    citado: {
      ...c,
      ...(secciones.length > 0 ? { secciones } : {}),
      ...(faltan.length > 0 ? { faltan } : {}),
    },
    scripts,
  }
}

/** Una pregunta que no dice qué muestra: lo que cita, todo arriba, como antes de D-491. */
function comoAntes(
  d: DocumentosProyecto,
  q: PreguntaLeida,
  documento: string,
  diseno: DisenoDelProyecto,
): LoQueSeMuestra {
  const { texto, puntos, decide } = partesDelContexto(q.contexto)
  // El primer documento o sección que cita `Decide:`; una `D-n`, una `Q-n`, un `T-n` o un `R-n` no cuentan (D-325).
  const aprueba = decide ? loQueSeDecide(d.citas(decide, documento, q.codigo)) : null
  const seDecide = aprueba && aprueba.tipo !== 'falta' ? verEntero(d, aprueba) : null
  const citado = citadoDe(
    d,
    [decide, texto, ...puntos, ...q.opciones.map((o) => `${o.texto} ${o.cambia ?? ''}`)],
    documento,
    q.codigo,
    diseno,
    // Lo que ya se ve entero arriba no se repite como dibujo.
    (r, a) => seDecide !== null && r === seDecide.ruta && (seDecide.ancla === null || seDecide.ancla === a),
  )
  return {
    aProposito: false,
    seDecide,
    citado,
    scripts: d.scriptsQueNombra(textosConScripts(q), documento, q.codigo),
    junto: { puntos: [], opciones: [] },
    // Lo citado en «Qué se decide» también va en lo citado (en una línea, D-325).
    citas: d.citas([decide, texto].join('\n'), documento, q.codigo).map((c) => citaVista(d, c)),
  }
}

/** Lo de `docs/diseno/` que hace falta para mostrar las maquetas citadas: qué archivos hay y sus nombres del índice. */
export interface DisenoDelProyecto {
  archivos: ReadonlySet<string>
  nombres: ReadonlyMap<string, string>
  /** Solo en un juego una captura de `app-hoy/` se muestra como una maqueta (T-347). */
  juego: boolean
}

export async function disenoDe(ruta: string, d: DocumentosProyecto): Promise<DisenoDelProyecto> {
  const lista = await listarDiseno(ruta).catch(() => null)
  const readme = d.texto('docs/diseno/README.md')
  const nombres = new Map<string, string>()
  if (readme !== null)
    for (const p of leerIndice(readme).pantallas)
      if (p.archivo && p.nombre) nombres.set(p.archivo.toLowerCase(), p.nombre)
  const ficha = await readFile(join(ruta, '.proyecto.json'), 'utf8').catch(() => null)
  const juego = tipoDeFicha(ficha) === 'juego'
  return { archivos: new Set((lista ?? []).map((a) => a.toLowerCase())), nombres, juego }
}

/**
 * Lo que cita la pregunta y se mira (T-222, D-332): las maquetas y las imágenes por su ruta, los diagramas y dibujos de las secciones
 * citadas y los sitios, con los topes de la propuesta. Lo que pasa del tope de dibujos queda en la cita plegada.
 */
function citadoDe(
  d: DocumentosProyecto,
  conCitas: string[],
  documento: string,
  propio: string,
  diseno: DisenoDelProyecto,
  yaSeVe: (ruta: string, ancla: string) => boolean = () => false,
): CitadoAVista {
  // Lo de un plugin va con su captura, que no se repite con las demás (T-369).
  const plugins: CitadoAVista['plugins'] = []
  for (const c of conCitas.flatMap(citasDePlugin)) {
    if (plugins.length >= TOPE_CAPTURAS_CITADAS) break
    if (plugins.some((x) => x.carpeta === c.carpeta && x.que === c.que)) continue
    const p = capturasCitadas([c.resto])
      .map((r) => d.imagenCitada(r))
      .find((x) => x !== null)
    plugins.push({
      carpeta: c.carpeta,
      que: c.que,
      nombre: c.nombre,
      plugin: d.nombreDePlugin(c.carpeta),
      captura: p ? { ruta: p.ruta, src: p.src } : null,
    })
  }
  const textos = conCitas.map(sinCitasDePlugin)
  const maquetas = maquetasCitadas(textos)
    .filter((archivo) => diseno.juego || !esCaptura(archivo))
    .slice(0, TOPE_MAQUETAS)
    .map((archivo) => ({
      archivo,
      nombre: nombreDeMaqueta(archivo, diseno.nombres),
      falta: !diseno.archivos.has(archivo.toLowerCase()),
    }))
  const capturas: CitadoAVista['capturas'] = []
  for (const cual of capturasCitadas(textos)) {
    const p = capturas.length < TOPE_CAPTURAS_CITADAS ? d.imagenCitada(cual) : null
    if (!p || capturas.some((x) => x.ruta === p.ruta)) continue
    if (plugins.some((x) => x.captura?.ruta === p.ruta)) continue
    // Una captura del juego ya va con las maquetas (T-347).
    if (diseno.juego && /^docs\/diseno\/app-hoy\/[^/]+$/i.test(p.ruta)) continue
    capturas.push({ ruta: p.ruta, src: p.src, nombre: p.ruta.split('/').at(-1) ?? p.ruta, sinPie: true })
  }
  const dibujos: CitadoAVista['dibujos'] = []
  const vistas = new Set<string>()
  for (const texto of textos)
    for (const c of d.citas(texto, documento, propio)) {
      if (dibujos.length >= TOPE_DIBUJOS) break
      if (c.tipo !== 'seccion' || vistas.has(`${c.ruta}#${c.ancla}`) || yaSeVe(c.ruta, c.ancla)) continue
      vistas.add(`${c.ruta}#${c.ancla}`)
      const markdown = d.seccionEntera(c.ruta, c.ancla)
      const bloque = markdown === null ? null : dibujoDe(markdown)
      if (!bloque) continue
      dibujos.push({
        tipo: bloque.tipo,
        etiqueta: c.etiqueta,
        ruta: c.ruta,
        ancla: c.ancla,
        html: d.html(bloque.markdown, c.ruta),
      })
    }
  const sitios = sitiosCitados(textos)
    .slice(0, TOPE_SITIOS)
    .map((url) => ({ url, sitio: sitioDe(url) }))
  return { maquetas, capturas, plugins, dibujos, sitios }
}

/** Un documento o una sección, entero (hasta el tope de líneas) y en su forma (T-161); null si no tiene nada escrito. */
function verEntero(
  d: DocumentosProyecto,
  c: Extract<Cita, { tipo: 'seccion' | 'documento' }>,
  nombre = '',
): SeDecideVista | null {
  let titulo = ''
  let markdown: string | null
  if (c.tipo === 'seccion') {
    markdown = d.seccionEntera(c.ruta, c.ancla)
    titulo = d.vistaPrevia(c.ruta, c.ancla)?.titulo ?? ''
  } else {
    markdown = d.texto(c.ruta)
    // El título del documento va arriba, no dentro del cuadro.
    const primero = markdown === null ? null : /^\s*#\s+(.+)\r?\n?/.exec(markdown)
    if (markdown !== null && primero?.[1]) {
      titulo = primero[1].trim()
      markdown = markdown.slice(primero[0].length)
    }
  }
  if (markdown === null || markdown.trim() === '') return null
  const visto = recortarParaVer(markdown)
  return {
    etiqueta: c.etiqueta,
    titulo: nombre || titulo,
    ruta: c.ruta,
    ancla: c.tipo === 'seccion' ? c.ancla : null,
    html: d.html(visto.markdown, c.ruta),
    cortado: visto.cortado,
  }
}

function citaVista(d: DocumentosProyecto, c: ReturnType<DocumentosProyecto['citas']>[number]): CitaVista {
  if (c.tipo !== 'seccion') return c
  const previa = d.vistaPrevia(c.ruta, c.ancla)
  if (!previa) return { tipo: 'falta', etiqueta: c.etiqueta }
  return {
    tipo: 'seccion',
    etiqueta: c.etiqueta,
    titulo: previa.titulo,
    ruta: c.ruta,
    ancla: c.ancla,
    html: previa.html,
    cortada: previa.cortada,
  }
}
