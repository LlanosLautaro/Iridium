// Casos de uso de Pendientes (I-3, H-9, H-10, H-11, F-3): los pendientes de un proyecto con lo que citan, responder
// en `docs/respuestas/Q-n.md` y guardar a medias. Los documentos de cada proyecto quedan en memoria (lectores del
// Gestor, D-026): en cada pedido solo se releen los que cambiaron en el disco.

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { esCaptura } from '../../compartido/captura-juego'
import type { ImagenPegada } from '../../compartido/notas'
import type {
  CitadoAVista,
  CitaVista,
  LoJunto,
  PedidoResponder,
  PendientesProyecto,
  PendienteVista,
  ResultadoResponder,
  SeDecideVista,
} from '../../compartido/puente'
import { type Borrador, borradorVacio, PROVISIONAL, tieneAlgo } from '../../compartido/respuestas'
import { tipoDeFicha } from '../../compartido/tipos-proyecto'
import type { ContenidoDocumento, ScriptVista } from '../../compartido/visor'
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
import { leerIndice } from '../core/diseno/indice'
import { claveDeCosa, nombresDeCosas, sinLoQueSeVe, TOPE_JUNTO } from '../core/junto'
import { frenteDeEstado, nombreDeModulo } from '../core/mapa'
import { leerTipo } from '../core/pendientes'
import { armarRespuestaDe, borradorDeRespuesta, partesDelContexto } from '../core/responder'
import { sinApilar } from '../core/salud'
import { esRutaDeDocumento } from '../core/visor/documentos'
import type { PreguntaLeida } from '../core/visor/preguntas'
import {
  CARPETA_RESPUESTAS,
  estadoDe,
  huellaDe,
  leerRespuestaDe,
  rutaRespuesta,
} from '../core/visor/respuestas'
import type { ArchivoBorradores } from '../infra/borradores'
import { listarDiseno } from '../infra/diseno/archivos'
import { escribirRespuesta, leerSiExiste } from '../infra/documentos'
import { Documentos } from './documentos'
import { esImagenEn, guardarImagenPegada, imagenesComoUrl } from './notas'
import { type DocumentosProyecto, motivo } from './visor'

const numero = (codigo: string) => Number(codigo.slice(2))

/**
 * Grupos de W-5, en orden: frenan, sin responder, a medias, respondidas sin procesar, en pausa y para probar con el uso
 * (T-164).
 */
function grupo(p: PendienteVista): number {
  if (p.paraProbar && p.estado !== 'respondida') return 5
  if (p.enPausa && p.estado !== 'respondida') return 4
  if (p.estado === 'respondida') return 3
  if (p.estado === 'a-medias') return 2
  return p.frena ? 0 : 1
}

export function ordenarPendientes(ps: PendienteVista[]): PendienteVista[] {
  return [...ps].sort((a, b) => grupo(a) - grupo(b) || numero(a.codigo) - numero(b.codigo))
}

export class Pendientes {
  constructor(
    private readonly borradores: ArchivoBorradores,
    private readonly ahora: () => number = Date.now,
    private readonly docs: Documentos = new Documentos(),
  ) {}

  private documentos(ruta: string): Promise<DocumentosProyecto> {
    return this.docs.de(ruta)
  }

  /** Los pendientes de un proyecto, en el orden de W-5. Las respuestas ya procesadas no están. */
  proyecto(ruta: string): Promise<PendientesProyecto> {
    let leer = this.lecturas.get(ruta)
    if (!leer) {
      leer = sinApilar(() => this.leerProyecto(ruta))
      this.lecturas.set(ruta, leer)
    }
    return leer()
  }

  /** Una lectura por proyecto a la vez: los pedidos que llegan mientras corre comparten la siguiente (T-187). */
  private readonly lecturas = new Map<string, () => Promise<PendientesProyecto>>()

