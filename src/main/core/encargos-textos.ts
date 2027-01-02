// Lo que se les dice a las IA de los encargos (T-339, D-414; `modulos/paralelo/encargos.md`): el mensaje con que empieza
// un frente, los que lo despiertan, lo que ve el chat del proyecto y cómo se lee lo que pasan a las herramientas.
import { haceCuanto, ordenCorta } from '../../compartido/encargos-vista'
import { cierreEnTexto } from './cierre'
import { colaEnTexto } from './cola'
import { completaDe, type ReglaCompleta, verCompleta } from './completa'
import { ENCABEZADO, type Estancado, esperaDeMas, fallaSeguido, NO_LO_ESCRIBIO } from './director'
import {
  type Aviso,
  type Borrador,
  COMPLETA,
  CORRIDA,
  type ComoEsta,
  comoEsta,
  conLosDeAtras,
  corridasDe,
  corriendo,
  type DatosEncargos,
  type Encargo,
  ESPERA_DECISION_MS,
  estaEn,
  estaFrenada,
  type Falla,
  frenadosPorPapelera,
  hastaQueDecida,
  horaEnTexto,
  loQueCambia,
  lugarEnLaFila,
  mismoProyecto,
  ordenDeLaCola,
  pedidoDe,
  porQueEspera,
  programaDelTurno,
  queEspera,
  quienEs,
  quienLoOcupa,
  type Situacion,
  sinJuntarse,
  sinPapelera,
  terminado,
  turnosDe,
} from './encargos'
import { porGrupo, porQueFrena } from './frenos'
import { comoHacerLugar } from './papelera'
import { type CosaPorRepartir, type ListaPorRepartir, porQueNo } from './repartir'

export type HerramientaEncargos = 'frentes_ver' | 'encargo' | 'cola' | 'turno' | 'correr' | 'encargo_cerrar'
/** Quién usa las herramientas: el chat del proyecto o la IA de un frente con su encargo. */
export type RolEncargos = 'chat' | 'frente'

const lista = (xs: readonly string[]) => xs.map((x) => `\`${x}\``).join(', ')
const corta = (xs: readonly string[], n = 12) =>
  xs.length > n ? `${lista(xs.slice(0, n))} y ${xs.length - n} más` : lista(xs)

/**
 * Lo que sabe el chat de un proyecto que trabaja por encargos, en su instrucción: Claude carga las herramientas de un
 * conector solo por su nombre, y sin esto hacía él todo lo que se le pedía (PA-I17).
 */
export const INSTRUCCION_ENCARGOS =
  'Este proyecto trabaja por encargos: el trabajo de un frente lo hace otra IA, en su propia copia, y tú lo repartes. ' +
  'Cuando el usuario pide algo que es de un frente, no lo hagas tú: déjale un encargo con la herramienta `encargo` del ' +
  'conector `iridium`, uno por cosa, y cuéntaselo. Antes lee lo justo para escribirlo bien: la otra IA solo sabe lo que ' +
  'pongas ahí. Si pide varias cosas a la vez, van a la vez. `frentes_ver` dice cómo van. No te quedes esperándolos: ' +
  'cuando terminen, se frenen o se estanquen (más de una hora esperando un turno, o dos corridas seguidas con error), ' +
  'Iridium te escribe. Los conduces tú, con la misma herramienta: mira por qué y escríbele, adelántalo, di que siga o ' +
  'ciérralo si ya está junto. Unas pruebas las puedes correr sin pedir la carpeta: `correr` las hace sobre lo último ' +
  'guardado en git y te escribe cómo salieron. La cola también la diriges tú, con `cola`: la detienes, la sueltas ' +
  'o pides que entre la versión nueva de Iridium. Saltarse una ' +
  'comprobación lo decide el usuario. Haces tú lo que no es de ' +
  'ningún frente (los documentos generales, una respuesta, algo chico que tarda menos que encargarlo); para cambiar en ' +
  'la carpeta algo de un frente, pídela antes con `turno`. Lo que cambies tú en la carpeta, también los documentos ' +
  'generales, guárdalo en git antes de terminar tu respuesta: los frentes juntan ahí lo suyo. El motor ' +
  'del juego y las pruebas pesadas se abren solo con `correr`, nunca de otra forma.'

