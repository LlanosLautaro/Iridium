// Lo que se lee del camino de un frente, sin la interfaz (D-181): para la sección Frentes, el celular (T-320) y sus pruebas.
import type { EstadoIA } from './estado-ia'
import type {
  AjusteAvance,
  AvanceApagado,
  CopiaParalelo,
  FichaSesion,
  FrenteMapa,
  MapaProyecto,
  PasoCamino,
  TamanoPaso,
} from './puente'

/** Todos los pasos de un camino, con sus ramas, en el orden en que se leen. */
export const enOrden = (pasos: PasoCamino[]): PasoCamino[] => pasos.flatMap((p) => [p, ...enOrden(p.ramas)])

/** Sin una pregunta que lo frene: ni sin responder ni con la respuesta sin procesar (T-249). */
const libre = (p: PasoCamino) => p.espera === null && !p.procesar

/**
 * Lo que sigue (FS-6): el primero sin hacer que la IA puede hacer; si no hay, el que te espera; después, uno que
 * `depende` de otra cosa (así no tapa tu pregunta); si no queda nada, null.
 */
export function queSigue(pasos: PasoCamino[]): PasoCamino | null {
  const vienen = enOrden(pasos).filter((p) => p.marca === 'viene')
  return (
    vienen.find((p) => libre(p) && !p.marcas?.depende) ?? vienen.find((p) => !libre(p)) ?? vienen[0] ?? null
  )
}

/**
 * Un frente quieto: le queda algo por hacer, pero la IA no puede tomar nada sola y tampoco hay una pregunta que te
 * espere (ni una respuesta por procesar). Lo que espera está escrito en palabras, y solo leyéndolo se sabe si ya pasó.
 */
export function quieto(f: FrenteMapa): boolean {
  if (f.error || f.estado === 'en pausa' || f.preguntas.length > 0) return false
  const vienen = enOrden(f.pasos).filter((p) => p.marca === 'viene')
  return vienen.length > 0 && vienen.every((p) => libre(p) && !(p.marcas?.sola && p.marcas.tamano))
}

/**
 * Si el avance solo va a tomar algo de este camino (D-181 › 4): un paso que viene, `sola`, con un tamaño de los que
 * permite Ajustes y sin una pregunta que lo frene; como el motor (`pasosSolos`), que sin tamaño no lo toma.
 */
export function tieneParaSola(pasos: PasoCamino[], tamanos: readonly TamanoPaso[]): boolean {
  const puede = (p: PasoCamino) => p.marca === 'viene' && libre(p) && !!p.marcas?.sola && !!p.marcas.tamano
  const permitido = (p: PasoCamino) => puede(p) && tamanos.includes(p.marcas?.tamano as TamanoPaso)
  // Del camino, el motor solo ofrece el primero que se puede tomar, con sus ramas (D-243); las ramas de los de antes
  // también entran.
  for (const p of pasos) {
    if (enOrden(p.ramas).some(permitido)) return true
    if (puede(p)) return permitido(p)
  }
  return false
}

/**
 * Lo que dice el robot de un frente (D-181 › 4): `sola` si el avance solo va a tomar algo de él (prendido en Ajustes, en
 * el proyecto y en el frente, con un paso `sola` de un tamaño que Ajustes deja tomar), `apagada` si el usuario lo apagó
 * en ese frente; si no, null.
 */
export function avanceDelFrente(
  f: FrenteMapa,
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): 'sola' | 'apagada' | null {
  // Un frente hecho entra si le queda algo por hacer (D-193).
  if (f.error || (f.estado === 'en uso' && !queSigue(f.pasos))) return null
  if (apagados.frentes.some((x) => x.ruta === ruta && x.carpeta === f.clave)) return 'apagada'
  // Un frente en pausa lo pausó el usuario: el motor no lo toca (D-193).
  if (!ajuste.prendido || apagados.proyectos.includes(ruta) || f.estado === 'en pausa') return null
  return tieneParaSola(f.pasos, ajuste.tamanos) ? 'sola' : null
}

