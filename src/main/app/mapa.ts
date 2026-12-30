// El Mapa de un proyecto (D-141, D-144, D-145; `modulos/mapa/`): en operación, el camino de pasos de cada frente (su
// ruta o, sin ella, los pasos del método), con lo aprobado sin lugar en la ruta y «Por empezar», que salen de
// `trabajo.md` al leer. Antes del hito 10 o sin frentes, los hitos como camino, con los pasos del actual (D-142).

import { enOrden, queSigue, quieto } from '../../compartido/frentes'
import { comentariosDe, comentariosSinResponder, leerRecomendacion } from '../../compartido/ideas'
import type {
  EstadoHito,
  EstadoPaso,
  FrenteMapa,
  MapaProyecto,
  PasoCamino,
  PreguntaMapa,
  PreguntaNueva,
  TamanoPaso,
} from '../../compartido/puente'
import { conHitos, nombreDelHito, type TipoProyecto } from '../../compartido/tipos-proyecto'
import { MIRAR_QUIETOS_CADA_MS, type PasoSolo, type RevisionSola } from '../core/avance'
import { tieneFramework } from '../core/control'
import { trabajoDelEspacio } from '../core/espacio'
import { leerGuia } from '../core/guia'
import {
  type FrenteLeido,
  frenteDeEstado,
  type HitoLeido,
  leerFrentes,
  leerHitos,
  leerIteraciones,
  leerPasosDeModulo,
  leerPorton,
  nombreDeModulo,
  type PasoLeido,
} from '../core/mapa'
import type { MotivoPaso, PasoMirado } from '../core/repartir'
import {
  iteracionesHechas,
  leerRuta,
  listasDelMapa,
  motivoDeDepende,
  origenDeFrente,
  type PasoRuta,
  soloLoQueNombra,
  textoSinCodigos,
} from '../core/ruta'
import {
  construyeAntes,
  esVistoBueno,
  hitoDelProyecto,
  hitoQueEspera,
  hitosEnCurso,
  pasoAdelantado,
} from '../core/ruta-hito'
import { choquesDeFrentes, leerToca } from '../core/toca'
import { leerTrabajo } from '../core/trabajo'
import { textoPlano } from '../core/visor/lineas'
import { estadoDe as estadoDeRespuesta, leerRespuestaDe } from '../core/visor/respuestas'
import { ordenDeDocumentos } from './documentos'
import { TRABAJO } from './trabajo'
import type { DocumentosProyecto } from './visor'

const ESTADO = 'docs/estado.md'
/** Desde este hito el Mapa son los frentes (D-142). */
const OPERACION = 10

const igual = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0

/** La primera pregunta sin responder que nombra un texto: el paso «Te espera» (MA-2). */
function esperaDe(texto: string, abiertas: ReadonlySet<string>): string | null {
  return [...texto.matchAll(/\bQ-\d+\b/g)].map((m) => m[0]).find((q) => abiertas.has(q)) ?? null
}

/**
 * Lo que frena un paso que nombra una pregunta (T-249): las sin responder, que esperan al usuario, y las respondidas que
 * la IA todavía no procesó, que esperan a la IA (la respuesta puede cambiar el paso o cancelarlo).
 */
interface Esperas {
  abiertas: ReadonlySet<string>
  sinProcesar: ReadonlySet<string>
}

function esperasDe(d: DocumentosProyecto, preguntas: PreguntaNueva[]): Esperas {
  const respondidas = d
    .preguntasLeidas()
    .filter(
      ({ pregunta: q, respuesta }) =>
        estadoDeRespuesta(leerRespuestaDe(respuesta, q.codigo, q.pregunta)) === 'respondida',
    )
  return {
    abiertas: new Set(preguntas.map((q) => q.codigo)),
    sinProcesar: new Set(respondidas.map((x) => x.pregunta.codigo)),
  }
}

/** El documento de un hito tal como lo nombra la tabla, si existe: `04-ux.md` → `docs/04-ux.md`. */
function documentoDe(d: DocumentosProyecto, nombre: string | null): string | null {
  if (!nombre) return null
  for (const r of [`docs/${nombre}`, nombre]) if (d.existe(r)) return r
  return null
}

const MARCA_HITO: Partial<Record<EstadoHito, PasoCamino['marca']>> = {
  completo: 'hecho',
  saltado: 'descartado',
  otro: 'otro',
}
const MARCA_PASO: Partial<Record<EstadoPaso, PasoCamino['marca']>> = {
  hecho: 'hecho',
  saltado: 'descartado',
  otro: 'otro',
}

/**
 * `tipo`: el de la ficha (D-221), que da el nombre del hito 9 (TP-H4). Un espacio y un juego no tienen hitos, aunque su
 * `estado.md` todavía los nombre: en su lugar va su trabajo (D-395) o nada, solo los frentes (D-406).
 */