  private async leerProyecto(ruta: string): Promise<PendientesProyecto> {
    try {
      const d = await this.documentos(ruta)
      const diseno = await disenoDe(ruta, d)
      const vistas: PendienteVista[] = []
      for (const leida of d.preguntasLeidas()) {
        const v = await this.vista(ruta, d, leida, diseno)
        if (v) vistas.push(v)
      }
      return { tipo: 'ok', ruta, pendientes: ordenarPendientes(vistas) }
    } catch (e) {
      return { tipo: 'error', ruta, mensaje: `No se pudieron leer los documentos: ${motivo(e)}` }
    }
  }

  private async vista(
    ruta: string,
    d: DocumentosProyecto,
    {
      documento,
      pregunta: q,
      respuesta,
    }: { documento: string; pregunta: PreguntaLeida; respuesta: string | null },
    diseno: DisenoDelProyecto,
  ): Promise<PendienteVista | null> {
    const leida = leerRespuestaDe(respuesta, q.codigo, q.pregunta)
    const estadoDisco = estadoDe(leida)
    // La aprobada provisionalmente que la IA ya procesó sigue abierta para probar con el uso (D-230).
    const paraProbar = estadoDisco === 'procesada' && leida?.opcion === PROVISIONAL
    if (estadoDisco === 'procesada' && !paraProbar) return null
    const { texto, puntos, decide } = partesDelContexto(q.contexto)
    const datos = { codigo: q.codigo, pregunta: q.pregunta, opciones: q.opciones, puntos }
    let estado: PendienteVista['estado'] = estadoDisco === 'respondida' ? 'respondida' : 'sin-responder'
    let borrador: Borrador = borradorVacio(puntos.length)
    const guardado = await this.borradores.de(ruta, q.codigo)
    const medias =
      guardado?.pregunta === q.pregunta
        ? {
            borrador: ajustar(guardado.borrador, puntos.length),
            huella: guardado.huella,
            corrige: guardado.corrige === true,
          }
        : null
    const huella = huellaDe(respuesta, q.pregunta)
    let escritoAntes: PendienteVista['escritoAntes']
    // Hay un archivo que no es el que se veía al escribir lo que quedó a medias (T-335). La aprobación provisional que la
    // IA ya procesó no es de otro. Un borrador de antes no dice qué se veía: se avisa solo si Enviar pisaría el archivo.
    if (medias && respuesta !== null && !paraProbar && medias.huella !== huella)
      if (medias.huella !== undefined || estado !== 'respondida')
        escritoAntes = { borrador: medias.borrador, huella: medias.huella ?? '', corrige: medias.corrige }
    // La corrección sin enviar de la respuesta que sigue en el archivo (T-336).
    const correccion =
      medias && estado === 'respondida' && medias.huella === huella ? medias.borrador : undefined
    if (estado === 'respondida' && respuesta !== null) borrador = borradorDeRespuesta(respuesta, datos)
    else if (medias) {
      estado = 'a-medias'
      borrador = medias.borrador
    }
    const tipo = leerTipo(q.contexto)
    const seDecide = decide ? seDecideDe(d, decide, documento, q.codigo) : null
    const lugares = lugaresDe(d, q, { texto, puntos, decide }, tipo.tipo, documento, diseno, seDecide)
    const { seVe, arriba, junto } = lugares
    const aLaVista = sinLoQueSeVe(texto, seVe)
    const imagenes = await imagenesComoUrl(
      join(ruta, ...CARPETA_RESPUESTAS.split('/')),
      [...new Set([borrador, escritoAntes?.borrador, correccion].flatMap((b) => b?.imagenes ?? []))],
      (r) => esImagenEn(q.codigo, r),
    )
    return {
      codigo: q.codigo,
      pregunta: q.pregunta,
      ...tipo,
      estado,
      contextoHtml: contextoHtml(d, aLaVista, documento),
      decideHtml: decide ? d.enLinea(sinLoQueSeVe(decide, seVe), documento) : '',
      // Lo citado en «Qué se decide» también va en lo citado (en una línea, D-325).
      citas: d.citas([decide, texto].join('\n'), documento, q.codigo).map((c) => citaVista(d, c)),
      opciones: q.opciones,
      puntos,
      puntosHtml: junto.puntos.map((x) => d.enLinea(x.texto, documento)),
      scripts: arriba.scripts,
      seDecide,
      citado: arriba.citado,
      junto,
      borrador,
      imagenes,
      huella,
      ...(escritoAntes ? { escritoAntes } : {}),
      ...(correccion ? { correccion } : {}),
      ...(respuesta !== null && estado !== 'respondida'
        ? { sinContar: { texto: respuesta, deOtra: leida === null } }
        : {}),
      // El de su línea `Frente:` (OR-3); sin ella, el del `estado.md` donde está escrita (D-063).
      frente: tipo.frente ?? frenteDe(d, documento),
      provisional: estado === 'respondida' && leida?.opcion === PROVISIONAL,
      paraProbar,
    }
  }

