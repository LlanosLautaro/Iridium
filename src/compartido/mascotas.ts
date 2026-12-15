// La mascota del turno (frente Mascotas, `modulos/mascotas/diseno-tecnico.md`, D-352): sus diez animaciones, qué paso
// de los que ya dice Iridium (T-141) dispara cuál y qué animación va en cada momento del turno. Reglas puras: las usan
// la ventana (la conversación, Ajustes y la vista previa) y el proceso principal (el repaso del dibujo).

/** Las diez animaciones, en el orden de la vista previa (MS-W3); cada una es un `<g class="estado" id="…">` del dibujo. */
export const ANIMACIONES = [
  'pensando',
  'leyendo',
  'escribiendo',
  'consola',
  'probando',
  'afuera',
  'delegando',
  'festeja',
  'espera',
  'dormida',
] as const
export type Animacion = (typeof ANIMACIONES)[number]

/** Su nombre y cuándo se ve, en corto (los de MS-W3). */
export const DATOS_ANIMACION: Record<Animacion, { nombre: string; cuando: string }> = {
  pensando: { nombre: 'Pensando', cuando: 'razona o escribe la respuesta' },
  leyendo: { nombre: 'Leyendo', cuando: 'lee, busca, mira Git' },
  escribiendo: { nombre: 'Escribiendo', cuando: 'edita código o documentos' },
  consola: { nombre: 'En la consola', cuando: 'corre comandos, instala, arma' },
  probando: { nombre: 'Probando', cuando: 'corre las pruebas o revisa' },
  afuera: { nombre: 'Afuera', cuando: 'el navegador, la PC u otra herramienta' },
  delegando: { nombre: 'Delegando', cuando: 'le pasa una tarea a un agente' },
  festeja: { nombre: 'Festeja', cuando: 'guarda en Git o termina bien' },
  espera: { nombre: 'Te espera', cuando: 'termina dejándote una pregunta' },
  dormida: { nombre: 'Dormida', cuando: 'no trabaja nadie' },
}

/** Los pasos de T-141 (`compartido/en-vivo.ts`) y su animación (`propuesta.md` › Lo que hace la mascota). */
const POR_PASO: Readonly<Record<string, Animacion>> = {
  Leyendo: 'leyendo',
  Buscando: 'leyendo',
  'Buscando en la web': 'leyendo',
  'Leyendo una página': 'leyendo',
  'Mirando Git': 'leyendo',
  'Consultando la biblioteca': 'leyendo',
  'Editando código': 'escribiendo',
  'Editando la documentación': 'escribiendo',
  'Anotando una pregunta': 'escribiendo',
  'Anotando un trabajo': 'escribiendo',
  'Anotando una decisión': 'escribiendo',
  'Ordenando tareas': 'escribiendo',
  'Usando la consola': 'consola',
  Instalando: 'consola',
  'Armando la app': 'consola',
  'Corriendo las pruebas': 'probando',
  'Probando la app': 'probando',
  'Revisando el código': 'probando',
  'Revisando los formatos': 'probando',
  'Delegando en un agente': 'delegando',
  'Guardando en Git': 'festeja',
}

/** La animación de un paso; uno que no está en la tabla (el navegador, la PC, uno nuevo) es Afuera. */
export function animacionDelPaso(paso: string | null | undefined): Animacion {
  if (!paso) return 'pensando'
  return POR_PASO[paso] ?? 'afuera'
}

/** Lo que se sabe del turno en el momento (lo arma la conversación). */
export interface MomentoTurno {
  trabajando: boolean
  /** Mientras trabaja: lo que hace la herramienta en marcha («Leyendo»); null sin herramienta. */
  paso: string | null
  /** Un subagente sigue trabajando. */
  delegando: boolean
  /** Espera la PC (T-166) o reintenta (Defecto 10). */
  esperando: boolean
  /** Terminado: cómo. `bien` también cuando no se sabe (una conversación vieja). */
  fin: 'bien' | 'detenida' | 'error'
  /** Terminó bien hace menos de `FESTEJA_MS`, visto en vivo. */
  recien: boolean
  /** El último turno dejó una pregunta nueva que sigue sin responder. */
  preguntaSinResponder: boolean
}

/** Cuánto festeja al terminar bien, antes de dormirse. */
export const FESTEJA_MS = 3000

