// Lo que ve el celular (frente Android, D-255 › 3): las respuestas en su formato, armadas con lo mismo que usa la
// pantalla de la PC. Sin rutas: cada proyecto va con su identificador (`idDeProyecto`).

import type { ProgramaEnMarcha } from '../../compartido/avanzando'
import { loQueSeVe, paginaDe } from '../../compartido/captura-juego'
import type {
  AnteriorCelular,
  AppCelular,
  AppDeProyecto,
  ArchivoSinContar,
  AvanceDelProyecto,
  AvisoCelular,
  BorradorCelular,
  CitadoCelular,
  ConversacionCelular,
  DisenoCelular,
  EnColaCelular,
  EntradaCelular,
  FrenteCelular,
  FrentesCelular,
  IdeaCelular,
  IdeaEntera,
  IdeasCelular,
  LeidaCelular,
  LugarCelular,
  LugaresCelular,
  PasoAvanzado,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectoCelular,
  ProyectosCelular,
  SeDecideCelular,
} from '../../compartido/celular'
import { ENTRADAS_CELULAR, ENTRADAS_CELULAR_MAXIMO } from '../../compartido/celular'
import type { MaquetaVista, VistaDiseno } from '../../compartido/diseno'
import { partesDe, tituloDe } from '../../compartido/enlaces'
import { textoEstado } from '../../compartido/estado-tarjeta'
import { fondoCorto } from '../../compartido/fondo'
import {
  EMPEZAR,
  estadoDeFrente,
  HITOS,
  type MapaLeido,
  NUCLEO,
  queSigue,
  type Tarjeta,
  TRABAJO,
  tarjetasDeFrentes,
} from '../../compartido/frentes'
import {
  comentariosDe,
  comentariosSinResponder,
  evaluacionDe,
  type IdeasDeProyecto,
  type IdeaVista,
  marcaDePedido,
  rechazoDe,
  recomendacionDe,
  separarRepetido,
  sinRecomendacion,
} from '../../compartido/ideas'
import { claveChat } from '../../compartido/pestanas-chat'
import {
  type CitadoAVista,
  type ConversacionAnterior,
  type ConversacionLeida,
  type ConversacionProyecto,
  type Entrada,
  esDeCodex,
  type FichaSesion,
  type ListaProyectos,
  type PasoCamino,
  type PendientesProyecto,
  type PendienteVista,
  type RenglonArranqueVista,
  type SeDecideVista,
  type TarjetaProyecto,
  type VistaDeSitio,
} from '../../compartido/puente'
import type { FichaApk } from '../core/apk-proyecto'
import { comienzoDelDia, DIAS_GUARDADOS } from '../core/arranque'
import { idDeProyecto } from '../core/celular'
import { sinCapturasDeCitas, sinCitasDePlugin } from '../core/cita-plugin'
import { mismoProyecto } from '../core/encargos'
import type { AvisoPapelera } from './encargos'

/** Lo que el celular muestra de las preguntas: sin las que están en pausa ni las aprobadas a probar con el uso. */
const seMuestra = (q: PendienteVista) => !q.enPausa && !q.paraProbar

/** Lo que dice la fila debajo del nombre, como la tarjeta (W-2, D-408): el estado y el tipo; sin ficha, nada. */
export const detalleDeTarjeta = textoEstado

/**
 * Lo que el avance solo hizo y hace, para el celular: los pasos que trabajan ahora (`Conversaciones.avanzando`, por
 * proyecto) y lo que anotó el arranque en los últimos 7 días (`Arranque.estado().semana`), con el momento de leerlo.
 */
export interface AvanceParaCelular {
  /** `cuando` es la marca del arranque que abrió esa conversación: la de su renglón. */
  vivos: PasoVivo[]
  renglones: RenglonArranqueVista[]
  ahora: number
  /**
   * Las IA tuyas que trabajan ahora (`Conversaciones.trabajandoTuyas`), una entrada por cada una con su proyecto: el
   * de la carpeta o, en una copia en paralelo, el de la copia (T-240). Sin el avance solo, que va en `vivos`.
   */
  tuyas?: string[]
  /** De esas, las que trabajan en una copia en paralelo y no en el chat del proyecto (T-351). */
  tuyasEnCopias?: string[]
  /** Los proyectos con una IA que terminó su turno y espera lo que dejó corriendo de fondo (T-351). */
  esperan?: string[]
  /** Los programas de los encargos que corren con su IA apagada: no son una IA que trabaja (T-348, T-440). */
  programas?: PasoVivo[]
}

/** Un paso o un encargo que avanza solo ahora. `ruta`: la carpeta de su IA, el proyecto o su copia. */
export interface PasoVivo {
  proyecto: string
  ruta?: string
  paso: string
  cuando: number | null
}

/**
 * Lo que trabaja ahora, para el celular (T-351), con lo mismo que miran la pestaña y la tarjeta de la PC: los pasos que
 * avanzan solos y, aparte porque su IA está apagada, los programas de los encargos y las IA que esperan lo que dejaron
 * de fondo. Los que están en la fila de un turno no se cuentan (T-440).
 */
export function enMarchaParaCelular(
  avanzando: readonly PasoVivo[],
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
): Required<Pick<AvanceParaCelular, 'vivos' | 'esperan' | 'programas'>> {
  const escriben = new Set(fichas.filter((f) => f.estado === 'trabajando').map((f) => claveChat(f.ruta)))
  const quietos = new Map<string, PasoVivo>()
  for (const p of programas)
    if (!escriben.has(claveChat(p.copia)))
      quietos.set(claveChat(p.copia), { proyecto: p.proyecto, ruta: p.copia, paso: p.titulo, cuando: null })
  return {
    vivos: [...avanzando],
    programas: [...quietos.values()],
    esperan: fichas
      .filter((f) => f.estado !== 'trabajando' && !!f.fondo?.length)
      .map((f) => f.deProyecto ?? f.ruta),
  }
}

/** Lo que trabaja en un proyecto además de su conversación (T-351); null si nada. */
export function tambienTrabaja(ruta: string, a: AvanceParaCelular): ConversacionCelular['tambien'] | null {
  const delProyecto = a.vivos.filter((v) => v.proyecto === ruta)
  // El chat del proyecto ya dice que trabaja.
  const avances = delProyecto.filter((v) => v.ruta !== ruta).map((v) => v.paso.trim() || TEXTO_RESPUESTAS)
  const programas = programasEn(ruta, a).map((v) => v.paso.trim())
  const tuyas = (a.tuyasEnCopias ?? []).filter((r) => r === ruta).length
  return avances.length + tuyas + programas.length > 0
    ? { avances, tuyas, ...(programas.length > 0 ? { programas } : {}) }
    : null
}