/** Cómo se trabaja un encargo: va en su primer mensaje, porque el framework todavía no lo dice. */
function comoSeTrabaja(proyecto: string, e: Encargo): string {
  const mete = loQueCambia(e).length > 0
  return [
    '## Cómo se trabaja',
    '1. Prepara todo en esta copia y guárdalo en git. La carpeta del proyecto es ' +
      `\`${proyecto}\`: puedes leerla, y no cambies nada en ella sin su turno.`,
    `2. ${mete ? 'Cuando lo tengas listo' : 'Si necesitas trabajar en la carpeta del proyecto'}, pide la carpeta con ` +
      `\`turno\`${e.motor ? ' (con `motor: true` si vas a abrir el motor)' : ''}. Antes de dártela, Iridium junta tu ` +
      'copia y lleva lo que entregas. Pídela con todo preparado: mientras la tienes, los demás frentes esperan. Lo que ' +
      'git no guarda (modelos, texturas) no lo copies tú al proyecto: si no está en lo que entregas, nómbralo en ' +
      '`entrega` al pedirla, y lo lleva Iridium sin pisar lo de otro. Una carpeta suma y cambia lo que trae tu copia; ' +
      'del proyecto se borra solo lo que nombres en `borra`. Lo que se arma en el proyecto y no en tu copia (una versión ' +
      'jugable) va en `arma`, y queda solo en el proyecto: no vuelve a tu copia. Si te equivocaste, vuelve a pedirla con lo corregido o retira el pedido con la acción ' +
      '`cancelar`.',
    '3. Con la carpeta, trabaja en ella por su ruta, solo sobre lo que dice el encargo, y guarda en git nombrando tus ' +
      'archivos (nunca `git add -A`: otra IA puede tener algo suyo ahí). El motor y las pruebas pesadas se abren con ' +
      '`correr`, nunca por tu cuenta. Si en la carpeta solo necesitas correr algo (compilar, probar, sacar fotos con el ' +
      'motor), no la pidas con `turno`: `correr` con `carpeta: true` te la da solo para esa orden y la suelta al ' +
      'terminar, así nadie espera mientras lees el resultado. Si la orden cambia archivos que guarda git, no se suelta ' +
      'hasta que los guardes tú.',
    '4. Suéltala con `turno` apenas termines de usarla. Si hay que corregir, suéltala, corrige en tu copia y vuelve a ' +
      'pedirla: ir y volver no cuesta nada.',
    '5. Otro frente puede cambiar los mismos archivos de código a la vez: es normal, y se une al juntar. Si te toca ' +
      'unirlos, conserva lo de los dos; y si el proyecto cambió mientras trabajabas, Iridium lo trae a tu copia y te ' +
      'pide compilar y probar todo junto antes de dejarte entrar.',
    '6. Los documentos de tu frente se escriben en la copia, después de soltarla.',
    '7. Si terminas tu respuesta para esperar (un programa, un turno), di en ella en qué estabas, qué probaste y no ' +
      'anduvo, y qué sigue: si la espera es larga, sigues en otra conversación, que solo sabe eso y lo que esté en tu copia.',
    '8. Lo que haya que corregir se corrige antes de cerrar: después, ya es otro encargo. Al terminar, `encargo_cerrar` ' +
      'con cada parte que pide; dice qué falta si algo no está. Si una herramienta te dice que esperes, termina tu respuesta: ' +
      'Iridium te escribe cuando te toque.',
  ].join('\n')
}

export interface DatosMensaje {
  proyecto: string
  /** Lo que pidió traer y no estaba. */
  faltan?: readonly string[]
  /** Su copia ya tiene trabajo de antes, de una conversación que se perdió. */
  sigue?: boolean
  /** Las pruebas completas las corre Iridium (E-195). */
  completa?: ReglaCompleta | null
}

/** Qué prueba un encargo en un proyecto donde la suite completa la corre Iridium (E-195). */
const quePrueba = (r: ReglaCompleta): string =>
  '## Qué pruebas corres\nLos tipos, el lint y las pruebas de lo que tocaste; cómo se eligen lo dice el `AGENTS.md` del ' +
  `proyecto. Las completas (\`${r.orden}\`) no: las corre Iridium sola cada ${r.cada} encargos juntados y, si algo falla, ` +
  'le encarga el arreglo al frente que lo rompió. Al evaluador tampoco se las pidas: díselo en su pedido.'

/** El primer mensaje de la conversación de un encargo. */
export function mensajeDeEncargo(e: Encargo, m: DatosMensaje): string {
  const partes = [
    `Encargo ${e.id}: ${e.titulo} (frente ${e.frente}, \`docs/modulos/${e.frente}/\`).`,
    `## Qué lograr\n${e.lograr}`,
  ]
  if (e.sabe) partes.push(`## Lo que ya se sabe\n${e.sabe}`)
  const evaluador = e.sinEvaluador
    ? `No lleva evaluador aparte: ${e.sinEvaluador}`
    : 'Si deja algo para comprobar, lo mira un evaluador aparte antes de cerrar.'
  if (e.tipo === 'investigacion')
    partes.push(
      '## Es una investigación\nAntes de buscar, lee `referencias/investigar.md` del framework (está al lado de tu guía, `encargo.md`) y síguela entera: las ' +
        'vueltas de búsqueda, las fuentes que se abren y se leen, lo que se repasa y los criterios que se le pasan al ' +
        'evaluador, además de los de abajo.',
    )
  partes.push(`## Cómo se comprueba\n${[e.comprobar, evaluador].filter(Boolean).join('\n')}`)
  if (e.noTocar) partes.push(`## Qué no tocar\n${e.noTocar}`)
  const archivos: string[] = []
  if (e.cambia.length) archivos.push(`- Cambias en el proyecto: ${lista(e.cambia)}`)
  if (e.trae.length) archivos.push(`- Ya están en tu copia, traídos del proyecto: ${lista(e.trae)}`)
  for (const x of e.entrega)
    archivos.push(`- Entregas: \`${x.de}\` de tu copia va a \`${x.a}\` del proyecto (lo lleva Iridium)`)
  if (e.arma?.length)
    archivos.push(
      `- Se arma en el proyecto, no en tu copia: ${lista(e.arma)}. No hace falta tenerlo en la copia para pedir la carpeta, y no vuelve a ella al soltarla`,
    )
  if (e.hoja)
    archivos.push(
      `- La hoja de datos, \`${e.hoja}\`: medidas, ejes, puntos de agarre y nombres de lo que entregas, para que otra ` +
        'IA lo use sin abrirlo. Sin ella no se da la carpeta',
    )
  if (m.faltan?.length) archivos.push(`- No estaban en el proyecto: ${lista(m.faltan)}`)
  if (archivos.length) partes.push(`## Archivos\n${archivos.join('\n')}`)
  if (m.completa) partes.push(quePrueba(m.completa))
  partes.push(comoSeTrabaja(m.proyecto, e))
  if (m.sigue)
    partes.push(
      'Este encargo ya se había empezado y su conversación se perdió: antes de seguir, mira en git y en la copia qué ' +
        'quedó hecho.',
    )
  return partes.join('\n\n')
}