export function mapaDe(
  d: DocumentosProyecto,
  preguntas: PreguntaNueva[],
  tipo: TipoProyecto = 'app',
): MapaProyecto {
  const estado = d.texto(ESTADO)
  if (estado === null) {
    return { tipo: 'sin-guia', documentos: ordenDeDocumentos(d.rutas()) }
  }
  // Con framework, solo el vocabulario único; con el viejo, las palabras de antes se traducen (core/estados.ts).
  const framework = tieneFramework(d.texto('docs/README.md'))
  const esperas = esperasDe(d, preguntas)
  const guia = leerGuia(estado)
  const leidos: HitoLeido[] = leerHitos(estado, framework)
  const actual = guia?.hito ?? null
  const delActual = leidos.find((h) => h.numero === actual)
  const documento = documentoDe(d, delActual?.documento ?? null)
  const { frentes, porEmpezar, nucleo } = frentesDe(d, estado, preguntas, framework)
  if (!conHitos(tipo))
    return {
      tipo: 'mapa',
      hito: null,
      documento: null,
      hitos: null,
      ...(tipo === 'juego'
        ? { juego: true as const }
        : { espacio: trabajoDelEspacio(leerTrabajo(d.texto(TRABAJO) ?? '').items) }),
      frentes,
      porEmpezar,
      nucleo,
    }
  const caminoHitos = actual === null || actual < OPERACION || frentes.length === 0
  return {
    tipo: 'mapa',
    hito:
      actual === null
        ? null
        : {
            numero: actual,
            nombre: nombreDelHito(actual, tipo, guia?.nombreHito ?? delActual?.nombre ?? ''),
          },
    documento,
    hitos: caminoHitos ? caminoDeHitos(d, leidos, guia, esperas, framework, tipo) : null,
    frentes,
    porEmpezar,
    nucleo,
  }
}

/** Los hitos como camino (D-142, MA-5): el actual con sus pasos (el portón o sus iteraciones) como ramas. */
function caminoDeHitos(
  d: DocumentosProyecto,
  leidos: HitoLeido[],
  guia: ReturnType<typeof leerGuia>,
  esperas: Esperas,
  framework: boolean,
  tipo: TipoProyecto,
): PasoCamino[] {
  const actual = guia?.hito ?? null
  const detalle = [guia?.nombreHito, guia?.estadoHito].filter(Boolean).join(' — ') || null
  const hitos = [...leidos]
  // Sin la tabla (o sin el hito actual en ella), el hito actual igual está en el camino.
  if (actual !== null && !hitos.some((h) => h.numero === actual))
    hitos.push({
      numero: actual,
      nombre: guia?.nombreHito ?? `Hito ${actual}`,
      estadoTexto: 'en curso',
      estado: 'en-curso',
      documento: null,
    })
  return hitos.map((h) => {
    const documento = documentoDe(d, h.documento)
    return {
      texto: nombreDelHito(h.numero, tipo, h.nombre),
      marca: MARCA_HITO[h.estado] ?? 'viene',
      espera: null,
      destino: documento ? { documento, ancla: '' } : null,
      // El actual con sus pasos; otro hito en curso a la vez (el 5 y el 6), con su ruta si la tiene: el avance solo
      // también toma de ella, así que el Mapa la muestra (paso 8 de PA-I12).
      ramas:
        h.numero === actual
          ? pasosDelHito(d, documento, detalle, esperas, framework)
          : h.estado === 'en-curso' && h.numero >= 1 && h.numero < OPERACION
            ? rutaDelHito(d, documento, esperas)
            : [],
    }
  })
}

/** Los pasos de la ruta de un hito que no es el actual (el 6 junto al 5): solo la ruta, sin el portón. */
function rutaDelHito(d: DocumentosProyecto, documento: string | null, esperas: Esperas): PasoCamino[] {
  const texto = documento ? d.texto(documento) : null
  const ruta = texto ? leerRuta(texto) : null
  if (!documento || !ruta) return []
  return ruta.pasos.flatMap((p) =>
    [p, ...p.ramas].map((x) => ({ ...pasoDeRuta(d, x, documento, esperas), ramas: [] })),
  )
}

