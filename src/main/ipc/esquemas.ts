// Esquemas que validan lo que llega desde la ventana (05-arquitectura.md › Seguridad: validar todo contenido externo).
import { z } from 'zod'
import { LARGO_ESCRITO, MAX_ADJUNTOS, PEGADO_MAXIMO } from '../../compartido/adjuntos'
import { NOMBRE_CONECTOR } from '../../compartido/capacidades'
import { LARGO_NOMBRE_REPO } from '../../compartido/github'
import { ESTADOS_DESDE_IDEAS } from '../../compartido/ideas'
import { CHATS_RECORDADOS } from '../../compartido/pestanas-chat'
import { MAX_QUE_VER } from '../../compartido/plugins'
import {
  ALTO_CONSOLAS,
  ANCHO_COLUMNA_FRENTES,
  ANCHO_LISTA_IDEAS,
  ANCHO_LISTA_SKILLS,
  COLOR_AJUSTE,
  LARGO_AJUSTES,
  PLEGADAS_POR_PROYECTO,
  PROYECTOS_CON_FILTRO,
} from '../../compartido/puente'
import { LARGO_MENSAJE } from '../../compartido/sincronia'
import { ESTADOS } from '../../compartido/tipos'
import { HORA_ARRANQUE } from '../core/arranque'
import { LIMITE_NOMBRE_PROYECTO } from '../core/creacion'
import {
  AjusteAvance,
  AjusteCapacidades,
  AjusteIa,
  AjusteSonido,
  AnchosConversacion,
  AvanceApagado,
  MascotaGuardada,
  MovimientoGuardado,
} from '../infra/config'

export const CambioPreferencias = z
  .object({
    verArchivados: z.boolean(),
    anchoConversacion: AnchosConversacion.strict(),
    anchoListaSkills: z.number().int().min(ANCHO_LISTA_SKILLS.minimo).max(ANCHO_LISTA_SKILLS.maximo),
    anchoListaIdeas: z.number().int().min(ANCHO_LISTA_IDEAS.minimo).max(ANCHO_LISTA_IDEAS.maximo),
    anchoColumnaFrentes: z.number().int().min(ANCHO_COLUMNA_FRENTES.minimo).max(ANCHO_COLUMNA_FRENTES.maximo),
    altoConsolas: z.number().int().min(ALTO_CONSOLAS.minimo).max(ALTO_CONSOLAS.maximo),
    anchoHoja: z.enum(['angosto', 'normal', 'ancho']),
    acento: z.enum(['cian', 'verde', 'azul', 'violeta']),
    temaPropio: z.boolean(),
    mascota: MascotaGuardada.nullable(),
    pestanas: z.array(z.string().min(1).max(1024)).max(50),
    ajustesIa: z.record(z.string().min(1).max(1024), AjusteIa.strict()),
    iaPreferida: z
      .object({ ia: z.enum(['claude', 'codex']), claude: AjusteIa.strict(), codex: AjusteIa.strict() })
      .strict(),
    filtrosBandeja: z
      .record(z.string().min(1).max(1024), z.string().max(200))
      .refine((f) => Object.keys(f).length <= PROYECTOS_CON_FILTRO),
    qPlegadas: z
      .record(z.string().min(1).max(1024), z.array(z.string().min(1).max(20)).max(PLEGADAS_POR_PROYECTO))
      .refine((f) => Object.keys(f).length <= PROYECTOS_CON_FILTRO),
    movimientosChat: z
      .record(z.string().min(1).max(1024), MovimientoGuardado.strict())
      .refine((f) => Object.keys(f).length <= CHATS_RECORDADOS),
    abierto: z.string().min(1).max(1024).nullable(),
    nombreUsuario: z.string().max(LARGO_AJUSTES.nombreUsuario),
    nombreIa: z.string().max(LARGO_AJUSTES.nombreIa),
    // La imagen se elige con su propio canal (Windows la abre y se achica de este lado); desde la ventana solo se quita.
    imagenIa: z.literal(''),
    colorIa: z.union([z.literal(''), z.string().regex(COLOR_AJUSTE)]),
    // Que sea uno de los estilos de Claude Code se comprueba en el puente.
    tono: z.string().max(LARGO_AJUSTES.tono),
    arranque: z.object({ prendido: z.boolean(), hora: z.string().regex(HORA_ARRANQUE) }).strict(),
    actualizacionApagada: z.array(z.string().min(1).max(1024)).max(500),
    sincroniaApagada: z.array(z.string().min(1).max(1024)).max(500),
    avanceSolo: AjusteAvance.strict(),
    avanceApagado: AvanceApagado.strict(),
    sonido: AjusteSonido.strict(),
    botonApagar: z.boolean(),
    conIaTrabajando: z.enum(['ahora', 'cola']),
    capacidades: AjusteCapacidades.strict(),
  })
  .partial()
  .strict()