function avisoEnTexto(a: Aviso, e: Encargo, proyecto: string): string {
  switch (a.por) {
    case 'turno':
      return (
        `Ya tienes la carpeta del proyecto (\`${proyecto}\`), con tu copia junta${e.entrega.length ? ' y lo que entregas en su lugar' : ''}. ` +
        `Haz lo que te faltaba, comprueba que ande con lo que ya hay y suéltala con \`turno\`.${a.pesado ? `\n\n${a.pesado}` : ''}`
      )
    case 'programa':
      return `Terminó «${a.detalle ?? 'lo que corría'}». Mira cómo salió con \`correr\`, sin orden.${a.quedo ? ` ${a.quedo}` : ''}`
    case 'colgado':
      return (
        `Iridium cortó «${a.detalle ?? 'lo que corría'}» por colgado: ${a.motivo ?? 'no avanzaba'}. Cerró todo lo que ` +
        `había abierto y soltó el turno, que otros esperaban.${a.quedo ? ` ${a.quedo}` : ''} Busca qué lo dejó esperando y ` +
        'arréglalo antes de volver a correrlo: que cierre también lo que no terminó de abrir y que tenga un tope de ' +
        'tiempo propio. Si se cuelga otra vez, el encargo queda frenado. Si no estaba colgado, di con `minutos` cuánto ' +
        `puede tardar.\n\nLo último que escribió:\n${a.final || '(nada)'}`
      )
    case 'duda':
      return (
        `«${a.detalle ?? 'Lo que corre'}» puede estar colgado: ${a.motivo ?? 'no avanza'}. Sigue abierto, con su turno. ` +
        'Mira si avanza: si está colgado, ciérralo con `correr` y `cerrar: true`, y corrígelo; si es normal, usa ' +
        '`correr` sin orden y con `minutos`: cuánto puede tardar en total. Después termina tu respuesta.\n\n' +
        `Lo último que escribió:\n${a.final || '(nada)'}`
      )
    case 'negado':
      return `No se te pudo dar la carpeta: ${a.detalle ?? 'algo no coincide'}. Arréglalo en tu copia y vuelve a pedirla.`
    case 'director':
      return (
        `El Director del proyecto te escribe sobre el encargo ${e.id}:\n\n${a.detalle ?? ''}\n\n` +
        (a.motivo
          ? `Iridium ya retiró de la fila lo que esperabas («${a.motivo}»): no se corre ni te llega. `
          : '') +
        'Si contradice tu encargo, vale esto.'
      )
    case 'soltar':
      return (
        `El usuario abrió ${a.detalle ?? 'su motor'} en la PC. Guarda lo tuyo, cierra lo que abriste y suelta la carpeta ` +
        'con `turno` cuanto antes; después la vuelves a pedir.'
      )
    case 'cerrar-motor':
      return (
        `El usuario espera la PC para probar y «${a.detalle ?? 'tu orden'}» dejó el motor abierto. Guarda lo tuyo y ciérralo ` +
        'ahora (`correr` con `cerrar: true` lo cierra a la fuerza). Conservas tu lugar: lo que pidas corre cuando él termine.'
      )
    case 'cerrar':
      return (
        `Terminaste de responder sin cerrar el encargo ${e.id} ni decir qué esperas. Si está hecho, ciérralo con ` +
        '`encargo_cerrar`; si no, sigue. Si necesitas algo del usuario, déjalo como Q-n en el `estado.md` de tu frente ' +
        'y ciérralo diciendo en `falta` qué queda.'
      )
  }
}

/** El mensaje que despierta a un frente quieto. */
export function mensajeDeAvisos(e: Encargo, avisos: readonly Aviso[], proyecto: string): string {
  return avisos.map((a) => avisoEnTexto(a, e, proyecto)).join('\n\n')
}

const PARTE = `${ENCABEZADO}ya puede entrar a la carpeta del proyecto.\n${NO_LO_ESCRIBIO}.\n\n`
/**
 * El que lo despierta entre una parte y otra. Empieza como los que despiertan al chat del proyecto: se ve como una línea
 * de Iridium, igual si sigue en su conversación, si se resume o si empieza otra.
 */