function pasosDelHito(
  d: DocumentosProyecto,
  documento: string | null,
  detalle: string | null,
  esperas: Esperas,
  framework: boolean,
): PasoCamino[] {
  const texto = documento ? d.texto(documento) : null
  if (!documento || !texto) return []
  // Con ruta (T-165, D-278), el camino del hito es su ruta, como el de un frente; sin ella, el portón o las iteraciones.
  const ruta = leerRuta(texto)
  // El camino de los hitos dibuja un solo nivel debajo del actual: las ramas de un paso van en línea, después de él.
  if (ruta)
    return ruta.pasos.flatMap((p) =>
      [p, ...p.ramas].map((x) => ({ ...pasoDeRuta(d, x, documento, esperas), ramas: [] })),
    )
  const iteraciones = leerIteraciones(texto, detalle, framework)
  const leidos: PasoLeido[] = iteraciones.length > 0 ? iteraciones : leerPorton(texto)
  const porton = d.anclaDeTitulo(documento, 'Portón')
  return leidos.map((p) => {
    const nace = p.codigo ? d.dondeNace(p.codigo, documento) : null
    const ancla = nace?.ancla ?? (p.codigo ? null : porton)
    const objetivo = p.codigo ? p.texto.slice(p.codigo.length).replace(/^\s*—\s*/, '') : p.texto
    return {
      texto: textoSinCodigos(objetivo) || objetivo,
      marca: MARCA_PASO[p.estado] ?? 'viene',
      espera: esperaDe(`${p.texto} ${p.estadoTexto}`, esperas.abiertas),
      destino: nace ? { documento: nace.ruta, ancla: nace.ancla } : ancla ? { documento, ancla } : null,
      ramas: [],
    }
  })
}

/** El estado de un frente en palabras (MA-1): el de su fila de la tabla o, si la tabla no lo nombra, el de sus pasos. */
function estadoDe(fila: FrenteLeido | null, pasos: PasoCamino[]): Pick<FrenteMapa, 'estado' | 'estadoTexto'> {
  if (!fila) {
    const hechos = pasos.length > 0 && pasos.every((p) => p.marca !== 'viene')
    return { estado: hechos ? 'en uso' : 'en curso', estadoTexto: '' }
  }
  const e = fila.estado
  return {
    estado:
      e === 'en curso'
        ? 'en curso'
        : e === 'hecho'
          ? 'en uso'
          : e === 'en pausa'
            ? 'en pausa'
            : e === 'pendiente' || e === 'nueva'
              ? 'sin empezar'
              : 'otro',
    estadoTexto: fila.estadoTexto,
  }
}

/**
 * Los frentes con carpeta: las filas de la tabla «Módulos» que la tienen (la cita la fila o un módulo se llama igual)
 * y después los módulos que la tabla no nombra; el activo (el primero en curso) va primero. Las filas sin carpeta
 * que esperan van a «Por empezar».
 */