const programasEn = (ruta: string, a: AvanceParaCelular) =>
  (a.programas ?? []).filter((v) => v.proyecto === ruta)

/** Sin el avance solo (las pruebas viejas, o si no se pudo leer): nada avanza. */
export const SIN_AVANCE: AvanceParaCelular = { vivos: [], renglones: [], ahora: 0 }

/** Lo que el avance hizo con las respuestas de la Bandeja (el arranque del período, o un paso sin texto). */
export const TEXTO_RESPUESTAS = 'Procesar tus respuestas'

/** La marca de la fila: el paso que avanza solo ahora en el proyecto y, si hay más de uno, cuántos más. */
export function avanzaEn(ruta: string, a: AvanceParaCelular): string | null {
  const pasos = a.vivos.filter((v) => v.proyecto === ruta).map((v) => v.paso.trim() || TEXTO_RESPUESTAS)
  const [primero] = pasos
  if (primero === undefined) return null
  return pasos.length === 1 ? primero : `${primero} (y ${pasos.length - 1} más)`
}

/**
 * Lo que el avance solo (o el arranque del período) tomó en un proyecto, el más nuevo primero. Un renglón que todavía
 * figura trabajando se omite si es un paso en curso; si no, el usuario le escribió después y el paso queda como había
 * terminado: hecho o cortado.
 */
function tomadosEn(ruta: string, a: AvanceParaCelular): (PasoAvanzado & { cuando: number })[] {
  const enCurso = new Set(a.vivos.filter((v) => v.proyecto === ruta).map((v) => v.cuando))
  return a.renglones
    .filter((r) => r.resultado === 'arranco' && r.proyecto?.ruta === ruta)
    .filter((r) => !(r.proyecto?.estado === 'trabajando' && enCurso.has(r.cuando)))
    .sort((x, y) => y.cuando - x.cuando)
    .map((r) => {
      const e = r.proyecto?.estado === 'trabajando' ? r.proyecto.ultimo : r.proyecto?.estado
      const preguntas = r.proyecto?.preguntas ?? 0
      return {
        texto: r.avance?.texto.trim() || TEXTO_RESPUESTAS,
        cuando: r.cuando,
        estado: r.agotado ? 'sin-uso' : e === 'error' || e === 'detenida' ? 'cortado' : 'hecho',
        ...(preguntas > 0 ? { preguntas } : {}),
      }
    })
}

/** Avanzó solo en un proyecto: primero lo que trabaja ahora y después lo que tomó hoy. */
export function avanzoEn(ruta: string, a: AvanceParaCelular): PasoAvanzado[] {
  const enCurso: PasoAvanzado[] = a.vivos
    .filter((v) => v.proyecto === ruta)
    .map((v) => ({
      texto: v.paso.trim() || TEXTO_RESPUESTAS,
      cuando: null,
      estado: 'en-curso',
    }))
  const corren: PasoAvanzado[] = programasEn(ruta, a).map((v) => ({
    texto: v.paso.trim(),
    cuando: null,
    estado: 'en-curso',
    programa: true,
  }))
  const hoy = comienzoDelDia(a.ahora)
  return [...enCurso, ...corren, ...tomadosEn(ruta, a).filter((p) => p.cuando >= hoy)]
}

/** Lo que avanzó solo en los 7 días anteriores a hoy (T-320), enteros. */
export function avanzoAntes(ruta: string, a: AvanceParaCelular): PasoAvanzado[] {
  const hoy = comienzoDelDia(a.ahora)
  const desde = comienzoDelDia(a.ahora, DIAS_GUARDADOS)
  return tomadosEn(ruta, a).filter((p) => p.cuando < hoy && p.cuando >= desde)
}

/** Si el avance solo puede trabajar en un proyecto: sigue el framework de ahora y no está archivado. */
export const puedeAvanzar = (t: TarjetaProyecto): boolean =>
  !t.archivado && t.framework !== null && t.framework !== 'viejo'

/** Cuánto tiempo atrás se mira lo que terminó el avance solo, para avisarlo (AN-I3). */
export const AVISOS_PASOS_MS = 24 * 60 * 60 * 1000

/** Lo que le hace falta a `avisosCelular`: lo mismo que ya usa la pantalla. */
export interface ParaAvisos {
  lista: ListaProyectos
  /** Las preguntas de los proyectos que tienen alguna que frena, por su ruta. */
  preguntas: ReadonlyMap<string, PendientesProyecto>
  avance: AvanceParaCelular
  /** Lo que se avisó en la PC de lo que frena la papelera (T-429) o no se puede juntar (E-185). */
  papelera?: readonly AvisoPapelera[]
  /** Las apps de Android de tus proyectos, con su último APK. */
  apps: readonly AppDeProyecto[]
  /** La versión de la app del celular que tiene la PC (AN-I4) y la que tiene instalada el celular, si la dijo. */
  appIridium: AppCelular | null
  instalada: number | null
}

/**
 * Los avisos para el celular (AN-I3, D-360): una pregunta que frena y nadie contestó, los encargos que frena la
 * papelera de la PC (T-429; su id cambia cada vez que la PC lo recuerda, así el celular también lo repite), un paso del avance solo que
 * terminó o se cortó en el último día, y un APK listo (el de un proyecto, o una versión de la app más nueva que la
 * instalada). El celular avisa una vez cada `id`: la primera vez que los ve todos juntos no avisa ninguno.
 */