export const mensajeDeParte = (e: Encargo, proyecto: string): string =>
  `${PARTE}${mensajeDeAvisos(e, e.avisos, proyecto)}`

/** El encargo entero, con los turnos y los programas que tiene: lo que recibe otra conversación para seguirlo (D-422). */
export function mensajeParaSeguir(
  e: Encargo,
  d: DatosEncargos,
  completa: ReglaCompleta | null = null,
): string {
  const q = quienEs(e)
  const carpeta = turnosDe(d, q).find((t) => t.que === 'carpeta')
  const seCopian = (e.pesado?.dichas ?? []).filter((r) => !e.arma?.some((a) => estaEn(r, a)))
  return [
    mensajeDeEncargo(e, { proyecto: e.proyecto, completa }),
    '## Lo que tienes ahora',
    [
      carpeta?.porOrden
        ? '- La carpeta del proyecto está dada solo para tu orden: se suelta sola al terminar.'
        : carpeta
          ? `- Tienes la carpeta del proyecto (\`${e.proyecto}\`): termina lo que hacías en ella y suéltala.`
          : '- No tienes la carpeta del proyecto: si la necesitas, pídela con `turno`.',
      ...corriendo(d, q).map((p) => `- Sigue corriendo «${p.orden}»: Iridium te avisa cuando termine.`),
      ...(seCopian.length
        ? [
            `- Cada vez que recibes la carpeta, Iridium copia antes ${lista(seCopian)}, que pesa mucho y git ignora: si todo ` +
              'lo que tiene se vuelve a armar en el proyecto, nómbralo en `arma` al pedirla; si no, déjalo así.',
          ]
        : []),
    ].join('\n'),
  ].join('\n\n')
}

const DE_IRIDIUM = [
  /^Encargo E-\d+: [\s\S]*? \(frente [^\n]*, `docs\/modulos\//,
  /^El encargo E-\d+ se cortó sin terminar\. /,
  /^Ya tienes la carpeta del proyecto \(`/,
  /^Terminó «[\s\S]*»\. Mira cómo salió con `correr`/,
  /^No se te pudo dar la carpeta: /,
  /^El usuario abrió [\s\S]* en la PC\. Guarda lo tuyo/,
  /^Terminaste de responder sin cerrar el encargo E-\d+ /,
  /^El Director del proyecto te escribe sobre el encargo E-\d+:/,
  /^Iridium cortó «[\s\S]*» por colgado: /,
  /^«[\s\S]*» puede estar colgado: [\s\S]*Sigue abierto, con su turno\./,
]
/** Si a la IA de un frente se lo escribió Iridium, no el usuario. */
export const esDeEncargos = (texto: string): boolean => DE_IRIDIUM.some((x) => x.test(texto))

/** Donde empieza lo que se le suma a una conversación nueva (`relevo.ts`), que no es parte del aviso. */
const RELEVO = '\n\n## De dónde vienes\nEsta conversación sigue a otra'
/** Cada aviso y cómo se cuenta, con las palabras de quien lee la conversación. */
const CUENTA: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/El encargo (E-\d+) se cortó sin terminar\. /g, (m) => `el encargo ${m[1]} se cortó y tiene que seguirlo`],
  [/Ya tienes la carpeta del proyecto \(`/g, () => 'ya puede entrar a la carpeta del proyecto'],
  [/Terminó «([\s\S]*?)»\. Mira cómo salió con `correr`/g, (m) => `terminó «${corto(m[1])}»`],
  [
    /No se te pudo dar la carpeta: ([\s\S]*?)\. Arréglalo en tu copia/g,
    (m) => `no se le pudo dar la carpeta: ${corto(m[1])}`,
  ],
  [
    /El usuario abrió ([\s\S]*?) en la PC\. Guarda lo tuyo/g,
    (m) => `abriste ${corto(m[1])} y tiene que soltar la carpeta`,
  ],
  [
    /Terminaste de responder sin cerrar el encargo (E-\d+) /g,
    (m) => `respondió sin cerrar el encargo ${m[1]}`,
  ],
  [
    /El Director del proyecto te escribe sobre el encargo E-\d+:\n\n([\s\S]*?)\n\n/g,
    (m) => `el Director le escribió: ${corto(m[1])}`,
  ],
  [/Iridium cortó «([\s\S]*?)» por colgado: /g, (m) => `se cortó «${corto(m[1])}», que estaba colgado`],
  [
    /«([^«»]*)» puede estar colgado: [^\n]*Sigue abierto, con su turno\./g,
    (m) => `«${corto(m[1])}» puede estar colgado`,
  ],
]
function corto(texto = ''): string {
  const t = texto.replace(/\s+/g, ' ').trim()
  return t.length > 140 ? `${t.slice(0, 140).trimEnd()}…` : t
}

/** Lo que Iridium le escribió a la IA de un frente: su línea y el mensaje entero (T-360); null si no es suyo. */
export function leerDeEncargos(texto: string): { linea: string; entero: string } | null {
  const parte = texto.startsWith(PARTE)
  if (!parte && !esDeEncargos(texto)) return null
  // El de entre una parte y otra lleva delante lo que lo hace una línea: el aviso viene después.
  const entero = (texto.split(RELEVO)[0] ?? texto).slice(parte ? PARTE.length : 0).trim()
  const titulo = /^Encargo E-\d+: ([\s\S]*?) \(frente /.exec(entero)?.[1]
  if (titulo !== undefined) {
    const otraVez = entero.includes('\n\nEste encargo ya se había empezado y su conversación se perdió')
    return {
      linea: `Iridium le ${otraVez ? 'volvió a dar' : 'dio'} a la IA el encargo «${corto(titulo)}»`,
      entero,
    }
  }
  const cuentas = CUENTA.flatMap(([regla, cuenta]) =>
    [...entero.matchAll(regla)].map((m) => ({ donde: m.index, cuenta: cuenta(m) })),
  ).sort((a, b) => a.donde - b.donde)
  return { linea: `Iridium le contó a la IA: ${cuentas.map((c) => c.cuenta).join('; ')}`, entero }
}

/** El que retoma uno que se cortó o se frenó, en su misma conversación. */
export function mensajeRetomar(e: Encargo, tieneLaCarpeta: boolean, proyecto: string): string {
  return (
    `El encargo ${e.id} se cortó sin terminar. Revisa qué quedó hecho y sigue. ` +
    (tieneLaCarpeta
      ? `Todavía tienes la carpeta del proyecto (\`${proyecto}\`): termina lo que hacías en ella y suéltala.`
      : 'No tienes la carpeta del proyecto: si la necesitas, pídela con `turno`.')
  )
}