function frentesDe(
  d: DocumentosProyecto,
  estado: string,
  preguntas: PreguntaNueva[],
  framework: boolean,
): Pick<Extract<MapaProyecto, { tipo: 'mapa' }>, 'frentes' | 'porEmpezar' | 'nucleo'> {
  const esperas = esperasDe(d, preguntas)
  const modulos = d
    .rutas()
    .filter((r) => frenteDeEstado(r) !== null)
    .sort()
    .map((r) => {
      const carpeta = frenteDeEstado(r) ?? r
      const texto = d.texto(r) ?? ''
      return { ruta: r, carpeta, texto, nombre: nombreDeModulo(texto, carpeta) }
    })
  const usados = new Set<string>()
  const filas = leerFrentes(estado, framework).map((f) => {
    const m = modulos.find(
      (x) =>
        !usados.has(x.carpeta) &&
        (x.carpeta === f.carpeta || igual(x.nombre, f.nombre) || igual(x.carpeta, f.nombre)),
    )
    if (m) usados.add(m.carpeta)
    return { fila: f, modulo: m ?? null }
  })
  const conCarpeta = [
    ...filas.flatMap((x) => (x.modulo ? [{ fila: x.fila as FrenteLeido | null, modulo: x.modulo }] : [])),
    ...modulos.filter((m) => !usados.has(m.carpeta)).map((m) => ({ fila: null, modulo: m })),
  ]
  const esperan = filas
    .filter((x) => !x.modulo && (x.fila.estado === 'pendiente' || x.fila.estado === 'nueva'))
    .map((x) => ({ nombre: x.fila.nombre, trabajo: x.fila.trabajo }))
  const rutas = conCarpeta.map((x) => leerRuta(x.modulo.texto))
  const listas = listasDelMapa(
    conCarpeta.map((x, i) => ({
      nombres: [x.modulo.nombre, x.modulo.carpeta, ...(x.fila ? [x.fila.nombre] : [])],
      ruta: rutas[i] ?? null,
      origen: [...(x.fila?.trabajo ?? []), ...origenDeFrente(x.modulo.texto)],
    })),
    esperan,
    leerTrabajo(d.texto(TRABAJO) ?? '').items,
  )
  const frentes: FrenteMapa[] = conCarpeta.map((x, i) => {
    const ruta = rutas[i] ?? null
    const pasos = ruta
      ? ruta.pasos.map((p) => pasoDeRuta(d, p, x.modulo.ruta, esperas))
      : pasosDelMetodo(d, x.modulo.texto, x.modulo.carpeta, framework)
    const sinCamino = pasos.length === 0
    const fecha = leerGuia(x.modulo.texto)?.actualizado ?? null
    return {
      clave: x.modulo.carpeta,
      nombre: x.fila?.nombre ?? x.modulo.nombre,
      ...estadoDe(x.fila, pasos),
      documento: x.modulo.ruta,
      sinRuta: ruta === null && !sinCamino,
      pasos,
      sinLugar: listas.sinLugar[i] ?? [],
      error: !sinCamino
        ? null
        : x.modulo.texto === ''
          ? `No se puede leer ${x.modulo.ruta}: está vacío o no se pudo abrir.`
          : `${x.modulo.ruta} no tiene camino: le faltan la sección «Ruta» y la tabla «Progreso».`,
      preguntas: [],
      actualizado: fecha,
      toca: leerToca(x.modulo.texto, x.modulo.carpeta)?.rutas ?? null,
      choques: [],
    }
  })
  // Una fila que cita su carpeta y ya empezó, pero su `estado.md` no está (lo borraron o lo movieron, MA-12).
  for (const x of filas) {
    const carpeta = x.fila.carpeta
    if (x.modulo || !carpeta || x.fila.estado === 'pendiente' || x.fila.estado === 'nueva') continue
    const documento = `docs/modulos/${carpeta}/estado.md`
    frentes.push({
      clave: carpeta,
      nombre: x.fila.nombre,
      ...estadoDe(x.fila, []),
      documento,
      sinRuta: false,
      pasos: [],
      sinLugar: [],
      error: `No se encuentra ${documento}, que nombra la tabla «Módulos» de docs/estado.md.`,
      preguntas: [],
      actualizado: null,
      toca: null,
      choques: [],
    })
  }
  const choques = choquesDeFrentes(frentes)
  for (const f of frentes) f.choques = choques.get(f.clave) ?? []
  const activo = frentes.findIndex((f) => f.estado === 'en curso')
  if (activo > 0) frentes.unshift(...frentes.splice(activo, 1))
  // Cada pregunta abierta va a su frente (por el nombre de la tabla o la carpeta), o al que espera; si no, al Núcleo.
  const porEmpezar = {
    ...listas.porEmpezar,
    frentes: listas.porEmpezar.frentes.map((f) => ({ ...f, preguntas: [] as PreguntaMapa[] })),
  }
  const nucleo: PreguntaMapa[] = []
  for (const q of preguntas) {
    const p = { codigo: q.codigo, titulo: q.pregunta, tipo: q.tipo, frena: q.frena }
    const nombre = q.frente
    const destino = nombre
      ? (frentes.find((f) => igual(f.nombre, nombre) || igual(f.clave, nombre)) ??
        porEmpezar.frentes.find((f) => igual(f.nombre, nombre)))
      : undefined
    ;(destino?.preguntas ?? nucleo).push(p)
  }
  // La que espera un paso de este frente se ve también en él, aunque sea de otro: si no, el frente está parado por una
  // pregunta y la tarjeta no lo dice.
  for (const f of frentes)
    for (const paso of enOrden(f.pasos)) {
      const q = paso.marca === 'viene' ? preguntas.find((x) => x.codigo === paso.espera) : undefined
      if (q && !f.preguntas.some((x) => x.codigo === q.codigo))
        f.preguntas.push({ codigo: q.codigo, titulo: q.pregunta, tipo: q.tipo, frena: q.frena })
    }
  return { frentes, porEmpezar, nucleo }
}

function pasoDeRuta(d: DocumentosProyecto, p: PasoRuta, documento: string, esperas: Esperas): PasoCamino {
  // Los códigos de iteración de un frente (`MA-I1`) no están en el índice: su sección es el título que empieza con él.
  const nace = p.iteracion ? d.dondeNace(p.iteracion, documento) : null
  const ancla = p.iteracion && !nace ? d.anclaDeCodigo(documento, p.iteracion) : null
  const espera = p.preguntas.find((q) => esperas.abiertas.has(q)) ?? null
  const procesar = espera ? undefined : p.preguntas.find((q) => esperas.sinProcesar.has(q))
  return {
    texto: p.texto,
    marca: p.marca,
    espera,
    ...(procesar ? { procesar } : {}),
    destino: nace ? { documento: nace.ruta, ancla: nace.ancla } : ancla ? { documento, ancla } : null,
    ...(p.tamano || p.sola || p.depende
      ? { marcas: { tamano: p.tamano, sola: p.sola, ...(p.depende ? { depende: true } : {}) } }
      : {}),
    ...(p.iteracion || p.trabajo[0] ? { codigo: p.iteracion ?? p.trabajo[0] } : {}),
    ramas: p.ramas.map((r) => pasoDeRuta(d, r, documento, esperas)),
  }
}