/** El nombre de un conector de Capacidades (después se comprueba que sea de la lista, D-189 › Seguridad). */
export const NombreConector = z.string().regex(NOMBRE_CONECTOR)

/** La carpeta de un proyecto (después se comprueba que esté en la carpeta de proyectos). */
export const Ruta = z.string().min(1).max(1024)

/** Lo escrito en el cuadro de una conversación (como un mensaje: hasta 100 000 caracteres). */
export const Escrito = z.string().max(LARGO_ESCRITO)

/** La hoja de Ideas entera (D-126): como mucho lo que lee Docs, 2 MB. */
export const TextoNotas = z.string().max(2 * 1024 * 1024)

/** El tipo de una imagen pegada (`image/png`). */
export const Mime = z.string().max(64)

/** Una imagen pegada, en base64: como mucho 20 MB. */
export const ImagenBase64 = z.string().max(Math.ceil((20 * 1024 * 1024 * 4) / 3) + 4)

/** Una dirección de internet pegada en una idea, para su vista previa (T-76). */
export const DireccionWeb = z
  .string()
  .max(2048)
  .regex(/^https?:\/\/\S+$/i)

/** Las imágenes pegadas en el campo de Ideas antes de anotar (R-87): hasta 10. */
export const ImagenesAlAnotar = z.array(z.object({ mime: Mime, base64: ImagenBase64 }).strict()).max(10)

export const Tengo = z.number().int().min(0)

/** Una ruta de un archivo de la PC, elegido o soltado (frente Paridad): absoluta, de Windows o con `/`. */
export const RutaAbsoluta = z
  .string()
  .min(3)
  .max(1024)
  .refine((r) => /^([a-z]:[\\/]|\\\\|\/)/i.test(r), 'no es una ruta absoluta')

/** Un adjunto del chat (PA-I2): una foto o un archivo por su ruta, o un texto pegado (hasta 1 MB). */
export const AdjuntoPedido = z.union([
  z.object({ tipo: z.enum(['foto', 'archivo']), ruta: RutaAbsoluta }).strict(),
  z.object({ tipo: z.literal('pegado'), texto: z.string().max(PEGADO_MAXIMO) }).strict(),
])

/** Los adjuntos de un mensaje o de lo escrito sin mandar: hasta 20 (`ux.md` › Muchos adjuntos). */
export const Adjuntos = z.array(AdjuntoPedido).max(MAX_ADJUNTOS)

/** Lo escrito sin mandar, con sus adjuntos (`escritos.json` 2). */
export const EscritoConAdjuntos = z.object({ texto: Escrito, adjuntos: Adjuntos }).strict()

export const Pedido = z
  .object({
    texto: z.string().max(LARGO_ESCRITO),
    nueva: z.boolean(),
    adjuntos: Adjuntos,
  })
  .partial()
  .strict()

export const Codigo = z.string().regex(/^Q-[1-9]\d{0,3}$/)

/** Una idea de la sección Ideas: un `T-n` de `trabajo.md` (D-130). */
export const CodigoIdea = z.string().regex(/^T-[1-9]\d{0,3}$/)

/** Aprobar, rechazar, volver a sin evaluar o marcar revisado (ID-3). */
export const EstadoIdeaEsquema = z.enum(ESTADOS_DESDE_IDEAS)

/** Un documento del proyecto (después se comprueba que sea un `.md` sin salir de la carpeta). */
export const Documento = z.string().min(1).max(512)