// ── Lo que ve el chat del proyecto ───────────────────────────────────────────────────────────────────────────────

const ESTADO: Record<ComoEsta, string> = {
  cola: 'en la cola',
  trabajando: 'trabajando',
  programa: 'corre un programa, con su IA apagada',
  fila: 'en la fila, con su IA apagada',
  sigue: 'por seguir, con su IA apagada',
  hecho: 'hecho',
  frenado: 'frenado',
  cancelado: 'cancelado',
}

const cuando = (ms: number) =>
  new Date(ms).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

const DE_QUE = { carpeta: 'la carpeta', motor: 'el motor', pruebas: 'las pruebas' }

/** «en la fila, 3.º para las pruebas, con su IA apagada». */
function estadoEnTexto(d: DatosEncargos, e: Encargo, s: Situacion): string {
  if (e.estado === 'cola')
    return e.cortado
      ? 'se cortó y sigue solo'
      : e.arranque === 'ya'
        ? 'por empezar a la fuerza'
        : e.arranque === 'mano'
          ? 'para empezar a mano'
          : ESTADO.cola
  const como = comoEsta(d, e, s)
  const suyo = como === 'fila' ? lugarEnLaFila(d, e) : null
  return suyo ? `en la fila, ${suyo.lugar}.º para ${DE_QUE[suyo.que]}, con su IA apagada` : ESTADO[como]
}

const MINUTOS_DECISION = ESPERA_DECISION_MS / 60_000
const hace = (desde: number, ahora: number) =>
  `hace ${haceCuanto(desde, ahora).replace('recién', 'un momento')}`
const lasFallas = (fallas: readonly Falla[], ahora: number) =>
  fallas.map((f) => `«${ordenCorta(f.orden)}» (código ${f.codigo}, ${hace(f.cuando, ahora)})`).join(' y ')

/** Lo que tiene estancado a uno (T-463), para quien lo mira; vacío si nada. */
function loEstancado(d: DatosEncargos, e: Encargo, ahora: number): string {
  const espera = esperaDeMas(d, e, ahora)
  const fallas = fallaSeguido(e)
  const partes = [
    espera === null ? '' : ' Estancado: lleva más de una hora esperando el mismo turno.',
    fallas ? ` Sus últimas ${fallas.length} corridas terminaron con error: ${lasFallas(fallas, ahora)}.` : '',
    !fallas || e.decide !== undefined ? '' : ` La próxima espera ${MINUTOS_DECISION} minutos a que decidas.`,
    fallas && hastaQueDecida(e, ahora) !== null
      ? ' Con `encargo`: «seguir» la deja correr ya; «escribir», con otra indicación.'
      : '',
  ]
  return partes.join('')
}

/** Quién tiene lo que espera y qué corre ahí; vacío si no es un turno de alguien. */
function quienLoTiene(d: DatosEncargos, e: Encargo, ahora: number): string {
  const partes = (e.pide?.turnos ?? []).flatMap((r) => {
    if (turnosDe(d, quienEs(e)).some((t) => t.que === r)) return []
    const t = quienLoOcupa(d.turnos, r, e.proyecto)
    if (!t) return []
    const p = programaDelTurno(d, t)
    const deAca = mismoProyecto(t.proyecto, e.proyecto)
    return `${DE_QUE[r]}: ${deAca ? nombreEnFila(d, t.encargo) : 'un frente de otro proyecto'}, desde ${hace(t.desde, ahora)}${
      p ? `, y corre ${deAca ? `«${ordenCorta(p.orden)}» ` : 'algo '}desde ${hace(p.nacio, ahora)}` : ''
    }`
  })
  return partes.length ? ` Lo tiene ahora: ${partes.join('; ')}.` : ''
}