export function avisosCelular(d: ParaAvisos): AvisoCelular[] {
  const tarjetas = d.lista.tipo === 'lista' ? d.lista.proyectos.filter((t) => !t.archivado) : []
  const avisos: AvisoCelular[] = []
  for (const t of tarjetas) {
    const p = d.preguntas.get(t.ruta)
    if (p?.tipo !== 'ok') continue
    const id = idDeProyecto(t.ruta)
    for (const q of p.pendientes.filter(seMuestra))
      if (q.frena && q.estado !== 'respondida')
        avisos.push({
          id: `pregunta:${id}:${q.codigo}`,
          tipo: 'pregunta',
          titulo: `${t.nombre} te espera`,
          texto: `${q.codigo} — ${q.pregunta}`,
          abre: { tipo: 'pregunta', proyecto: id, codigo: q.codigo },
        })
  }
  for (const p of d.papelera ?? []) {
    const t = tarjetas.find((x) => mismoProyecto(x.ruta, p.proyecto))
    if (!t) continue
    const id = idDeProyecto(t.ruta)
    avisos.push({
      id: `${p.freno ? `freno:${p.freno}` : 'papelera'}:${id}:${p.cuando}`,
      // El celular lo trata como lo que te espera: suena, y tocarlo abre el proyecto.
      tipo: 'pregunta',
      titulo: `${t.nombre} te espera en la PC`,
      texto: `${p.titulo}. ${p.texto}`,
      abre: { tipo: 'proyecto', proyecto: id },
    })
  }
  const deLaLista = new Set(tarjetas.map((t) => t.ruta))
  const desde = d.avance.ahora - AVISOS_PASOS_MS
  for (const r of d.avance.renglones) {
    const pr = r.proyecto
    if (r.resultado !== 'arranco' || !pr || r.agotado || r.cuando < desde || !deLaLista.has(pr.ruta)) continue
    if (pr.estado === 'trabajando') continue
    const id = idDeProyecto(pr.ruta)
    const paso = r.avance?.texto.trim() || TEXTO_RESPUESTAS
    const termino = pr.estado === 'terminada'
    const dejo =
      termino && pr.preguntas > 0
        ? ` · te dejó ${pr.preguntas} ${pr.preguntas === 1 ? 'pregunta' : 'preguntas'}`
        : ''
    avisos.push({
      id: `paso:${id}:${r.cuando}`,
      tipo: 'paso',
      titulo: `${pr.nombre} avanzó solo`,
      texto: `${termino ? 'Terminó' : 'Se cortó'}: ${paso}${dejo}`,
      abre: { tipo: 'proyecto', proyecto: id },
    })
  }
  for (const a of d.apps)
    avisos.push({
      id: `apk:${a.id}:${a.codigo}`,
      tipo: 'apk',
      titulo: `${a.nombre} ${a.version}, lista`,
      texto: 'Tócalo para instalarla desde Apps.',
      abre: { tipo: 'apps' },
    })
  const app = d.appIridium
  if (app && d.instalada !== null && app.codigo > d.instalada)
    avisos.push({
      id: `app:${app.codigo}`,
      tipo: 'apk',
      titulo: `Iridium ${app.version}, lista`,
      texto: 'Tócalo para actualizar la app.',
      abre: { tipo: 'proyectos' },
    })
  return avisos
}

/**
 * El ícono de la ficha para el celular (T-241): lo achica quien arma la respuesta (la PC lo tiene hasta en 512 KB);
 * sin quien lo achique, ninguno.
 */
export type IconoParaCelular = (ruta: string, icono: string) => string | null

/** El lado del ícono en el celular: el logo de la fila mide 40 px; el doble se ve nítido en una pantalla densa. */
export const LADO_ICONO_CELULAR = 96

/** Un ícono que no se puede achicar (SVG, o uno que Electron no lee) viaja tal cual solo hasta este tamaño. */
export const MAX_ICONO_CELULAR = 48 * 1024

/**
 * El ícono de la ficha (`data:`) listo para el celular: una imagen se achica a PNG de `LADO_ICONO_CELULAR`; un SVG, o
 * una que no se pudo achicar, va tal cual si es chica; si no, null (la fila muestra la inicial).
 */
export function iconoAchicado(
  icono: string,
  achicar: (bytes: Buffer, lado: number) => Buffer | null,
): string | null {
  const m = /^data:([^;,]+);base64,(.*)$/s.exec(icono)
  if (!m) return null
  const [, tipo = '', datos = ''] = m
  const bytes = Buffer.from(datos, 'base64')
  if (tipo !== 'image/svg+xml') {
    const chico = achicar(bytes, LADO_ICONO_CELULAR)
    if (chico && chico.length > 0) return `data:image/png;base64,${chico.toString('base64')}`
  }
  return bytes.length <= MAX_ICONO_CELULAR ? icono : null
}

export function proyectoCelular(
  t: TarjetaProyecto,
  a: AvanceParaCelular = SIN_AVANCE,
  icono?: IconoParaCelular,
): ProyectoCelular {
  return {
    id: idDeProyecto(t.ruta),
    nombre: t.nombre,
    inicial: t.inicial,
    estado: t.estado,
    detalle: detalleDeTarjeta(t),
    preguntas: { sinResponder: t.preguntas.sinResponder, frenan: t.preguntas.frenan },
    archivado: t.archivado,
    avanza: avanzaEn(t.ruta, a),
    icono: t.icono && icono ? icono(t.ruta, t.icono) : null,
    trabajando: (a.tuyas ?? []).filter((r) => r === t.ruta).length,
    ...(a.esperan?.includes(t.ruta) || programasEn(t.ruta, a).length > 0 ? { espera: true as const } : {}),
    ...(t.framework === null || t.framework === 'viejo' ? { sinIdeas: true as const } : {}),
  }
}

/** El chat general (T-320): la carpeta Ideas, con su nombre y lo único que se ve de ella, si la IA trabaja. */
export function generalCelular(t: TarjetaProyecto, a: AvanceParaCelular = SIN_AVANCE): ProyectoCelular {
  return {
    ...proyectoCelular(t, a),
    nombre: 'Chat general',
    inicial: 'C',
    estado: null,
    detalle: null,
    preguntas: { sinResponder: 0, frenan: 0 },
    archivado: false,
    avanza: null,
    general: true,
  }
}

/** La app de Android de un proyecto para Apps en el celular (T-236): su fila y su último APK. */
export function appDeProyecto(
  t: TarjetaProyecto,
  apk: { ficha: FichaApk; bytes: number; sha256: string },
  icono?: IconoParaCelular,
): AppDeProyecto {
  return {
    id: idDeProyecto(t.ruta),
    nombre: t.nombre,
    inicial: t.inicial,
    icono: t.icono && icono ? icono(t.ruta, t.icono) : null,
    paquete: apk.ficha.paquete,
    version: apk.ficha.version,
    codigo: apk.ficha.codigo,
    bytes: apk.bytes,
    sha256: apk.sha256,
  }
}