/** Un frente sin ruta (MA-9): los pasos del método de su tabla «Progreso», cada uno a su documento. */
function pasosDelMetodo(
  d: DocumentosProyecto,
  texto: string,
  carpeta: string,
  framework: boolean,
): PasoCamino[] {
  const base = `docs/modulos/${carpeta}`
  return leerPasosDeModulo(texto, framework).map((p) => {
    const propio = p.documento
      ? [`${base}/${p.documento}`, `docs/${p.documento}`].find((x) => d.existe(x))
      : null
    return {
      texto: textoPlano(p.texto),
      marca: MARCA_PASO[p.estado] ?? 'viene',
      espera: null,
      destino: propio ? { documento: propio, ancla: '' } : null,
      ramas: [],
    }
  })
}

/**
 * Los pasos que el avance solo puede tomar de un proyecto (Frentes, D-178 › 4, D-193): los `[ ]` marcados `sola` con
 * su tamaño (del camino, solo el primero que se puede tomar, D-243; y sus ramas), que no nombran una pregunta sin
 * responder ni una respondida que la IA todavía no procesó (T-249), de los frentes que no están en pausa
 * (también los hechos con algo por hacer), en el orden del Mapa (el frente en curso primero) y de la ruta; después, los `T-n` del Núcleo pendientes con
 * `Tamaño: …, sola`.
 */
export function pasosSolos(
  d: DocumentosProyecto,
  preguntas: PreguntaNueva[],
  proyecto: { ruta: string; nombre: string },
  tipo: TipoProyecto = 'app',
): PasoSolo[] {
  return pasosMirados(d, preguntas, proyecto, tipo).flatMap((x) =>
    x.motivo === null && x.paso.tamano ? [{ ...x.paso, tamano: x.paso.tamano }] : [],
  )
}

/**
 * Todos los pasos sin hacer de un proyecto, en ese mismo orden, cada uno con por qué no se puede tomar o null si se
 * puede (PA-I21). El avance solo se queda con los que se pueden: es la misma cuenta, así la lista nunca dice otra cosa.
 */
export function pasosMirados(
  d: DocumentosProyecto,
  preguntas: PreguntaNueva[],
  proyecto: { ruta: string; nombre: string },
  tipo: TipoProyecto = 'app',
): PasoMirado[] {
  const mapa = mapaDe(d, preguntas, tipo)
  if (mapa.tipo !== 'mapa') return []
  const esperas = esperasDe(d, preguntas)
  const r: PasoMirado[] = []
  const estado = d.texto(ESTADO) ?? ''
  // Antes de operación (T-165): primero los pasos de la ruta del hito en curso, que cuenta como el frente en curso.
  if (conHitos(tipo)) r.push(...pasosDelHitoEnCurso(d, estado, esperas, proyecto))
  const hito = conHitos(tipo) ? hitoDelProyecto(estado) : null
  const trabajos = new Map(leerTrabajo(d.texto(TRABAJO) ?? '').items.map((i) => [i.codigo, i]))
  const hechas = iteracionesDeTodos(d)
  for (const f of mapa.frentes) {
    if (f.error) continue
    const texto = d.texto(f.documento)
    const ruta = texto ? leerRuta(texto) : null
    if (!texto || !ruta) continue
    // Un frente que se adelanta al proyecto no se toma (el control lo marca): su paso espera el hito.
    const adelantado = pasoAdelantado(texto, hito)
    const delFrente: PorQuePaso | null =
      f.estado === 'en pausa'
        ? { motivo: 'pausa' }
        : adelantado
          ? { motivo: 'hito', detalle: `el frente va adelantado (${adelantado})` }
          : null
    const fecha = leerGuia(texto)?.actualizado
    const actualizado = fecha ? new Date(`${fecha}T00:00:00`).getTime() : null
    const depende = queEspera(texto, trabajos, hechas, hito)
    // La ruta va en orden (D-243): del camino solo entra el primer paso que se puede tomar, con sus ramas; si no, lo
    // chico (la calidad, al final) se tomaría antes que lo mediano que tiene que estar hecho primero.
    mirarCamino(
      ruta.pasos,
      (p) =>
        delFrente ??
        porQueNoSePuede(p, p.preguntas, esperas, depende) ??
        (construyeAntes(p, hito)
          ? { motivo: 'hito', detalle: 'construye, y eso empieza en el hito 7' }
          : null),
      (p, porque) =>
        r.push({
          paso: {
            ruta: proyecto.ruta,
            proyecto: proyecto.nombre,
            frente: f.nombre,
            carpeta: f.clave,
            texto: sinLoQueEspera(p),
            tamano: p.tamano,
            linea: p.linea,
            enCurso: f.estado === 'en curso',
            actualizado,
          },
          documento: f.documento,
          codigos: codigosDe(p),
          toca: f.toca,
          motivo: null,
          ...porque,
        }),
    )
  }
  for (const i of nucleoAbierto(d)) {
    const nombra = [...`${i.titulo} ${i.texto}`.matchAll(/\bQ-\d+\b/g)].map((m) => m[0])
    r.push({
      paso: {
        ruta: proyecto.ruta,
        proyecto: proyecto.nombre,
        frente: 'Núcleo',
        carpeta: '',
        texto: i.titulo,
        tamano: i.tamano,
        linea: i.linea + 1,
        enCurso: false,
        actualizado: i.fecha ? new Date(`${i.fecha}T00:00:00`).getTime() : null,
        codigo: i.codigo,
      },
      documento: TRABAJO,
      codigos: [i.codigo],
      toca: null,
      motivo: null,
      ...porQueNoSePuede(i, nombra, esperas),
    })
  }
  return r
}