/** Cuántos frentes (sin archivar) tienen algo que el avance solo va a tomar: el robot de la pestaña Frentes (R-137). */
export const frentesConAvance = (
  frentes: FrenteMapa[],
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): number => frentes.filter((f) => avanceDelFrente(f, ruta, ajuste, apagados) === 'sola').length

const LISTA_TAMANOS = (ts: readonly TamanoPaso[]) =>
  ts.length === 0
    ? 'ninguno'
    : ts.length === 1
      ? `solo lo ${ts[0]}`
      : `lo ${ts.slice(0, -1).join(', ')} y lo ${ts.at(-1)}`

const corto = (texto: string) => (texto.length > 60 ? `${texto.slice(0, 59).trimEnd()}…` : texto)

/**
 * Por qué el avance solo no toma nada de este frente (T-179), para la tarjeta al pasar el mouse y el lector de pantalla:
 * apagado (en Ajustes, en el proyecto o en el frente), en pausa, lo que sigue te espera o te necesita, sin evaluar
 * (sin tamaño) o de un tamaño que Ajustes no deja. Null si avanza solo o si no le queda nada por hacer.
 */
export function motivoSinAvance(
  f: FrenteMapa,
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): string | null {
  if (f.error || (f.estado === 'en uso' && !queSigue(f.pasos))) return null
  if (avanceDelFrente(f, ruta, ajuste, apagados) === 'sola') return null
  if (apagados.frentes.some((x) => x.ruta === ruta && x.carpeta === f.clave))
    return 'No avanza sola: la apagaste en este frente'
  if (f.estado === 'en pausa') return 'No avanza sola: el frente está en pausa'
  if (!ajuste.prendido) return 'No avanza sola: el avance solo está apagado en Ajustes'
  if (apagados.proyectos.includes(ruta)) return 'No avanza sola: el avance solo está apagado en este proyecto'
  const vienen = enOrden(f.pasos).filter((p) => p.marca === 'viene')
  // Uno `sola` con tamaño que el motor tomaría, pero de un tamaño que Ajustes no deja.
  const bloquea = vienen.find((p) => libre(p) && p.marcas?.sola && p.marcas.tamano)
  if (bloquea?.marcas?.tamano)
    return `No avanza sola: «${corto(bloquea.texto)}» es ${bloquea.marcas.tamano} y Ajustes deja tomar ${LISTA_TAMANOS(ajuste.tamanos)}`
  const sigue = queSigue(f.pasos)
  if (!sigue)
    return f.sinLugar.length > 0 ? 'No avanza sola: lo aprobado todavía no tiene lugar en la ruta' : null
  if (sigue.espera) return `No avanza sola: «${corto(sigue.texto)}» espera tu respuesta a ${sigue.espera}`
  if (sigue.procesar)
    return `No avanza sola: «${corto(sigue.texto)}» espera que la IA procese tu respuesta a ${sigue.procesar}`
  if (sigue.marcas?.depende) return `No avanza sola: «${corto(sigue.texto)}» depende de otra cosa`
  if (!sigue.marcas?.tamano)
    return `No avanza sola: «${corto(sigue.texto)}» está sin evaluar (no tiene tamaño)`
  return `No avanza sola: «${corto(sigue.texto)}» te necesita`
}

/**
 * Cuántos frentes tomaría el avance solo si estuviera prendido (T-179): para el aviso de Frentes cuando está apagado en
 * Ajustes o en el proyecto. Respeta lo apagado en cada frente.
 */
export const frentesSiPrendiera = (
  frentes: FrenteMapa[],
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): number =>
  frentesConAvance(
    frentes,
    ruta,
    { ...ajuste, prendido: true },
    {
      ...apagados,
      proyectos: apagados.proyectos.filter((p) => p !== ruta),
    },
  )

/**
 * Los frentes donde trabaja una IA ahora (T-181, R-147): el chat del proyecto o el avance solo, por el frente que dice su
 * ficha, y cada copia en paralelo, por el suyo. Sus filas en Frentes llevan la ruedita de Trabajando de las pestañas.
 * `misma` compara dos carpetas (las de Windows, sin importar mayúsculas ni barras).
 */