/**
 * Un proyecto por dentro: su fila, el Próximo paso, lo que te espera (sin lo ya procesado ni lo que está en pausa) y
 * lo que avanzó solo hoy y los días anteriores. `avance`: cómo está el avance solo ahí, si se maneja desde el celular.
 */
export function proyectoAbierto(
  t: TarjetaProyecto,
  p: PendientesProyecto,
  a: AvanceParaCelular = SIN_AVANCE,
  icono?: IconoParaCelular,
  avance?: AvanceDelProyecto | null,
  conFrentes = false,
): ProyectoAbierto {
  const pendientes = p.tipo === 'ok' ? p.pendientes : []
  return {
    proyecto: proyectoCelular(t, a, icono),
    proximoPaso: t.hito?.proximoPaso ?? null,
    preguntas: pendientes.filter(seMuestra).map((q) => ({
      codigo: q.codigo,
      pregunta: q.pregunta,
      tipo: q.tipo,
      frena: q.frena,
      estado: q.estado,
      frente: q.frente,
    })),
    avanzo: avanzoEn(t.ruta, a),
    antes: avanzoAntes(t.ruta, a),
    ...(avance ? { avance } : {}),
    ...(conFrentes ? { conFrentes: true as const } : {}),
  }
}

/** El camino sin a qué documento lleva cada paso: el celular no los abre. */
const sinDestino = (pasos: PasoCamino[]): PasoCamino[] =>
  pasos.map((p) => ({ ...p, destino: null, ramas: sinDestino(p.ramas) }))

/** Los frentes de un proyecto para el celular (T-320): las tarjetas de Frentes de la PC, cada una con su camino. */
export function frentesCelular(m: MapaLeido, o: Parameters<typeof tarjetasDeFrentes>[1]): FrentesCelular {
  const base = { pausa: false, pasos: [], teEsperan: [], aprobado: [], nota: null, error: null }
  const uno = (t: Tarjeta): FrenteCelular => {
    if (t.clave === HITOS) {
      const estado = m.hito ? `Hito ${m.hito.numero}${m.hito.nombre ? ` · ${m.hito.nombre}` : ''}` : ''
      return { ...t, ...base, estado, pasos: sinDestino(m.hitos ?? []) }
    }
    if (t.clave === TRABAJO && m.espacio)
      return {
        ...t,
        ...base,
        estado: 'Lo que falta hacer',
        teEsperan: m.nucleo,
        aprobado: [
          ...m.espacio.ahora.map((x) => ({ codigo: x.codigo, titulo: x.titulo, enCurso: true })),
          ...m.espacio.porHacer.map((x) => ({ codigo: x.codigo, titulo: x.titulo, enCurso: false })),
        ],
        nota: m.espacio.ahora.length + m.espacio.porHacer.length > 0 ? null : 'Nada por hacer por ahora.',
      }
    if (t.clave === NUCLEO)
      return {
        ...t,
        ...base,
        estado: 'Lo que no es de ningún frente',
        teEsperan: m.nucleo,
        aprobado: m.porEmpezar.sinFrente,
        // Un juego con algo suelto y ningún frente: en la lista solo está el Núcleo, así que lo dice él (TP-I5).
        ...(m.juego && m.frentes.length + m.porEmpezar.frentes.length === 0
          ? {
              detalle: 'Todavía no hay frentes',
              nota: 'Cuéntale a la IA qué juego quieres hacer: ella abre un frente por cada parte.',
            }
          : {}),
      }
    const f = m.frentes.find((x) => x.clave === t.clave)
    if (!f) {
      const e = m.porEmpezar.frentes.find((x) => `${EMPEZAR}${x.nombre}` === t.clave)
      return {
        ...t,
        ...base,
        estado: 'Por empezar',
        teEsperan: e?.preguntas ?? [],
        aprobado: e?.pasos ?? [],
        nota: e?.pasos.length ? null : 'Los pasos se escriben al empezarlo.',
      }
    }
    const todoHecho = f.pasos.length > 0 && !queSigue(f.pasos) && !f.pasos.some((p) => p.marca === 'otro')
    return {
      ...t,
      ...base,
      // Con la ruta toda hecha no hay paso que tomar: lo aprobado espera su lugar (lo encontró el evaluador de AN-I15).
      motivo:
        t.motivo ??
        (t.grupo === 'activos' && t.avance === null && todoHecho && f.sinLugar.length > 0
          ? 'No avanza sola por ahora: lo aprobado espera que la IA le dé su lugar en la ruta.'
          : null),
      estado: estadoDeFrente(f, m.juego),
      pausa: f.estado === 'en pausa',
      pasos: sinDestino(f.pasos),
      teEsperan: f.preguntas,
      aprobado: f.sinLugar,
      nota: f.sinRuta
        ? 'Todavía sin ruta: la IA la escribe la próxima vez que trabaje en este frente.'
        : todoHecho && f.sinLugar.length === 0
          ? 'Todo hecho por ahora. Lo que venga, la IA lo suma a la ruta.'
          : null,
      error: f.error,
    }
  }
  return { frentes: tarjetasDeFrentes(m, o).map(uno) }
}

/**
 * La grilla de la PC para el celular, en el mismo orden; sin la carpeta de proyectos, vacía. `conGeneral`: la PC ofrece
 * la conversación, así que va también el chat general, si está su carpeta (T-320).
 */
export function proyectosCelular(
  lista: ListaProyectos,
  a: AvanceParaCelular = SIN_AVANCE,
  icono?: IconoParaCelular,
  conGeneral = false,
): ProyectosCelular {
  const ideas = conGeneral ? lista.iridium.ideas : null
  return {
    proyectos: lista.tipo === 'lista' ? lista.proyectos.map((t) => proyectoCelular(t, a, icono)) : [],
    ...(ideas ? { general: generalCelular(ideas, a) } : {}),
  }
}

const IMAGEN_DEL_PROYECTO = /<img\b[^>]*\sdata-ruta="([^"]*)"[^>]*>/g

function lugarParaVer(img: string, ruta: string, texto: string): string {
  const v = /\?v=(\d+)"/.exec(img)?.[1] ?? '0'
  return `<span data-ver="${ruta}" data-v="${v}">${texto}</span>`
}

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }

const RUTA_DE_CITA =
  /(<a\b[^>]*\sdata-plugin="[^"]*"[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>)\s*\(\s*<code>(?:<a\b[^>]*>)?([^<]+)(?:<\/a>)?<\/code>\s*\)/g

/** Si una ruta nombrada (desde la raíz o desde `docs/`) está entre las imágenes que ya se ven. */
const entreLasQueSeVen = (rutas: readonly string[]) => {
  const vistas = new Set(rutas.map((r) => r.toLowerCase()))
  return (ruta: string) => [ruta, `docs/${ruta}`].some((r) => vistas.has(r.trim().toLowerCase()))
}

/** Sin la ruta de la captura de una cita de un plugin, si la captura se ve (T-369): en el celular es un resto. */
const sinRutasDeCitas = (html: string, seVe: (ruta: string) => boolean): string =>
  html.replace(RUTA_DE_CITA, (todo, cita: string, ruta: string) => (seVe(ruta) ? cita : todo))

/**
 * El texto de la IA para el celular (T-320). En un proyecto con framework, la PC escribe todos sus enlaces con
 * `href="#"` y los abre la ventana: acá un sitio (`data-externo`) recupera su dirección, y lo que lleva a un documento,
 * un código o un archivo queda como texto, porque el celular todavía no los abre. Una imagen o una maqueta del proyecto
 * (T-322) deja su lugar (`data-ver`, y `data-v` para que una rehecha se vea nueva): la app se la pide a la PC. Una app
 * de antes no ve nada en el lugar de lo que nombra un renglón, y «Imagen: …» en el de una imagen del mensaje.
 */
export const htmlParaCelular = (html: string): string =>
  sinRutasDeCitas(html, entreLasQueSeVen([...html.matchAll(IMAGEN_DEL_PROYECTO)].map((m) => m[1] ?? '')))
    .replace(/<span class="mirar-chat(?: en-plugin)?">([\s\S]*?)<\/span>/g, (_, imagenes: string) => {
      const lugares = [...imagenes.matchAll(IMAGEN_DEL_PROYECTO)].map((m) =>
        lugarParaVer(m[0], m[1] ?? '', ''),
      )
      return `<span class="mirar-chat">${lugares.join('')}</span>`
    })
    // Un script se corre en la PC (T-401): acá, su nombre.
    .replace(
      /<span class="corre-chat"><button\b[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]*)<\/button>(?:<span[^>]*>[^<]*<\/span>)?<\/span>/g,
      (_, nombre: string) => `<span class="corre-chat"> ${nombre} · Esto se hace en la PC</span>`,
    )
    .replace(IMAGEN_DEL_PROYECTO, (img, ruta: string) => lugarParaVer(img, ruta, `Imagen: ${ruta}`))
    .replace(/<a\b((?=[^>]*\shref="#")[^>]*)>([\s\S]*?)<\/a>/g, (_, datos: string, texto: string) => {
      const sitio = /\sdata-externo="(https?:[^"]*)"/i.exec(datos)?.[1]
      return sitio ? `<a href="${sitio}">${texto}</a>` : texto
    })