  private async pendiente(ruta: string, codigo: string): Promise<PendienteVista | null> {
    const d = await this.documentos(ruta)
    const leida = d.preguntasLeidas().find((x) => x.pregunta.codigo === codigo)
    return leida ? this.vista(ruta, d, leida, await disenoDe(ruta, d)) : null
  }

  /** Escribe la respuesta de forma atómica; si cambió afuera desde que se leyó, no la pisa sin `forzar`. */
  async responder(ruta: string, p: PedidoResponder): Promise<ResultadoResponder> {
    try {
      const d = await this.documentos(ruta)
      const leida = d.preguntasLeidas().find((x) => x.pregunta.codigo === p.codigo)
      if (!leida) return { tipo: 'no-esta' }
      const q = leida.pregunta
      // Se mira el disco ahora, no lo que había en memoria: alguien pudo escribirla recién.
      const disco = (await leerSiExiste(ruta, rutaRespuesta(q.codigo)))?.texto ?? null
      const enDisco = leerRespuestaDe(disco, q.codigo, q.pregunta)
      // Una aprobada provisionalmente y procesada se contesta de nuevo, ahora de verdad (D-230).
      if (estadoDe(enDisco) === 'procesada' && enDisco?.opcion !== PROVISIONAL) return { tipo: 'procesada' }
      if (!p.forzar && huellaDe(disco, q.pregunta) !== p.huella) {
        const actual = await this.pendiente(ruta, q.codigo)
        return actual ? { tipo: 'cambio', pendiente: actual } : { tipo: 'no-esta' }
      }
      const { puntos } = partesDelContexto(q.contexto)
      const texto = armarRespuestaDe(
        { codigo: q.codigo, pregunta: q.pregunta, opciones: q.opciones, puntos },
        ajustar(p.borrador, puntos.length),
        p.provisional === true,
      )
      await escribirRespuesta(ruta, q.codigo, texto)
      await this.borradores.quitar(ruta, q.codigo)
      const guardado = await this.pendiente(ruta, q.codigo)
      return guardado ? { tipo: 'guardado', pendiente: guardado } : { tipo: 'no-esta' }
    } catch (e) {
      return { tipo: 'error', mensaje: `No se pudo guardar respuestas/${p.codigo}.md: ${motivo(e)}` }
    }
  }

  /**
   * Una imagen pegada en la respuesta de una pregunta abierta (R-158): `docs/respuestas/Q-n/AAAA-MM-DD-n.<ext>`, sin
   * pisar ninguna. Devuelve su ruta relativa a `docs/respuestas/`, la que va en la respuesta. Una ya procesada no.
   */
  async pegarImagen(ruta: string, codigo: string, mime: string, base64: string): Promise<ImagenPegada> {
    try {
      const d = await this.documentos(ruta)
      const leida = d.preguntasLeidas().find((x) => x.pregunta.codigo === codigo)
      if (!leida) return { tipo: 'error', mensaje: `${codigo} ya no está entre las preguntas abiertas` }
      const disco = (await leerSiExiste(ruta, rutaRespuesta(codigo)))?.texto ?? null
      const enDisco = leerRespuestaDe(disco, codigo, leida.pregunta.pregunta)
      if (estadoDe(enDisco) === 'procesada' && enDisco?.opcion !== PROVISIONAL)
        return { tipo: 'error', mensaje: 'la IA ya procesó esta respuesta' }
      return await guardarImagenPegada(join(ruta, ...CARPETA_RESPUESTAS.split('/')), codigo, mime, base64)
    } catch (e) {
      return { tipo: 'error', mensaje: motivo(e) }
    }
  }