export function frentesTrabajando(
  ruta: string,
  fichas: readonly FichaSesion[],
  copias: readonly CopiaParalelo[],
  misma: (a: string, b: string) => boolean,
): Set<string> {
  const claves = new Set<string>()
  for (const f of fichas) {
    if (f.estado !== 'trabajando') continue
    const copia = copias.find((c) => misma(c.carpeta, f.ruta))
    if (copia) claves.add(copia.frente)
    else if (f.frente && misma(f.ruta, ruta)) claves.add(f.frente)
  }
  return claves
}

/**
 * En uso, sin nada que venga en la ruta ni trabajo aprobado sin lugar: no tiene nada por hacer (R-91, D-152). Un frente
 * descartado (su fila dice «descartado») también va con los archivados: no es «Todo hecho» (T-265, la ronda de UX 4).
 */
export function archivado(f: FrenteMapa): boolean {
  return (
    (f.estado === 'en uso' || /^descartado/i.test(f.estadoTexto)) &&
    !f.error &&
    f.sinLugar.length === 0 &&
    !f.pasos.some((p) => p.marca === 'viene' || p.marca === 'otro')
  )
}

export type MapaLeido = Extract<MapaProyecto, { tipo: 'mapa' }>

/** Las claves de los Hitos y el Núcleo llevan «:», que no puede tener una carpeta: un frente `nucleo` no se confunde. */
export const HITOS = ':hitos'
export const NUCLEO = ':nucleo'
/** Lo suelto de un espacio, en lugar de los Hitos y el Núcleo (D-395). */
export const TRABAJO = ':trabajo'
/** La clave de un frente por empezar: no tiene carpeta, va por su nombre. */
export const EMPEZAR = 'empezar:'

const ESTADO_FRENTE: Record<FrenteMapa['estado'], string> = {
  'en curso': 'En curso',
  'en uso': 'En uso',
  'en pausa': 'En pausa',
  'sin empezar': 'Sin empezar',
  otro: '',
}

/**
 * El estado de un frente en palabras, para la PC y el celular. En un juego un frente es un área que se retoma (D-403): el
 * que está hecho y vuelve a tener algo por hacer está «En curso»; «En uso» ahí no dice nada.
 */
export function estadoDeFrente(f: FrenteMapa, juego = false): string {
  if (archivado(f)) return 'Archivado'
  if (juego && f.estado === 'en uso') return ESTADO_FRENTE['en curso']
  return ESTADO_FRENTE[f.estado] || f.estadoTexto
}

/** Una tarjeta de la columna (FS-6): el nombre, debajo lo que sigue; a la derecha el robot o «apagada» y las preguntas. */
export interface Tarjeta {
  clave: string
  nombre: string
  detalle: string
  preguntas: number
  /** Las que frenan: con alguna, la cuenta va en ámbar; si no, gris, como en la grilla y las pestañas (T-125). */
  frenan: number
  avance: 'sola' | 'apagada' | null
  /** Por qué la IA no avanza sola en este frente (T-179), al pasar el mouse; null si avanza o no le queda nada. */
  motivo: string | null
  /** Una IA trabaja en este frente ahora (T-181): el chat del proyecto, el avance solo o su copia en paralelo. */
  trabajando?: boolean
  /** Con su IA quieta: el programa que corre, su lugar en la fila o qué espera (T-440). */
  ia?: EstadoIA
  /** Con encargos (T-353): cuántas cosas solo puede resolver el usuario, en «Ahora» o en este frente. */
  necesita?: number
  grupo: 'activos' | 'empezar' | 'archivados'
}

function detalleDe(f: FrenteMapa): string {
  if (f.error) return 'No se puede leer'
  const sigue = queSigue(f.pasos)?.texto
  if (sigue) return sigue
  // La ruta hecha no es el frente hecho: lo aprobado que todavía no tiene lugar en ella también es por hacer.
  const n = f.sinLugar.length
  if (n) return `${n} ${n === 1 ? 'aprobado' : 'aprobados'} sin lugar en la ruta`
  return 'Todo hecho'
}