const nombreEnFila = (d: DatosEncargos, id: string) =>
  id === 'chat'
    ? 'el chat del proyecto'
    : id === CORRIDA
      ? 'la corrida que pediste'
      : id === COMPLETA
        ? 'Iridium, para las pruebas completas'
        : `${id} «${d.encargos.find((e) => e.id === id)?.titulo ?? ''}»`

/** Un estancado, para el mensaje que despierta al Director: qué espera y desde cuándo, quién lo tiene, qué falló y los de atrás. */
export function detalleDeEstancado(d: DatosEncargos, x: Estancado, s: Situacion, ahora: number): string {
  const e = d.encargos.find((y) => y.id === x.encargo.id) ?? x.encargo
  const atras = conLosDeAtras(d, e.proyecto, s, (o) => o.id === e.id).detras
  const motivo = queEspera(d, e.id, s)
  return (
    `${e.id} «${e.titulo}» (${e.frente}):` +
    (x.espera === undefined
      ? ''
      : ` espera desde ${horaEnTexto(x.espera, ahora)} (${hace(x.espera, ahora)})${
          e.pide?.orden ? ` para correr «${ordenCorta(e.pide.orden)}»` : ''
        }.${motivo ? ` ${motivo}.` : ''}${quienLoTiene(d, e, ahora)}`) +
    (x.fallas
      ? ` sus últimas ${x.fallas.length} corridas terminaron con error: ${lasFallas(x.fallas, ahora)}.` +
        (x.espera === undefined && e.pide && motivo ? ` ${motivo}.` : '')
      : '') +
    (atras.length ? ` Dependen de él: ${atras.map((o) => o.id).join(', ')}.` : ' Nadie depende de él.')
  )
}

/** Desde cuándo espera, qué va a correr, cuántas corridas le fallaron y si el Director lo adelantó (T-463). */
function comoViene(d: DatosEncargos, e: Encargo, ahora: number): string {
  const { corridas, fallaron } = corridasDe(e)
  return [
    e.pide ? ` Lo pidió hace ${haceCuanto(e.pide.desde, ahora).replace('recién', 'un momento')}` : '',
    e.pide?.orden ? `, para «${ordenCorta(e.pide.orden)}»` : '',
    e.pide ? '.' : '',
    corridas ? ` Corridas: ${corridas}${fallaron ? `, ${fallaron} con error` : ''}.` : '',
    e.prioridad ? ` Lo pusiste ${e.prioridad}.º en el orden.` : '',
    loEstancado(d, e, ahora),
  ].join('')
}