  /**
   * Guarda el borrador fuera del proyecto (D-039), con la huella de la respuesta que se veía (T-335). Vacío, lo borra.
   * `corrige`: es la corrección de una ya enviada (T-336).
   */
  async aMedias(
    ruta: string,
    codigo: string,
    borrador: Borrador,
    huella: string,
    corrige = false,
  ): Promise<PendienteVista | null> {
    const d = await this.documentos(ruta)
    const leida = d.preguntasLeidas().find((x) => x.pregunta.codigo === codigo)
    if (!leida) return null
    // Una corrección que dejó todo vacío también es algo escrito: sin guardarla volvería la respuesta de antes (T-336).
    if (corrige || tieneAlgo(borrador))
      await this.borradores.guardar(ruta, codigo, {
        pregunta: leida.pregunta.pregunta,
        borrador,
        huella,
        ...(corrige ? { corrige } : {}),
        guardado: this.ahora(),
      })
    else await this.borradores.quitar(ruta, codigo)
    return this.vista(ruta, d, leida, await disenoDe(ruta, d))
  }

  /** Un documento entero del proyecto, para «Ver entero». */
  async documento(ruta: string, documento: string): Promise<ContenidoDocumento> {
    if (!esRutaDeDocumento(documento)) return { tipo: 'noExiste' }
    try {
      return (await this.documentos(ruta)).documento(documento, false)
    } catch (e) {
      return { tipo: 'error', mensaje: motivo(e) }
    }
  }
}

/** El nombre del módulo de un `estado.md`; null si es el del núcleo. */
function frenteDe(d: DocumentosProyecto, documento: string): string | null {
  const carpeta = frenteDeEstado(documento)
  return carpeta === null ? null : nombreDeModulo(d.texto(documento) ?? '', carpeta)
}

/** Un borrador con tantas marcas y notas como puntos tiene hoy la pregunta. */
function ajustar(b: Borrador, puntos: number): Borrador {
  return {
    ...b,
    imagenes: b.imagenes ?? [],
    marcas: Array.from({ length: puntos }, (_, i) => b.marcas[i] ?? false),
    notas: Array.from({ length: puntos }, (_, i) => b.notas[i] ?? ''),
  }
}

/** Lo de `docs/diseno/` que hace falta para mostrar las maquetas citadas: qué archivos hay y sus nombres del índice. */
interface DisenoDelProyecto {
  archivos: ReadonlySet<string>
  nombres: ReadonlyMap<string, string>
  /** Solo en un juego una captura de `app-hoy/` se muestra como una maqueta (T-347). */
  juego: boolean
}

async function disenoDe(ruta: string, d: DocumentosProyecto): Promise<DisenoDelProyecto> {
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

/** El contexto en HTML: en línea, como siempre, o con sus listas si trae pasos numerados o una lista (PR-I10). */
function contextoHtml(d: DocumentosProyecto, texto: string, documento: string): string {
  const conLista = /^\s*(?:[-*+]|\d{1,2}[.)])\s+\S/m.test(texto)
  return conLista ? d.html(texto, documento) : d.enLinea(texto, documento)
}

const SIN_CITADO: CitadoAVista = { maquetas: [], capturas: [], plugins: [], dibujos: [], sitios: [] }

/** Lo que se ve de lo citado, por su clave (`core/junto.ts`): su ruta sobra en el texto. */
function clavesDe(c: CitadoAVista): string[] {
  return [
    ...c.maquetas.map((m) => `diseno/${m.archivo}`),
    ...c.capturas.map((x) => x.ruta),
    ...c.plugins.flatMap((x) => x.captura?.ruta ?? []),
  ].map(claveDeCosa)
}