/** El HTML seguro del contexto (el de la Bandeja de la PC) en texto: los párrafos y las listas, en renglones. */
export function textoPlano(html: string): string {
  return html
    .replace(
      /<ol(?:\s+start="(\d+)")?[^>]*>([\s\S]*?)<\/ol>/gi,
      (_, desde: string | undefined, items: string) => {
        let n = Number(desde ?? 1)
        return items.replace(/<li[^>]*>/gi, () => `${n++}. `)
      },
    )
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>\s*/gi, '\n')
    .replace(/<\/(p|div|h\d|pre|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTIDADES[e] ?? '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Hasta cuántas letras de lo que se aprueba van al celular (T-161): lo demás se lee en la PC. */
export const TOPE_SE_DECIDE_CELULAR = 6000

/**
 * Lo que se aprueba, para el celular (T-161): el texto de la sección o el documento que cita `Decide:`, con las filas
 * de una tabla en renglones y un diagrama como «se ve en la PC». Nada si la pregunta no cita ninguno.
 */
export const seDecideCelular = (q: PendienteVista): SeDecideCelular | null =>
  q.seDecide && seccionCelular(q.seDecide)

function seccionCelular(s: SeDecideVista): SeDecideCelular {
  const html = s.html
    .replace(
      /<pre[^>]*>\s*<code[^>]*language-mermaid[^>]*>[\s\S]*?<\/code>\s*<\/pre>/gi,
      '<p>(Un diagrama: se ve en la PC.)</p>',
    )
    .replace(/<\/t[hd]>\s*<t[hd][^>]*>/gi, ' · ')
    .replace(/<\/tr>/gi, '\n')
  let texto = textoPlano(html)
  let cortado = s.cortado
  if (texto.length > TOPE_SE_DECIDE_CELULAR) {
    texto = `${texto.slice(0, TOPE_SE_DECIDE_CELULAR).replace(/\s+\S*$/, '')}…`
    cortado = true
  }
  return { titulo: s.titulo, etiqueta: s.etiqueta, texto, cortado }
}

/** Una casilla en texto: sin las marcas de Markdown que se verían como símbolos. */
export function sinMarcas(texto: string): string {
  return sinCitasDePlugin(texto)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim()
}

function borradorCelular(q: PendienteVista): BorradorCelular {
  const b = q.borrador
  return { opcion: b.opcion, otro: b.otro, nota: b.nota, marcas: b.marcas, notas: b.notas }
}

/** Las vistas previas de los sitios citados que la PC ya tiene, por su dirección (T-250). */
export type VistasParaCelular = ReadonlyMap<string, VistaDeSitio>

/**
 * Lo citado a la vista de una pregunta, para el celular (T-250): las maquetas por su nombre y los sitios con la vista
 * previa que haya; nada si no cita nada que se mire. Los diagramas y dibujos quedan para la PC.
 */
export function citadoCelular(q: PendienteVista, vistas: VistasParaCelular): CitadoCelular | null {
  if (!q.citado) return null
  // Todo junto, también lo de cada casilla y cada opción: una app de antes no sabe ponerlo en su lugar (T-401).
  const de = [q.citado, ...[...(q.junto?.puntos ?? []), ...(q.junto?.opciones ?? [])].map((x) => x.citado)]
  const porClave = <T>(xs: T[], clave: (x: T) => string) => [
    ...new Map(xs.map((x) => [clave(x), x] as const)).values(),
  ]
  const c = {
    maquetas: porClave(
      de.flatMap((x) => x.maquetas),
      (m) => m.archivo.toLowerCase(),
    ),
    sitios: porClave(
      de.flatMap((x) => x.sitios),
      (s) => s.url,
    ),
  }
  // Lo de un plugin, solo su captura: el plugin se abre en la PC (T-369).
  const capturas = [
    ...new Set(
      de
        .flatMap((x) => [...x.plugins.flatMap((p) => p.captura ?? []), ...x.capturas])
        .filter((x) => x.src !== null)
        .map((x) => x.ruta),
    ),
  ]
  if (c.maquetas.length + capturas.length + c.sitios.length === 0) return null
  return {
    maquetas: c.maquetas.map((m) => ({
      nombre: m.nombre,
      falta: m.falta,
      ...(m.falta ? {} : { archivo: m.archivo }),
    })),
    ...(capturas.length > 0 ? { capturas } : {}),
    sitios: c.sitios.map((s) => {
      const v = vistas.get(s.url)
      if (v?.tipo !== 'ok') return { url: s.url, sitio: s.sitio, ...(s.nombre ? { titulo: s.nombre } : {}) }
      return {
        url: s.url,
        sitio: v.sitio || s.sitio,
        titulo: s.nombre ?? v.titulo,
        ...(v.descripcion ? { descripcion: v.descripcion } : {}),
        ...(v.imagen ? { imagen: v.imagen } : {}),
      }
    }),
  }
}

function lugarCelular(c: CitadoAVista, scripts: readonly { nombre: string }[]): LugarCelular {
  return {
    maquetas: c.maquetas.map((m) => ({
      nombre: m.nombre,
      archivo: m.archivo,
      ...(m.falta ? { falta: true as const } : {}),
    })),
    capturas: [
      ...c.plugins.flatMap((p) => (p.captura ? [{ ruta: p.captura.ruta, nombre: p.nombre }] : [])),
      ...c.capturas.map((x) => ({
        ruta: x.ruta,
        nombre: x.nombre,
        ...(x.src === null ? { falta: true as const } : {}),
        ...(x.sinPie ? { sinPie: true as const } : {}),
      })),
    ],
    sitios: c.sitios.map((s) => s.url),
    scripts: scripts.map((s) => s.nombre),
    ...(c.secciones ? { secciones: c.secciones.map(seccionCelular) } : {}),
    ...(c.faltan ? { faltan: c.faltan } : {}),
  }
}

/** Cada cosa en su lugar, para el celular (T-401); null en una pregunta de antes, que se ve con `citado` (D-491). */
export function lugaresCelular(q: PendienteVista): LugaresCelular | null {
  if (!q.aProposito) return null
  return {
    arriba: lugarCelular(q.citado, q.scripts),
    puntos: q.junto.puntos.map((x) => lugarCelular(x.citado, x.scripts)),
    opciones: q.junto.opciones.map((x) => lugarCelular(x.citado, x.scripts)),
  }
}

/** Las direcciones de los sitios que citan las preguntas que ve el celular, sin repetir (T-250). */
export function sitiosDePreguntas(ps: PendientesProyecto[]): string[] {
  const urls = new Set<string>()
  for (const p of ps)
    if (p.tipo === 'ok')
      for (const q of p.pendientes.filter(seMuestra))
        for (const c of [
          q.citado,
          ...[...(q.junto?.puntos ?? []), ...(q.junto?.opciones ?? [])].map((x) => x.citado),
        ])
          for (const s of c?.sitios ?? []) urls.add(s.url)
  return [...urls]
}

/** Cuánto del archivo que no cuenta viaja al celular (T-338). */
export const TOPE_SIN_CONTAR_CELULAR = 6000

/** El archivo de respuesta que no cuenta (T-338), con los motivos que dice la PC; null si no hay. */
export function sinContarCelular({ sinContar, paraProbar }: PendienteVista): ArchivoSinContar | null {
  // El de una aprobada provisionalmente que la IA ya procesó es de ella: se contesta como siempre (D-230).
  if (!sinContar || paraProbar) return null
  const texto = sinContar.texto.trim()
  const porQue = sinContar.deOtra
    ? 'el título del archivo no coincide con esta pregunta'
    : texto === ''
      ? 'el archivo está vacío'
      : 'al archivo le falta lo que se contesta'
  return texto.length > TOPE_SIN_CONTAR_CELULAR
    ? { porQue, texto: `${texto.slice(0, TOPE_SIN_CONTAR_CELULAR)}…`, cortado: true }
    : { porQue, texto }
}

/** Una pregunta entera para contestarla en el celular. */
export function preguntaEntera(
  t: TarjetaProyecto,
  q: PendienteVista,
  vistas: VistasParaCelular = new Map(),
): PreguntaEntera {
  const citado = citadoCelular(q, vistas)
  const seDecide = seDecideCelular(q)
  const sinContar = sinContarCelular(q)
  const lugares = lugaresCelular(q)
  const seVe = entreLasQueSeVen(citado?.capturas ?? [])
  return {
    codigo: q.codigo,
    pregunta: q.pregunta,
    tipo: q.tipo,
    frena: q.frena,
    estado: q.estado,
    frente: q.frente,
    proyecto: { id: idDeProyecto(t.ruta), nombre: t.nombre },
    contexto: textoPlano(sinRutasDeCitas(q.contextoHtml, seVe)),
    ...(q.decideHtml ? { decide: textoPlano(sinRutasDeCitas(q.decideHtml, seVe)) } : {}),
    opciones: q.opciones.map((o) => ({
      letra: o.letra,
      texto: o.texto,
      recomendada: o.recomendada,
      ...(o.cambia ? { cambia: o.cambia } : {}),
    })),
    puntos: q.puntos.map((p) => sinMarcas(sinCapturasDeCitas(p, seVe))),
    borrador: borradorCelular(q),
    huella: q.huella,
    provisional: q.provisional,
    ...(seDecide ? { seDecide } : {}),
    ...(citado ? { citado } : {}),
    ...(lugares ? { lugares } : {}),
    ...(q.borrador.imagenes?.length ? { imagenes: q.borrador.imagenes.length } : {}),
    ...(sinContar ? { sinContar } : {}),
  }
}

/** Las preguntas de un proyecto que muestra el celular, enteras; ninguna si no se pudieron leer. */
export function preguntasEnteras(
  t: TarjetaProyecto,
  p: PendientesProyecto,
  vistas: VistasParaCelular = new Map(),
): PreguntaEntera[] {
  return p.tipo === 'ok' ? p.pendientes.filter(seMuestra).map((q) => preguntaEntera(t, q, vistas)) : []
}

/**
 * El orden de la Bandeja del celular (`movil-bandeja`): primero las que frenan, después las sin responder (y las a
 * medias), y al final las respondidas sin procesar; en cada grupo, en el orden de la grilla y por número.
 */
export function ordenBandeja(qs: PreguntaEntera[]): PreguntaEntera[] {
  const grupo = (q: PreguntaEntera) => (q.estado === 'respondida' ? 2 : q.frena ? 0 : 1)
  return qs
    .map((q, i) => ({ q, i }))
    .sort((a, b) => grupo(a.q) - grupo(b.q) || a.i - b.i)
    .map((x) => x.q)
}

/** En la lista (T-320): lo que recomienda la IA y si respondió tu comentario, como en el renglón de la PC. */
function senalesDe(i: IdeaVista): Pick<IdeaCelular, 'conviene' | 'comentada'> {
  const r = recomendacionDe(i)
  const comentada =
    i.estado === 'hecha' || comentariosDe(i.texto).length === 0
      ? null
      : comentariosSinResponder(i.texto) > 0
        ? ('espera' as const)
        : ('respondida' as const)
  return { ...(r ? { conviene: r.que } : {}), ...(comentada ? { comentada } : {}) }
}

/** Una idea entera (T-320), lo mismo que muestra la PC al abrirla: `nota` es la del usuario (`docs/ideas/T-n.md`). */
export function ideaEntera(i: IdeaVista, nota: string, imagenes: Record<string, string> = {}): IdeaEntera {
  const suya = i.de === 'usuario'
  return {
    codigo: i.codigo,
    titulo: i.titulo,
    de: i.de,
    marca: i.de === 'pedido' ? marcaDePedido(i) : null,
    estado: i.estado,
    fecha: i.fecha,
    texto: (suya ? separarRepetido(i.titulo, nota).resto : sinRecomendacion(i.texto)).trim(),
    imagenes,
    recomendacion: recomendacionDe(i),
    evaluacion: suya && i.estado === 'sin-evaluar' ? evaluacionDe(i.texto) : null,
    motivo: rechazoDe(i.texto)?.motivo ?? '',
    comentarios: comentariosDe(i.texto),
  }
}

/** Las ideas de un lugar como las lista el celular, en el orden de Ideas de la PC (las más nuevas primero). */
export function ideasCelular(r: IdeasDeProyecto): IdeasCelular {
  if (r.tipo === 'sin-framework') return { ideas: [], sinFramework: true }
  if (r.tipo === 'error') throw new Error(r.mensaje)
  const ideas: IdeaCelular[] = r.ideas.map((i) => ({
    codigo: i.codigo,
    titulo: i.titulo,
    // Un pedido a Iridium (D-374) se ve en el celular como una idea de la IA: la app del celular no sabe de pedidos.
    de: i.de === 'pedido' ? 'IA' : i.de,
    estado: i.estado,
    fecha: i.fecha,
    sitio: null,
    ...senalesDe(i),
  }))
  // Los enlaces por ver viven en Enlaces (D-377): van con las ideas, por su fecha, como «para revisar».
  for (const e of r.enlaces?.lista ?? [])
    if (e.estado === 'por-ver')
      ideas.push({
        codigo: e.id,
        titulo: tituloDe(e),
        de: 'enlace',
        estado: 'sin-evaluar',
        fecha: e.anotado.slice(0, 10),
        sitio: partesDe(e.url).sitio,
      })
  ideas.sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''))
  return { ideas, sinFramework: false }
}