/** `frentes_ver`. */
export function textoDeFrentes(
  d: DatosEncargos,
  proyecto: string,
  s: Situacion,
  frentes: readonly string[],
  ahora = Date.now(),
  regla: ReglaCompleta | null = null,
): string {
  const suyos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto))
  const abiertos = suyos.filter((e) => !terminado(e)).sort((a, b) => a.orden - b.orden)
  // Los que no empezaron, en el orden en que arrancan: lo pudo cambiar el usuario desde Frentes (E-213).
  const cola = ordenDeLaCola(d).filter((e) => abiertos.includes(e))
  const enOrden = [...abiertos.filter((e) => !cola.includes(e)), ...cola]
  const partes: string[] = []
  if (estaFrenada(d, proyecto))
    partes.push(
      'El usuario frenó la cola con Frenar todo: nada empieza ni sigue hasta que la reanude en Frentes. Puedes dejar encargos, que esperan.',
    )
  partes.push(...colaEnTexto(d, proyecto, s, ahora))
  partes.push(
    abiertos.length
      ? `Encargos abiertos${cola.length > 1 ? ' (los que no empezaron, en el orden en que arrancan)' : ''}:\n${enOrden
          .map((e) => {
            const espera = queEspera(d, e.id, s)
            const cambia = loQueCambia(e)
            const estado = estadoEnTexto(d, e, s)
            // Sin lugar en la papelera no trabaja: lo dice su motivo (T-407).
            const como =
              sinPapelera(d, e) || sinJuntarse(d, e, s)
                ? `${espera?.replace(/^F/, 'f')}.`
                : `${estado}.${espera ? ` ${espera}.` : ''}`
            return (
              `- ${e.id} «${e.titulo}» (${e.frente}): ${como}${comoViene(d, e, ahora)}` +
              `${cambia.length ? ` Cambia ${corta(cambia, 6)}.` : ''}`
            )
          })
          .join('\n')}`
      : 'No hay encargos abiertos.',
  )
  const faltas = abiertos.flatMap((e) => sinPapelera(d, e) ?? [])
  if (faltas.length) {
    const { esperan, detras } = frenadosPorPapelera(d, proyecto, s)
    const deAtras = detras.length ? ` Detrás esperan: ${detras.map((e) => e.id).join(', ')}.` : ''
    partes.push(
      `Frenados por la papelera de Iridium: ${esperan.length + detras.length}. Sin lugar: ` +
        `${esperan.map((e) => e.id).join(', ')}.${deAtras} Iridium ya borra solo lo viejo y no alcanzó. Díselo al ` +
        'usuario: lo que queda lo decide él, no lo borres tú. Le aparece en Frentes › Ahora. Lo que lee ahí: ' +
        `«${comoHacerLugar(faltas)}»`,
    )
  }
  const frenos = (s.frenos ?? []).filter(
    (f) =>
      mismoProyecto(f.proyecto, proyecto) &&
      (!f.encargo || abiertos.some((e) => sinJuntarse(d, e, s)?.encargo === f.encargo)),
  )
  for (const suyos of porGrupo(frenos).values())
    partes.push(
      `Frenados sin poder juntarse desde hace ${haceCuanto(Math.min(...suyos.map((f) => f.desde)), ahora)}: ` +
        `${suyos.map((f) => f.encargo ?? `el frente ${f.frente}`).join(', ')}, porque ${porQueFrena(suyos)}. ` +
        'Iridium no guarda ni deshace nada: si es tuyo, resuélvelo ahora; si no sabes de quién es, míralo y díselo al ' +
        'usuario, sin descartar nada. Al resolverse, se juntan solos.',
    )
  const corrida = { proyecto, encargo: CORRIDA }
  const pedida = pedidoDe(d, corrida)
  if (pedida)
    partes.push(
      `La corrida que pediste, «${ordenCorta(pedida.orden ?? '')}», está en la fila ${hace(pedida.desde, ahora).replace('hace', 'desde hace')}. ` +
        `${porQueEspera(d, corrida, s) ?? 'Empieza en un momento'}. La retiras con \`turno\` y la acción cancelar.`,
    )
  const completa = completaDe(d, proyecto)
  if (regla && completa) {
    const v = verCompleta(completa, regla)
    partes.push(
      `Las pruebas completas (\`${regla.orden}\`) las corre Iridium sola, no las encargues: ${v.titulo.replace(/^[A-Z]/, (x) => x.toLowerCase())}. ` +
        `${v.detalle}${v.cuando === undefined ? '' : ` (${hace(v.cuando, ahora)})`}.`,
    )
  }
  const turnos = d.turnos.filter((t) => t.que !== 'carpeta' || mismoProyecto(t.proyecto, proyecto))
  const QUE = { carpeta: 'La carpeta del proyecto', motor: 'El motor', pruebas: 'Las pruebas pesadas' }
  for (const t of turnos) {
    const deAca = mismoProyecto(t.proyecto, proyecto)
    const p = programaDelTurno(d, t)
    const corre = p
      ? `, corre ${deAca ? `«${ordenCorta(p.orden)}» ` : ''}desde hace ${haceCuanto(p.nacio, ahora).replace('recién', 'un momento')} ` +
        `(${cuando(p.nacio)})${p.avisado ? '. Puede estar colgado: ya se avisó' : t.alargada ? '. Entró como corta y tarda más de lo que suele' : ''}`
      : ''
    partes.push(
      `${t.corta ? 'Las pruebas cortas, al lado de las largas' : QUE[t.que]}: ${deAca ? nombreEnFila(d, t.encargo) : 'un frente de otro proyecto'}` +
        `${t.paso === 'dando' ? ', se está preparando' : p ? corre : t.paso === 'retenido' ? ', sin nadie trabajando' : ''}.`,
    )
  }
  if (!turnos.length) partes.push('Nadie tiene la carpeta, el motor ni las pruebas.')
  const ultimos = suyos.filter((e) => e.estado === 'hecho' && e.juntado !== undefined).slice(-5)
  if (ultimos.length)
    partes.push(
      `Los últimos que terminaron:\n${ultimos.map((e) => `- ${e.id} «${e.titulo}» (${e.frente}): ${e.resumen ?? ''}`).join('\n')}`,
    )
  partes.push(
    frentes.length ? `Los frentes del proyecto: ${lista(frentes)}.` : 'El proyecto todavía no tiene frentes.',
  )
  return partes.join('\n\n')
}

/** Cuántas cosas entran en la lista: una ruta larga no puede llenar la conversación. */
const TOPE_LISTA = 40

/** `frentes_ver` con `repartir` (PA-I21): lo que Iridium podría repartir solo y por qué no lo demás. */
export function textoParaRepartir(l: ListaPorRepartir): string {
  const cosa = (c: CosaPorRepartir) =>
    `«${c.que}» (${[c.frente ?? 'sin frente', c.tamano ?? 'sin tamaño'].join(', ')}; de ${c.de})`
  const listaDe = (cs: readonly CosaPorRepartir[], linea: (c: CosaPorRepartir, i: number) => string) =>
    [
      ...cs.slice(0, TOPE_LISTA).map(linea),
      ...(cs.length > TOPE_LISTA ? [`Y ${cs.length - TOPE_LISTA} más, en las rutas de sus frentes.`] : []),
    ].join('\n')
  const freno = l.freno
  const entran = l.cosas.filter((c) => c.motivo === (freno?.motivo ?? null))
  const afuera = l.cosas.filter((c) => !entran.includes(c))
  const partes = [
    'Lo que Iridium podría repartir solo en este proyecto. Es para contárselo al usuario: Iridium todavía no reparte ' +
      'nada de esta lista, y tú tampoco dejes un encargo de acá si no te lo pide. Si te lo pide, un paso de un frente entra a ' +
      'la cola con `cola`, la acción llenar y su nombre. Los motivos están dichos para él.',
  ]
  const numerada = listaDe(entran, (c, i) => `${i + 1}. ${cosa(c)}`)
  if (freno)
    partes.push(
      `Ahora no repartiría nada: ${porQueNo(freno)}.${entran.length ? ` Cuando eso pase, iría en este orden:\n${numerada}` : ''}`,
    )
  else
    partes.push(
      entran.length ? `Podría repartir, en este orden:\n${numerada}` : 'No hay nada para repartir ahora.',
    )
  if (afuera.length)
    partes.push(
      `Lo que queda afuera y por qué:\n${listaDe(afuera, (c) => `- ${cosa(c)}: ${c.motivo ? porQueNo({ motivo: c.motivo, ...(c.detalle ? { detalle: c.detalle } : {}) }) : ''}.`)}`,
    )
  return partes.join('\n\n')
}