/** El que cambió último, arriba (FS-6); a la misma fecha, el orden del Mapa (el frente en curso primero). */
const porFecha = (a: FrenteMapa, b: FrenteMapa) => (b.actualizado ?? '').localeCompare(a.actualizado ?? '')

/**
 * Las tarjetas de Frentes en su orden, para la PC y el celular (T-320): los Hitos antes de la operación (o el trabajo
 * suelto de un espacio), el frente que
 * cambió último, el Núcleo, los demás, los que están por empezar y los archivados.
 */
export function tarjetasDeFrentes(
  m: MapaLeido,
  o: {
    avance: (f: FrenteMapa) => Pick<Tarjeta, 'avance' | 'motivo'>
    trabajando: ReadonlySet<string>
  },
): Tarjeta[] {
  const { sinFrente } = m.porEmpezar
  const deFrente = (f: FrenteMapa, grupo: Tarjeta['grupo']): Tarjeta => ({
    clave: f.clave,
    nombre: f.nombre,
    detalle: detalleDe(f),
    preguntas: f.preguntas.length,
    frenan: f.preguntas.filter((q) => q.frena).length,
    ...(grupo === 'activos' ? o.avance(f) : { avance: null, motivo: null }),
    trabajando: o.trabajando.has(f.clave),
    grupo,
  })
  const suelta = { avance: null, motivo: null } as const
  // El Núcleo, solo con frentes: sin ellos el camino son los hitos y las preguntas están en la Bandeja. En un juego, que
  // no tiene hitos, también sin frentes: si no, lo suelto no se vería (D-406).
  const nucleo: Tarjeta[] =
    !m.espacio && (m.juego || m.frentes.length > 0) && (sinFrente.length > 0 || m.nucleo.length > 0)
      ? [
          {
            clave: NUCLEO,
            nombre: 'Núcleo',
            detalle: (sinFrente.find((t) => t.enCurso) ?? sinFrente[0])?.titulo ?? 'Nada aprobado sin frente',
            preguntas: m.nucleo.length,
            frenan: m.nucleo.filter((q) => q.frena).length,
            ...suelta,
            grupo: 'activos',
          },
        ]
      : []
  const activos = m.frentes
    .filter((f) => !archivado(f))
    .sort(porFecha)
    .map((f) => deFrente(f, 'activos'))
  const hitos: Tarjeta[] = m.hitos
    ? [
        {
          clave: HITOS,
          nombre: 'Hitos',
          detalle: queSigue(m.hitos)?.texto ?? 'Todo hecho',
          preguntas: 0,
          frenan: 0,
          ...suelta,
          grupo: 'activos',
        },
      ]
    : []
  // Un espacio no tiene hitos: primero va su trabajo, con las preguntas que no son de un frente (D-395).
  const trabajo: Tarjeta[] = m.espacio
    ? [
        {
          clave: TRABAJO,
          nombre: 'Trabajo',
          detalle: (m.espacio.ahora[0] ?? m.espacio.porHacer[0])?.titulo ?? 'Nada por hacer',
          preguntas: m.nucleo.length,
          frenan: m.nucleo.filter((q) => q.frena).length,
          ...suelta,
          grupo: 'activos',
        },
      ]
    : []
  return [
    ...hitos,
    ...trabajo,
    // El Núcleo, debajo del frente que cambió último (D-181).
    ...activos.slice(0, 1),
    ...nucleo,
    ...activos.slice(1),
    ...m.porEmpezar.frentes.map(
      (f): Tarjeta => ({
        clave: `${EMPEZAR}${f.nombre}`,
        nombre: f.nombre,
        detalle:
          f.pasos.length === 0
            ? 'Nada aprobado todavía'
            : `${f.pasos.length} ${f.pasos.length === 1 ? 'aprobado' : 'aprobados'}`,
        preguntas: f.preguntas.length,
        frenan: f.preguntas.filter((q) => q.frena).length,
        ...suelta,
        grupo: 'empezar',
      }),
    ),
    ...m.frentes.filter(archivado).map((f) => deFrente(f, 'archivados')),
  ]
}