/**
 * Una entrada de la conversación como la ve el celular (T-267); null, las que no se muestran ahí (el control de
 * Iridium y el aviso de lo que llegó, que son de la PC). `ultima`: es la última y la IA trabaja (su paso, en vivo).
 */
export function entradaCelular(e: Entrada, ultima: boolean): EntradaCelular | null {
  switch (e.tipo) {
    case 'usuario': {
      const adj = e.adjuntos ?? []
      return {
        tipo: 'yo',
        id: e.id,
        texto: e.texto,
        cuando: e.cuando,
        fotos: adj.filter((a) => a.tipo === 'foto').length,
        archivos: adj.filter((a) => a.tipo !== 'foto').length,
      }
    }
    case 'ia':
      return {
        tipo: 'ia',
        id: e.id,
        texto: textoPlano(e.html),
        html: htmlParaCelular(e.html),
        cuando: e.cuando,
        ...(e.final ? { final: true as const } : {}),
      }
    case 'herramienta':
      // Lo que dice mientras lo hace («Usando la consola») solo en el paso en vivo; terminado, lo que hizo.
      return {
        tipo: 'paso',
        id: e.id,
        accion: (ultima && e.ahora) || e.accion,
        objeto: e.objeto,
        vivo: ultima,
      }
    case 'aviso':
      return { tipo: 'aviso', id: e.id, texto: e.texto, error: e.clase === 'error', clase: e.clase }
    case 'desperto':
      return { tipo: 'aviso', id: e.id, texto: e.texto, error: false, clase: 'iridium', cuando: e.cuando }
    case 'sin-sesion':
      return {
        tipo: 'aviso',
        id: e.id,
        texto: 'La IA no tiene la sesión iniciada en la PC: iníciala en Iridium y vuelve a mandarlo.',
        error: true,
      }
    case 'uso-agotado':
      return {
        tipo: 'aviso',
        id: e.id,
        texto: e.libera
          ? `Se terminó el uso${e.codex ? ' de Codex' : ''}: vuelve a las ${horaCorta(e.libera)}.`
          : `Se terminó el uso${e.codex ? ' de Codex' : ''}.`,
        error: true,
      }
    case 'preguntas':
      return {
        tipo: 'preguntas',
        id: e.id,
        preguntas: e.preguntas.map((q) => ({ codigo: q.codigo, pregunta: q.pregunta })),
      }
    default:
      return null
  }
}