type PorQuePaso = Pick<PasoMirado, 'detalle'> & { motivo: MotivoPaso }

/** Por qué un paso sin hacer no lo puede tomar el avance solo, por lo que dice su línea; null si puede. */
function porQueNoSePuede(
  p: PasoRuta | { sola: boolean; tamano: TamanoPaso | null },
  nombra: readonly string[],
  e: Esperas,
  /** Qué espera un paso `depende` (`queEspera`); un trabajo del Núcleo no lleva esa marca. */
  depende?: (p: PasoRuta) => PorQuePaso,
): PorQuePaso | null {
  const abierta = nombra.find((q) => e.abiertas.has(q))
  if (abierta) return { motivo: 'pregunta', detalle: abierta }
  const sinProcesar = nombra.find((q) => e.sinProcesar.has(q))
  if (sinProcesar) return { motivo: 'respuesta', detalle: sinProcesar }
  if (!p.sola && 'depende' in p && p.depende) return depende?.(p) ?? { motivo: 'depende' }
  if (!p.tamano) return { motivo: 'sin-tamano' }
  return p.sola ? null : { motivo: 'no-sola' }
}

/**
 * Qué espera cada paso `depende` de una ruta, con el título de los trabajos que nombra y cuáles ya están. Solo dice que
 * ya pasó si todo lo que nombra está y el paso no pide nada más: con otra cosa al lado, eso no lo sabe Iridium.
 */
function queEspera(
  texto: string,
  trabajos: ReadonlyMap<string, { titulo: string; estado: string | null }>,
  /** Las iteraciones de los pasos hechos, de todos los frentes. */
  hechas: ReadonlySet<string>,
  hito: number | null,
): (p: PasoRuta) => PorQuePaso {
  const lineas = texto.split(/\r?\n/)
  return (p) => {
    const dice = motivoDeDepende(lineas[p.linea - 1] ?? '')
    let nombra = 0
    let faltan = 0
    const uno = (que: string, ya: string | null) => {
      nombra++
      if (!ya) faltan++
      return ya ? `${que} (${ya})` : que
    }
    const detalle = dice.replace(/\b(?:T-\d+|[A-Z]{1,3}-I\d+|I-\d+|[Hh]ito\s+\d+)\b/g, (c) => {
      if (/^hito/i.test(c))
        return uno(c, hito !== null && hito >= Number(c.replace(/\D/g, '')) ? 'ya llegó' : null)
      if (!c.startsWith('T-')) return uno(c, hechas.has(c) ? 'ya hecha' : null)
      const t = trabajos.get(c)
      const ya = t?.estado === 'hecho' ? 'ya hecho' : t?.estado === 'descartado' ? 'se descartó' : null
      return uno(t ? `${c} «${t.titulo}»` : c, ya)
    })
    const yaPaso = nombra > 0 && faltan === 0 && soloLoQueNombra(dice)
    return { motivo: yaPaso ? 'ya-paso' : 'depende', ...(detalle ? { detalle } : {}) }
  }
}

/** Las iteraciones de los pasos hechos de todas las rutas: un paso puede esperar una de otro frente. */
function iteracionesDeTodos(d: DocumentosProyecto): Set<string> {
  const r = new Set<string>()
  for (const documento of d.rutas().filter((x) => frenteDeEstado(x) !== null)) {
    const texto = d.texto(documento)
    const ruta = texto ? leerRuta(texto) : null
    if (texto && ruta) for (const c of iteracionesHechas(ruta, texto.split(/\r?\n/))) r.add(c)
  }
  return r
}

/** El texto de un paso; en uno `depende`, sin el paréntesis con lo que espera, que va en su motivo. */
const sinLoQueEspera = (p: PasoRuta) =>
  (p.depende && !p.sola ? p.texto.replace(/\s*\([^()]*\)\s*$/, '') : p.texto) || p.texto

const codigosDe = (p: PasoRuta) => [...p.trabajo, ...(p.iteracion ? [p.iteracion] : [])]

/**
 * Recorre lo que falta de un camino. Los pasos van en orden (D-243): del camino se puede tomar solo el primero, con sus
 * ramas; los que siguen esperan a que esté hecho.
 */