/** Un archivo o una carpeta del proyecto (`''` = la raíz); después se comprueba que no salga de la carpeta. */
export const RutaArchivo = z.string().max(1024)
/** La carpeta de un frente (`docs/modulos/<clave>`): un nombre, sin barras ni `..` (En paralelo, D-254). */
export const ClaveFrente = z
  .string()
  .min(1)
  .max(120)
  .refine((c) => !/[/\\:*?"<>|]/.test(c) && c !== '.' && c !== '..', 'no es una carpeta de frente')

/** El id de un script: el ancla de su título en `docs/scripts.md`. */
export const IdScript = z.string().min(1).max(200)

/** La carpeta de un plugin (`.iridium/plugins/<carpeta>`): minúsculas y guiones, nunca una ruta (frente Plugins). */
export const CarpetaPlugin = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80)

/** El id de una fila o de una acción del panel de un plugin (PG-I2): minúsculas y guiones. */
export const IdPieza = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(60)

/** La huella de lo que pide un plugin, como la calcula `compartido/plugins.ts`. */

/** Lo que se le pide mostrar a un plugin (T-369): un texto corto, sin interpretarlo. */
export const QueVer = z.string().min(1).max(MAX_QUE_VER)

export const HuellaPlugin = z.string().regex(/^[0-9a-f]{16}$/)

/** El id de una consola adentro (T-116). */
export const IdConsola = z.string().min(1).max(20)

/** Lo que se le escribe a una consola: una tecla o un pegado (hasta 1 MB, como el texto pegado del chat). */
export const EscritoConsola = z.string().max(1_000_000)

/** El tamaño de una consola, en columnas y filas. */
export const MedidaConsola = z.number().int().min(1).max(2000)

/**
 * El id de una conversación guardada: un UUID de Claude Code (el motor falso usa `falsa-n`), con `codex:` delante si es
 * de Codex o `grabada:` si es de la demo. Sin los prefijos, el reloj no abría las de Codex (T-321).
 */
export const IdConversacion = z.string().regex(/^(?:codex:|grabada:)?[\w-]{1,128}$/)

export const EsquemaBorrador = z
  .object({
    opcion: z
      .string()
      .regex(/^([A-Z]|Otro)$/)
      .nullable(),
    otro: z.string().max(10_000),
    nota: z.string().max(100_000),
    marcas: z.array(z.boolean()).max(200),
    notas: z.array(z.string().max(10_000)).max(200),
    /** Las imágenes pegadas (R-158): `Q-n/archivo.ext`, dentro de `docs/respuestas/`. */
    imagenes: z
      .array(z.string().regex(/^Q-[1-9]\d{0,5}\/[\w.-]{1,80}$/))
      .max(50)
      .optional(),
  })
  .strict()

export const PedidoResponder = z
  .object({
    codigo: Codigo,
    borrador: EsquemaBorrador,
    huella: z.string().max(64),
    forzar: z.boolean(),
    provisional: z.boolean().optional(),
  })
  .strict()

/** Un comentario de la Revisión (`R-n`). */
export const CodigoComentario = z.string().regex(/^R-[1-9]\d{0,5}$/)

/** La nota al reabrir un comentario. */
export const NotaReabrir = z.string().max(5000)

/** La nota corregida de un comentario de la Revisión (T-195): con texto. */
export const TextoComentario = z.string().trim().min(1).max(20000)

/** Un commit (solo letras hexadecimales) o `sin-guardar`: nunca empieza con `-`. */
export const CommitPedido = z.string().regex(/^([0-9a-f]{4,64}|sin-guardar)$/)

export const HashCommit = z.string().regex(/^[0-9a-f]{4,64}$/)

/** Publicar en GitHub (D-081): que el nombre sea uno que GitHub acepta se comprueba al publicar. */
export const PedidoPublicar = z
  .object({ nombre: z.string().min(1).max(LARGO_NOMBRE_REPO), privado: z.boolean() })
  .strict()

/** El mensaje de Commit y subir (D-159). */
export const MensajeCommit = z.string().max(LARGO_MENSAJE)

/** El estado elegido en el menú de la tarjeta (R-7). */
export const EstadoFicha = z.enum(ESTADOS)

/** El nombre de un proyecto nuevo; que sirva para una carpeta lo dice `problemaNombreProyecto`. */
export const NombreProyecto = z.string().max(LIMITE_NOMBRE_PROYECTO * 2)

/** Una maqueta de la sección Diseño: relativa a `docs/diseno/`, sin salir de ahí (se comprueba otra vez al leer). */
export const ArchivoMaqueta = z
  .string()
  .min(1)
  .max(512)
  .refine((r) => !r.split('/').includes('..') && !r.includes(':') && !r.includes('\\') && !r.startsWith('/'))

export const PedidoDisenoEsquema = z.union([
  z.literal('empezar'),
  // Tres opciones (DI-I5, D-363): también Otras tres, cuando la maqueta ya tiene versiones.
  z.object({ tipo: z.literal('opciones'), maqueta: ArchivoMaqueta }),
  // Más como esta: otras tres a partir de una versión.
  z.object({ tipo: z.literal('mas-como'), maqueta: ArchivoMaqueta, version: ArchivoMaqueta }),
  // Mezclar dos: la maqueta de hoy o versiones suyas.
  z.object({
    tipo: z.literal('mezclar'),
    maqueta: ArchivoMaqueta,
    dos: z.tuple([ArchivoMaqueta, ArchivoMaqueta]),
  }),
  z.object({ tipo: z.literal('direccion') }),
])
