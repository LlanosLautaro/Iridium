// Copiado de la app anterior de proyectos (D-026).
// Reglas del nombre de un proyecto nuevo (D-020): sin disco ni VS Code.
import { conHitos, type TipoProyecto } from '../../compartido/tipos-proyecto'

/** Largo máximo del nombre: deja margen al límite de rutas de Windows dentro del proyecto. */
/** Las instrucciones de la IA en la raíz de un proyecto: las leen Claude y Codex (D-263). */
export const ARCHIVO_INSTRUCCIONES = 'AGENTS.md'

export const LIMITE_NOMBRE_PROYECTO = 80

const CARACTERES_PROHIBIDOS = /[<>:"/\\|?*\p{Cc}]/u
/** Nombres que Windows reserva, con o sin extensión (CON, CON.txt…). */
const RESERVADOS = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i

/**
 * Por qué el nombre no sirve para la carpeta de un proyecto nuevo; null si sirve.
 * `existentes`: nombres de lo que ya hay en la raíz (carpetas y archivos). Se compara sin mayúsculas, como Windows.
 */
export function problemaNombreProyecto(nombre: string, existentes: readonly string[]): string | null {
  const n = nombre.trim()
  if (n.length === 0) return 'Escribe un nombre.'
  if (n.length > LIMITE_NOMBRE_PROYECTO) return `Hasta ${LIMITE_NOMBRE_PROYECTO} caracteres.`
  if (CARACTERES_PROHIBIDOS.test(n)) return 'No puede tener ninguno de estos caracteres: < > : " / \\ | ? *'
  if (n.startsWith('.')) return 'No puede empezar con punto: el gestor ignora esas carpetas.'
  if (n.endsWith('.')) return 'No puede terminar en punto.'
  if (RESERVADOS.test(n)) return 'Windows reserva ese nombre.'
  const comparable = n.toLocaleLowerCase('es')
  if (existentes.some((e) => e.toLocaleLowerCase('es') === comparable))
    return 'Ya hay una carpeta con ese nombre.'
  return null
}

/** Las plantillas del framework (`plantillas/` de la skill `iridium`) que usa un proyecto nuevo. */
export const PLANTILLAS_PROYECTO_NUEVO = [
  'instrucciones-ia.md',
  'README-docs.md',
  'estado.md',
  'trabajo.md',
  'decisiones.md',
  'perfil-proyecto.md',
  'scripts.md',
  // Las de un espacio, que no tiene hitos (D-395).
  'espacio/instrucciones-ia.md',
  'espacio/README-docs.md',
  'espacio/estado.md',
  // Las de un juego, que se trabaja solo por frentes (D-403).
  'juego/instrucciones-ia.md',
  'juego/README-docs.md',
  'juego/estado.md',
] as const

export type PlantillasProyectoNuevo = Record<(typeof PLANTILLAS_PROYECTO_NUEVO)[number], string>

/** Un archivo del proyecto nuevo: la ruta relativa a su carpeta (con `/`) y el texto. */
export interface ArchivoNuevo {
  ruta: string
  texto: string
}

/** La fecha local como AAAA-MM-DD. */
export function fechaDelDia(d: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

/** Corta el texto en la primera línea que empieza con `inicio` (sin ella); si no está, lo deja entero. */
function hasta(texto: string, inicio: string): string {
  const lineas = texto.split('\n')
  const i = lineas.findIndex((l) => l.startsWith(inicio))
  return i < 0 ? texto : `${lineas.slice(0, i).join('\n').trimEnd()}\n`
}

/** Lo que dicen «En qué estamos ahora» y «Próximo paso» de un proyecto recién creado. */
const AL_CREAR: Record<'conHitos' | 'juego' | 'espacio', readonly [string, string]> = {
  conHitos: [
    'Proyecto recién creado con la plantilla básica: todavía no tiene la idea escrita.',
    'Hito 0: escribir la idea cruda con lo que cuente el usuario.',
  ],
  juego: [
    'Juego recién creado: todavía no dice qué juego es ni tiene frentes.',
    'Escribir en `juego.md` qué juego es, con lo que cuente el usuario, y abrir los primeros frentes.',
  ],
  espacio: [
    'Espacio recién creado: todavía no tiene trabajos anotados.',
    'Anotar en `trabajo.md` lo primero que cuente el usuario y hacerlo.',
  ],
}

/**
 * La plantilla básica de un proyecto nuevo (R-14, D-101): lo que Iridium escribe al crearlo, sin la IA. Las plantillas
 * del framework con el nombre, la fecha y el hito 0 en curso, y la ficha en `idea`. La idea, la descripción y el ícono
 * se hacen después, conversando.
 */
export function plantillaProyectoNuevo(
  nombre: string,
  fecha: string,
  p: PlantillasProyectoNuevo,
  tipo: TipoProyecto = 'app',
): ArchivoNuevo[] {
  const de = (archivo: keyof PlantillasProyectoNuevo) => p[archivo].replace(/\r\n/g, '\n')
  // Un espacio y un juego no tienen hitos: su `estado.md`, su índice y sus instrucciones son otros, y no llevan perfil.
  const propias = tipo === 'espacio' || tipo === 'juego' ? (`${tipo}/` as const) : ''
  const [presente, proximo] = AL_CREAR[conHitos(tipo) ? 'conHitos' : tipo]
  const instrucciones = de(`${propias}instrucciones-ia.md`)
    .replace(/^> Guardar en la raíz.*\n\n/m, '')
    .replace('[una frase de `00-idea.md`]', '(todavía sin escribir: sale de `docs/00-idea.md`)')
  const estado = de(`${propias}estado.md`)
    .replace('[nombre]', nombre)
    .replaceAll('AAAA-MM-DD', fecha)
    .replace('[N] — [Nombre] — en curso', '0 — Idea cruda — en curso')
    .replace('| 0 | Idea cruda | pendiente |', '| 0 | Idea cruda | en curso |')
    .replace(/^\[Hasta cinco renglones.*$/m, presente)
    .replace(/^\[Una acción concreta.*$/m, proximo)
    .replace(/^\*\*Leer antes:\*\* \[.*$/m, '**Leer antes:** nada todavía.')
  const ficha = {
    version: 1,
    descripcion: '',
    // Un espacio se usa desde el primer día: no hay nada que construir antes.
    estado: tipo === 'espacio' ? 'en-uso' : 'idea',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
    // Sin tipo es una app (TP-H1): el campo va solo en los otros tipos.
    ...(tipo === 'app' ? {} : { tipo }),
  }
  return [
    { ruta: ARCHIVO_INSTRUCCIONES, texto: instrucciones },
    {
      ruta: 'docs/README.md',
      texto: de(`${propias}README-docs.md`).replaceAll('AAAA-MM-DD', fecha),
    },
    { ruta: 'docs/estado.md', texto: estado },
    { ruta: 'docs/trabajo.md', texto: `${hasta(de('trabajo.md'), '## T-1')}\n(nada todavía)\n` },
    { ruta: 'docs/decisiones.md', texto: hasta(de('decisiones.md'), '| D-001') },
    ...(!conHitos(tipo)
      ? []
      : [
          {
            ruta: 'docs/perfil-proyecto.md',
            texto: de('perfil-proyecto.md').replaceAll('AAAA-MM-DD', fecha),
          },
        ]),
    {
      ruta: 'docs/scripts.md',
      texto: `${hasta(de('scripts.md'), '## ')}\n(Todavía no hay scripts: el proyecto no tiene código.)\n`,
    },
    { ruta: '.proyecto.json', texto: `${JSON.stringify(ficha, null, 2)}\n` },
  ]
}