function mirarCamino(
  pasos: readonly PasoRuta[],
  porQueNo: (p: PasoRuta) => PorQuePaso | null,
  sumar: (p: PasoRuta, porque: PorQuePaso | null) => void,
): void {
  let primero: PasoRuta | null = null
  /** `despues`: el paso del camino del que cuelgan espera su turno, y ellas con él. */
  const juntar = (de: readonly PasoRuta[], camino: boolean, despues: PorQuePaso | null) => {
    for (const p of de) {
      let espera = despues
      if (p.marca === 'viene') {
        const porque = porQueNo(p)
        if (camino && !porque) {
          if (primero) espera = { motivo: 'orden', detalle: primero.texto }
          else primero = p
        }
        sumar(p, porque ?? espera)
      }
      juntar(p.ramas, false, espera)
    }
  }
  juntar(pasos, true, null)
}

/**
 * Los documentos de los hitos en curso antes de operación (1 a 9), con su ruta si la tienen. El que la tabla nombra y
 * todavía no existe (el hito recién empezado) va sin ruta, como `docs/<nombre>`: la revisión pide escribirla.
 */
function rutasDeHitos(d: DocumentosProyecto, estado: string) {
  return hitosEnCurso(estado).flatMap((h) => {
    if (!h.documento) return []
    const documento = documentoDe(d, h.documento)
    const texto = documento ? d.texto(documento) : null
    if (!documento || !texto)
      return [{ ...h, documento: documento ?? `docs/${h.documento.replace(/^docs\//, '')}`, ruta: null }]
    return [{ ...h, documento, ruta: leerRuta(texto) }]
  })
}

/**
 * Los pasos que el avance solo puede tomar de la ruta del hito en curso (T-165, D-278): como en un frente, el primero
 * del camino que se puede tomar y sus ramas. Nunca el visto bueno del portón (no va `sola`), ni nada del hito
 * siguiente. La carpeta va vacía: toca los documentos de todos, así que va en la carpeta del proyecto, como el Núcleo.
 */
function pasosDelHitoEnCurso(
  d: DocumentosProyecto,
  estado: string,
  esperas: Esperas,
  proyecto: { ruta: string; nombre: string },
): PasoMirado[] {
  const r: PasoMirado[] = []
  const trabajos = new Map(leerTrabajo(d.texto(TRABAJO) ?? '').items.map((i) => [i.codigo, i]))
  const hechas = iteracionesDeTodos(d)
  for (const h of rutasDeHitos(d, estado)) {
    if (!h.ruta) continue
    const depende = queEspera(d.texto(h.documento) ?? '', trabajos, hechas, hitoDelProyecto(estado))
    mirarCamino(
      h.ruta.pasos,
      // El visto bueno del portón nunca, aunque diga `sola` por error (el control lo marca): es del usuario.
      (p) =>
        esVistoBueno(p.texto) ? { motivo: 'visto-bueno' } : porQueNoSePuede(p, p.preguntas, esperas, depende),
      (p, porque) =>
        r.push({
          paso: {
            ruta: proyecto.ruta,
            proyecto: proyecto.nombre,
            frente: `Hito ${h.numero} — ${h.nombre}`,
            carpeta: '',
            texto: `${sinLoQueEspera(p)} (hito ${h.numero})`,
            tamano: p.tamano,
            linea: p.linea,
            enCurso: true,
            actualizado: null,
            hito: { numero: h.numero, nombre: h.nombre, documento: h.documento, paso: p.texto },
          },
          documento: h.documento,
          codigos: codigosDe(p),
          toca: null,
          motivo: null,
          ...porque,
        }),
    )
  }
  return r
}

/** Los `T-n` del Núcleo (sin frente) que esperan: pendientes o en curso. */
function nucleoAbierto(d: DocumentosProyecto) {
  const texto = d.texto(TRABAJO)
  if (!texto) return []
  return leerTrabajo(texto).items.filter(
    (i) => !i.frente && (i.estado === 'pendiente' || i.estado === 'en curso'),
  )
}

/** Cuántas ideas y cuántos `T-n` del Núcleo entran en una revisión: el resto, en la del día siguiente (sigue siendo chica). */
export const POR_REVISION = 10

/** La línea con que la IA deja evaluada una idea en la revisión (D-193). */
const EVALUADA = /^\s*Evaluada el \d{4}-\d{2}-\d{2}/m

/**
 * Lo que un proyecto tiene para revisar (D-193): las ideas `nueva` sin «Evaluada el …» y los `T-n` del Núcleo que
 * esperan sin `Tamaño:` (hasta `POR_REVISION` de cada uno, los más viejos), los pasos `[ ]` sin tamaño de los frentes
 * que no están en pausa, los frentes sin terminar que no tienen nada por hacer y el trabajo aprobado que la ruta de su
 * frente no nombra. Lo revisado queda escrito en los
 * documentos: no se vuelve a pedir.
 */