/** Qué animación va (`diseno-tecnico.md` › Qué animación va); la misma con Claude y con Codex. */
export function animacionDelTurno(m: MomentoTurno): Animacion {
  if (m.trabajando) {
    if (m.esperando) return 'pensando'
    if (m.delegando) return 'delegando'
    return animacionDelPaso(m.paso)
  }
  if (m.fin !== 'bien') return 'dormida'
  if (m.preguntaSinResponder) return 'espera'
  return m.recien ? 'festeja' : 'dormida'
}

/** La mascota elegida en `config.json`: null es Ninguna. */
export type MascotaElegida = { de: 'iridium' | 'propia'; id: string } | null

/** Una mascota que se puede elegir, con lo que dijo su repaso. */
export interface MascotaVista {
  de: 'iridium' | 'propia'
  /** El de Iridium (`brote`) o la carpeta de la propia (`Mascota 1`). */
  id: string
  /** El de su `<title>`, cortado a 40 letras; «Mi mascota» sin nombre. */
  nombre: string
  /** Si se puede mostrar: hay una versión limpia. */
  sePuedeMostrar: boolean
  /** Las animaciones que le faltan al dibujo. */
  faltan: Animacion[]
  /** Lo que sobra en el último dibujo, en palabras del usuario (vacío si está limpio). */
  sobra: string[]
  /** La lista exacta de lo que sobra, para la cita a la IA. */
  detalle: string[]
  /** El último dibujo no se puede leer (quedó a medio escribir). */
  roto: boolean
  /** Todavía no hay dibujo (una propia recién creada). */
  vacia: boolean
  /** La carpeta de la propia, para abrir su conversación; null en las de Iridium. */
  carpeta: string | null
  /** Cuándo se creó (las propias van de la más vieja a la más nueva). */
  creada: number
  /** Cambia cada vez que cambia lo que se muestra (la versión limpia de una propia): la imagen se pide de nuevo. */
  version: number
  /** Cambia cada vez que la IA guarda el dibujo: la vista previa lo pide de nuevo. */
  versionActual: number
}

export interface ListaMascotas {
  iridium: MascotaVista[]
  propias: MascotaVista[]
}

export const ESQUEMA_MASCOTA = 'mascota'

/** La carpeta de las propias, en la de Iridium (al lado de `Tema`; no se crea sola). */
export const CARPETA_MASCOTAS = 'Mascotas'

/** Lo que escribe la IA en la carpeta de una propia, y la última versión que pasó el repaso (la escribe Iridium). */
export const ARCHIVO_MASCOTA = 'mascota.svg'
export const ARCHIVO_LIMPIA = 'limpia.svg'

/** El nombre de la pestaña de una propia que todavía no tiene dibujo (MS-9). */
export const NOMBRE_MASCOTA_NUEVA = 'Mascota nueva'

/** La dirección de la imagen: `mascota://iridium/brote.svg?t=…&quieta=1#leyendo`. */
export function direccionMascota(
  m: { de: 'iridium' | 'propia'; id: string },
  opciones: { animacion: Animacion; huella: string; quieta: boolean; actual?: boolean; version?: number },
): string {
  const q = new URLSearchParams({ t: opciones.huella })
  if (opciones.version) q.set('v', String(opciones.version))
  if (opciones.quieta) q.set('quieta', '1')
  if (opciones.actual) q.set('actual', '1')
  return `${ESQUEMA_MASCOTA}://${m.de}/${encodeURIComponent(m.id)}.svg?${q.toString()}#${opciones.animacion}`
}

/** La elegida, si está en la lista y se puede mostrar; si no, null (la conversación muestra la ruedita, MS-W1). */
export function mascotaParaMostrar(
  elegida: MascotaElegida,
  lista: ListaMascotas | null,
): MascotaVista | null {
  if (!elegida || !lista) return null
  const de = elegida.de === 'iridium' ? lista.iridium : lista.propias
  const m = de.find((x) => x.id === elegida.id)
  return m?.sePuedeMostrar ? m : null
}

/** «Falta: se ve Pensando» (si falta Pensando también, Dormida). */
export function animacionDeReemplazo(faltan: readonly Animacion[]): Animacion {
  return faltan.includes('pensando') ? 'dormida' : 'pensando'
}