/** «14:31», en la hora de la PC. */
function horaCorta(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * Desde qué entrada va al celular (T-350): un turno cortado al medio contaba mal sus comandos y perdía lo que se leía,
 * así que empieza en el mensaje que lo abrió.
 */
function desdeCual(todas: readonly Entrada[]): number {
  const corte = Math.max(0, todas.length - ENTRADAS_CELULAR)
  const inicio = todas.findLastIndex((e, i) => i <= corte && (e.tipo === 'usuario' || e.tipo === 'desperto'))
  return Math.max(0, inicio, todas.length - ENTRADAS_CELULAR_MAXIMO)
}

/**
 * La conversación de un proyecto para el celular (T-267): cómo está (trabajando desde tu último mensaje, terminada o
 * con error), las últimas entradas y lo que el celular dejó en cola.
 */
export function conversacionCelular(
  proyecto: ProyectoCelular,
  c: ConversacionProyecto,
  cola: readonly EnColaCelular[],
  colaFrenada: boolean,
  extra: Pick<ConversacionCelular, 'ia' | 'uso' | 'frente' | 'tambien'> = {},
): ConversacionCelular {
  const trabaja = c.ficha?.estado === 'trabajando'
  const estado: ConversacionCelular['estado'] = trabaja
    ? 'trabajando'
    : c.ficha?.estado === 'error'
      ? 'error'
      : c.id === null && c.entradas.length === 0
        ? 'nada'
        : 'terminada'
  const todas = c.entradas
  const desde = desdeCual(todas)
  const entradas = todas
    .slice(desde)
    .map((e, i, xs) => entradaCelular(e, trabaja && i === xs.length - 1))
    .filter((e): e is EntradaCelular => e !== null)
  let ultimoTuyo: number | null = null
  for (const e of todas)
    if ((e.tipo === 'usuario' || e.tipo === 'desperto') && e.cuando !== null) ultimoTuyo = e.cuando
  return {
    proyecto,
    estado,
    desde: trabaja ? ultimoTuyo : null,
    modificada: c.modificada,
    tokens: c.contexto?.usados ?? null,
    quien: esDeCodex(c.id) ? 'Codex' : 'Claude',
    entradas,
    hayAnteriores: c.anteriores > 0 || desde > 0,
    cola: [...cola],
    colaFrenada: colaFrenada && cola.length > 0,
    // En la copia de un frente se sigue su conversación: una nueva es del proyecto.
    puedeNueva: !extra.frente,
    ...(!trabaja && c.ficha?.fondo?.length ? { fondo: fondoCorto(c.ficha.fondo) } : {}),
    ...extra,
  }
}

/**
 * Las conversaciones guardadas del proyecto para el reloj del celular (T-267), la más nueva primero; `actual`, la que
 * el celular ve ahora (la de la ventana), que al tocarla vuelve a ella.
 */
export function anterioresCelular(
  lista: readonly ConversacionAnterior[],
  actual: string | null,
): AnteriorCelular[] {
  return lista.map((c) => ({
    id: c.id,
    titulo: c.titulo,
    modificada: c.modificada,
    sola: c.sola === true,
    paralelo: c.paralelo ?? null,
    trabajando: c.trabajando === true,
    actual: c.id === actual,
  }))
}

/** Otra conversación del proyecto para leerla en el celular (T-267): sus últimas entradas, nada en vivo. */
export function leidaCelular(l: ConversacionLeida, seSigue = false): LeidaCelular {
  const desde = desdeCual(l.entradas)
  return {
    id: l.id,
    titulo: l.titulo ?? 'Conversación sin título',
    modificada: l.modificada,
    quien: esDeCodex(l.id) ? 'Codex' : 'Claude',
    entradas: l.entradas
      .slice(desde)
      .map((e) => entradaCelular(e, false))
      .filter((e): e is EntradaCelular => e !== null),
    hayAnteriores: desde > 0,
    paralelo: l.deCopia ?? null,
    seSigue: seSigue && !l.deCopia,
  }
}

/** Si una maqueta es de celular (dibuja teléfonos): por su archivo o su nombre. Solo cambia la forma de su miniatura. */
export function esDeCelular(m: { archivo: string; nombre: string }): boolean {
  return /m[oó]vil|celular|tel[eé]fono|android|iphone/i.test(`${m.archivo} ${m.nombre}`)
}

/**
 * Las maquetas de un proyecto para el celular (T-274, `movil-proyecto` › Diseño): por sección, como Diseño de la PC,
 * cada una con si ya está en la app y sus versiones. Sin el Sistema, las direcciones ni la papelera: eso sigue en la PC.
 */
export function disenoCelular(v: VistaDiseno): DisenoCelular {
  if (v.tipo !== 'diseno') return { tipo: 'sin-diseno' }
  const maqueta = (m: MaquetaVista) => ({
    archivo: m.archivo,
    nombre: m.nombre,
    enLaApp: m.enLaApp,
    rota: m.rota,
    alta: esDeCelular(m),
    versiones: m.versiones.map((x) => ({ archivo: x.archivo, letra: x.letra, descripcion: x.descripcion })),
  })
  return {
    tipo: 'diseno',
    grupos: v.grupos
      .map((g) => ({ seccion: g.seccion, maquetas: g.maquetas.map(maqueta) }))
      .filter((g) => g.maquetas.length > 0),
  }
}

/** La maqueta (o una de sus versiones) de ese archivo con su huella, para dibujarla; null si no está o está rota. */
export function maquetaDeArchivo(
  v: VistaDiseno,
  archivo: string,
): { archivo: string; huella: string } | null {
  if (v.tipo !== 'diseno') return null
  // Sin mirar las mayúsculas: una pregunta puede citarla distinto de como se llama el archivo.
  const buscado = archivo.toLowerCase()
  for (const g of v.grupos)
    for (const m of g.maquetas)
      for (const x of [m, ...m.versiones])
        if (x.archivo.toLowerCase() === buscado)
          return x.rota
            ? null
            : { archivo: x.captura === undefined ? x.archivo : paginaDe(loQueSeVe(x)), huella: x.huella }
        // La captura del juego citada por su nombre, aunque todavía no mande (T-347).
        else if (x.captura?.archivo.toLowerCase() === buscado)
          return { archivo: paginaDe(x.captura.archivo), huella: x.huella }
  return null
}