/** Lo que va delante del próximo mensaje del usuario al chat del proyecto; null si no hay nada que contar. */
export function novedadesEnTexto(
  d: DatosEncargos,
  proyecto: string,
  sinContar: readonly Encargo[],
): string | null {
  const lineas = sinContar.map((e) =>
    e.estado === 'hecho'
      ? e.cierre
        ? [
            `- ${e.id} «${e.titulo}» (${e.frente}) terminó y ya está junto:`,
            ...cierreEnTexto({ ...e, cierre: e.cierre }),
          ].join('\n')
        : `- ${e.id} «${e.titulo}» (${e.frente}) terminó y ya está junto: ${e.resumen ?? ''}`
      : `- ${e.id} «${e.titulo}» (${e.frente}) quedó frenado${
          e.frenadoPor === 'usuario'
            ? ' porque el usuario lo detuvo'
            : `: ${
                e.frenadoPor === 'colgado'
                  ? 'lo que corre se colgó dos veces e Iridium lo cortó'
                  : e.frenadoPor === 'error'
                    ? 'falló'
                    : 'no cerró ni dijo qué esperaba'
              }, y no sigue solo`
        }`,
  )
  for (const x of d.porContar ?? []) if (mismoProyecto(x.proyecto, proyecto)) lineas.push(`- ${x.texto}`)
  const chat = { proyecto, encargo: 'chat' }
  if (turnosDe(d, chat).some((t) => t.que === 'carpeta'))
    lineas.push(
      '- La carpeta del proyecto la tienes tú: mira si quedó algo a medias, guárdalo en git y suéltala con `turno`. ' +
        'Mientras tanto, los frentes esperan',
    )
  if (estaFrenada(d, proyecto))
    lineas.push(
      '- El usuario frenó la cola con Frenar todo: nada empieza ni sigue hasta que la reanude en Frentes',
    )
  for (const p of [chat, { proyecto, encargo: CORRIDA }].flatMap((q) => corriendo(d, q)))
    lineas.push(`- Sigue corriendo «${p.orden}», que lanzaste tú`)
  return lineas.length ? lineas.join('\n') : null
}

// ── Leer lo que pasa la IA ───────────────────────────────────────────────────────────────────────────────────────

const textoDe = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
export const textosDe = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : typeof v === 'string' ? [v] : []

/** Lo que nombra un encargo de lo que pasó la IA; lo que no vino, no está. */
export function leerCambios(args: Record<string, unknown>): Partial<Omit<Borrador, 'proyecto' | 'frente'>> {
  const c: Partial<Omit<Borrador, 'proyecto' | 'frente'>> = {}
  for (const k of ['titulo', 'lograr', 'sabe', 'comprobar', 'sinEvaluador', 'noTocar', 'hoja'] as const)
    if (typeof args[k] === 'string' && ((k !== 'hoja' && k !== 'sinEvaluador') || textoDe(args[k])))
      c[k] = textoDe(args[k])
  for (const k of ['cambia', 'trae', 'arma', 'despuesDe'] as const)
    if (args[k] !== undefined) c[k] = textosDe(args[k])
  if (Array.isArray(args.entrega))
    c.entrega = args.entrega.map((x) => {
      const p = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
      return { de: textoDe(p.de), a: textoDe(p.a) || textoDe(p.de) }
    })
  if (args.tipo === 'investigacion') c.tipo = 'investigacion'
  if (typeof args.motor === 'boolean') c.motor = args.motor
  if (args.tamano === 'chico' || args.tamano === 'mediano' || args.tamano === 'grande') c.tamano = args.tamano
  return c
}

/** Un encargo nuevo, con lo que falte vacío: `dejar` dice qué. */
export function leerBorrador(args: Record<string, unknown>, proyecto: string): Borrador {
  return {
    proyecto,
    frente: textoDe(args.frente),
    titulo: '',
    lograr: '',
    sabe: '',
    comprobar: '',
    noTocar: '',
    cambia: [],
    trae: [],
    entrega: [],
    motor: false,
    tamano: 'mediano',
    despuesDe: [],
    ...leerCambios(args),
  }
}