/** Hasta el tope de una casilla o una opción, todo junto (T-401). Un dibujo de una sección citada va arriba. */
function hastaElTope(c: CitadoAVista): CitadoAVista {
  let quedan = TOPE_JUNTO
  const tomar = <T>(xs: T[]): T[] => {
    const r = xs.slice(0, quedan)
    quedan -= r.length
    return r
  }
  return {
    maquetas: tomar(c.maquetas),
    capturas: tomar(c.capturas),
    plugins: tomar(c.plugins),
    dibujos: [],
    sitios: tomar(c.sitios),
  }
}

/** Un texto en una línea corta, sin sus marcas: cómo se llama en el visor lo que no trae nombre. */
function enCorto(texto: string): string {
  const t = sinCitasDePlugin(texto).replace(/[*`]/g, '').replace(/\s+/g, ' ').trim()
  return t.length > 90 ? `${t.slice(0, 90).replace(/\s+\S*$/, '')}…` : t
}

/**
 * Cada cosa en su lugar (T-401, PR-I10): lo que nombra una casilla o una opción va junto a ella, y lo demás, arriba, sin
 * repetir lo que ya se ve en otro lado. Con casillas y opciones a la vez se muestran las casillas: lo de las opciones va
 * arriba. En una tarea o un formulario, una imagen que no está no se marca: puede ser la que se pide.
 */
function lugaresDe(
  d: DocumentosProyecto,
  q: PreguntaLeida,
  partes: { texto: string; puntos: string[]; decide: string },
  tipo: string,
  documento: string,
  diseno: DisenoDelProyecto,
  seDecide: SeDecideVista | null,
): {
  seVe: (clave: string) => boolean
  arriba: { citado: CitadoAVista; scripts: ScriptVista[] }
  junto: PendienteVista['junto']
} {
  const conFaltas = !/^(tarea|formulario)/i.test(tipo)
  const citado = (textos: string[], yaSeVe: (ruta: string, ancla: string) => boolean = () => false) =>
    citadoDe(d, textos, documento, q.codigo, diseno, conFaltas, yaSeVe)
  const deOpciones = q.opciones.map((o) => `${o.texto}\n${o.cambia ?? ''}`)
  const opcionesArriba = partes.puntos.length > 0
  const scripts = d.scriptsQueNombra(
    [q.pregunta, partes.decide, partes.texto, ...(opcionesArriba ? deOpciones : [])],
    documento,
    q.codigo,
  )
  const uno = (texto: string, cambia?: string): LoJunto => {
    const todo = cambia === undefined ? texto : `${texto}\n${cambia}`
    const suyo = hastaElTope(citado([todo]))
    const ve = new Set(clavesDe(suyo))
    const limpio = sinLoQueSeVe(texto, (c) => ve.has(c))
    const nombres = nombresDeCosas(todo)
    const [unica] = suyo.capturas
    const sola = clavesDe(suyo).length === 1 && unica && !nombres.has(claveDeCosa(unica.ruta))
    return {
      texto: limpio,
      ...(cambia === undefined ? {} : { cambia: sinLoQueSeVe(cambia, (c) => ve.has(c)) }),
      citado: sola ? { ...suyo, capturas: [{ ...unica, nombre: enCorto(limpio), sinPie: true }] } : suyo,
      scripts: d.scriptsQueNombra([todo], documento, q.codigo).filter((s) => !scripts.includes(s)),
    }
  }
  const junto: PendienteVista['junto'] = {
    puntos: partes.puntos.map((p) => uno(p)),
    opciones: q.opciones.map((o) =>
      opcionesArriba
        ? {
            texto: o.texto,
            ...(o.cambia === undefined ? {} : { cambia: o.cambia }),
            citado: SIN_CITADO,
            scripts: [],
          }
        : uno(o.texto, o.cambia),
    ),
  }
  const todos = [partes.decide, partes.texto, ...partes.puntos, ...deOpciones]
  const alLado = [...junto.puntos, ...junto.opciones].map((x) => x.citado)
  const yaJunto = new Set(alLado.flatMap(clavesDe))
  const sitios = new Set(alLado.flatMap((c) => c.sitios.map((s) => s.url)))
  const plugins = new Set(alLado.flatMap((c) => c.plugins.map((p) => `${p.carpeta}/${p.que}`)))
  const deArriba = citado([partes.decide, partes.texto, ...(opcionesArriba ? deOpciones : [])])
  const arriba: CitadoAVista = {
    maquetas: deArriba.maquetas.filter((m) => !yaJunto.has(claveDeCosa(`diseno/${m.archivo}`))),
    capturas: deArriba.capturas.filter((x) => !yaJunto.has(claveDeCosa(x.ruta))),
    plugins: deArriba.plugins.filter((p) => !plugins.has(`${p.carpeta}/${p.que}`)),
    // Los dibujos de todo lo citado van arriba; lo que ya se ve entero en «Qué se decide» no se repite.
    dibujos: citado(
      todos,
      (r, a) => seDecide !== null && r === seDecide.ruta && (seDecide.ancla === null || seDecide.ancla === a),
    ).dibujos,
    sitios: deArriba.sitios.filter((s) => !sitios.has(s.url)),
  }
  const ve = new Set([...yaJunto, ...clavesDe(arriba)])
  return { seVe: (c) => ve.has(c), arriba: { citado: arriba, scripts }, junto }
}

/** Una ruta de adentro del proyecto: de otra no se puede decir que falte. */
const deAdentro = (ruta: string) => !/^([a-z]:|\/)/i.test(ruta) && !ruta.split('/').includes('..')

/**
 * Lo que cita la pregunta y se mira (T-222, D-332): las maquetas y las imágenes por su ruta, los diagramas y dibujos de las secciones
 * citadas y los sitios, con los topes de la propuesta. Lo que pasa del tope de dibujos queda en la cita plegada.
 * `conFaltas`: una imagen que no está en esta PC también va, para decirlo (T-401).
 */
function citadoDe(
  d: DocumentosProyecto,
  conCitas: string[],
  documento: string,
  propio: string,
  diseno: DisenoDelProyecto,
  conFaltas: boolean,
  yaSeVe: (ruta: string, ancla: string) => boolean,
): CitadoAVista {
  const nombres = new Map(conCitas.flatMap((t) => [...nombresDeCosas(t)]))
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
      nombre: nombres.get(claveDeCosa(`diseno/${archivo}`)) ?? nombreDeMaqueta(archivo, diseno.nombres),
      falta: !diseno.archivos.has(archivo.toLowerCase()),
    }))
  const capturas: CitadoAVista['capturas'] = []
  for (const cual of capturasCitadas(textos)) {
    if (capturas.length >= TOPE_CAPTURAS_CITADAS) break
    const esta = d.imagenCitada(cual)
    if (!esta && !(conFaltas && deAdentro(cual))) continue
    const p = esta ?? { ruta: cual, src: null }
    if (capturas.some((x) => claveDeCosa(x.ruta) === claveDeCosa(p.ruta))) continue
    if (plugins.some((x) => x.captura?.ruta === p.ruta)) continue
    // Una captura del juego ya va con las maquetas (T-347).
    if (diseno.juego && /^docs\/diseno\/app-hoy\/[^/]+$/i.test(p.ruta)) continue
    const nombre = nombres.get(claveDeCosa(p.ruta)) ?? p.ruta.split('/').at(-1) ?? p.ruta
    capturas.push({ ruta: p.ruta, src: p.src, nombre })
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

/**
 * Lo que se decide, a la vista (T-161, R-119): el primer documento o sección que cita `Decide:`, entero (hasta el tope
 * de líneas) y en su forma. Una `D-n`, una `Q-n`, un `T-n` o un `R-n` no cuentan (D-325). null si no cita nada.
 */
function seDecideDe(
  d: DocumentosProyecto,
  decide: string,
  documento: string,
  propio: string,
): SeDecideVista | null {
  const c = loQueSeDecide(d.citas(decide, documento, propio))
  if (!c || c.tipo === 'falta') return null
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
    titulo,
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