export function revisionDe(
  d: DocumentosProyecto,
  proyecto: { ruta: string; nombre: string },
  preguntas: PreguntaNueva[] = [],
  ahora = Date.now(),
  tipo: TipoProyecto = 'app',
): RevisionSola {
  const r: RevisionSola = {
    ruta: proyecto.ruta,
    nombre: proyecto.nombre,
    ideas: [],
    pasos: [],
    nucleo: [],
    sinPasos: [],
    sinLugar: [],
  }
  const trabajo = d.texto(TRABAJO)
  if (trabajo) {
    const { items } = leerTrabajo(trabajo)
    const nuevas = items.filter((i) => i.estado === 'nueva')
    // Los comentarios del usuario sin responder (R-218), en ideas de cualquier estado.
    const comentadas = items
      .filter((i) => comentariosSinResponder(i.texto) > 0)
      .map((i) => ({ codigo: i.codigo, cuantos: comentariosDe(i.texto).length }))
      .slice(0, POR_REVISION)
    if (comentadas.length) r.comentadas = comentadas
    r.ideas = nuevas
      .filter((i) => !EVALUADA.test(i.texto))
      .map((i) => i.codigo)
      .slice(0, POR_REVISION)
    // Las evaluadas antes de que la revisión recomendara (D-383).
    const sin = nuevas
      .filter((i) => EVALUADA.test(i.texto) && leerRecomendacion(i.texto) === null)
      .map((i) => i.codigo)
      .slice(0, POR_REVISION)
    if (sin.length) r.sinRecomendacion = sin
  }
  r.nucleo = nucleoAbierto(d)
    .filter((i) => !i.tamanoTexto)
    .map((i) => i.codigo)
    .slice(0, POR_REVISION)
  const mapa = mapaDe(d, preguntas, tipo)
  if (mapa.tipo !== 'mapa') return r
  // Antes de operación (T-165): el hito en curso sin ruta, y los pasos de su ruta sin tamaño (menos el visto bueno, que
  // no lo toma el avance solo).
  const estado = d.texto(ESTADO) ?? ''
  const hito = conHitos(tipo) ? hitoDelProyecto(estado) : null
  const hitos = conHitos(tipo) ? rutasDeHitos(d, estado) : []
  const sinRuta = hitos.find((h) => !h.ruta)
  r.hitoSinRuta = sinRuta ? `${sinRuta.numero} — ${sinRuta.nombre} (\`${sinRuta.documento}\`)` : null
  for (const h of hitos) {
    if (!h.ruta) continue
    const sinTamano: string[] = []
    const contar = (pasos: PasoRuta[]) => {
      for (const p of pasos) {
        if (p.marca === 'viene' && !p.tamano && !p.preguntas.length && !esVistoBueno(p.texto))
          sinTamano.push(p.texto)
        contar(p.ramas)
      }
    }
    contar(h.ruta.pasos)
    if (sinTamano.length)
      r.pasos.push({ frente: `hito ${h.numero}`, cuantos: sinTamano.length, textos: sinTamano })
  }
  r.llegaron = []
  r.quietos = []
  for (const f of mapa.frentes) {
    if (f.estado === 'en pausa' || f.error) continue
    const texto = d.texto(f.documento)
    const ruta = texto ? leerRuta(texto) : null
    if (!ruta) continue
    let vienen = 0
    const sinTamano: string[] = []
    const llego: string[] = []
    const contar = (pasos: PasoRuta[]) => {
      for (const p of pasos) {
        if (p.marca === 'viene') {
          vienen++
          if (!p.tamano) sinTamano.push(p.texto)
          // Un paso que esperaba que el proyecto llegue a un hito, y ya llegó (o el proyecto está en operación).
          const espera = p.depende ? hitoQueEspera(p.texto) : null
          if (espera !== null && hito !== null && hito >= espera) llego.push(p.texto)
        }
        contar(p.ramas)
      }
    }
    contar(ruta.pasos)
    if (llego.length) r.llegaron.push({ frente: f.nombre, textos: llego })
    if (sinTamano.length) r.pasos.push({ frente: f.nombre, cuantos: sinTamano.length, textos: sinTamano })
    // Quieto sin nada que te espere: que la IA mire si lo que espera ya pasó. Si ningún paso tiene tamaño, ya va arriba.
    const sigue = quieto(f) && vienen > sinTamano.length ? queSigue(f.pasos) : null
    if (sigue)
      r.quietos.push({ frente: f.nombre, texto: sigue.texto, vez: Math.floor(ahora / MIRAR_QUIETOS_CADA_MS) })
    if (f.sinLugar.length) r.sinLugar.push({ frente: f.nombre, codigos: f.sinLugar.map((t) => t.codigo) })
    // Un frente descartado, como uno hecho, no pide pasos (T-255).
    if (!vienen && f.estado !== 'en uso' && !/^descartado\b/i.test(f.estadoTexto)) r.sinPasos.push(f.nombre)
  }
  return r
}
