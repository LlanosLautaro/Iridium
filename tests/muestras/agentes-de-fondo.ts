// Una conversación guardada como la deja Claude Code cuando la IA lanza subagentes de fondo (T-405): el resultado de la
// herramienta dice solo que arrancó (`async_launched`) y el final llega en un aviso aparte. Inventada, con la forma de
// las de verdad.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const PEDIDO =
  'Sos el evaluador de una iteración que hizo otra IA: no la hiciste vos y no la defiendas.'
export const SESION = '11111111-2222-4333-8444-555555555555'

const T0 = Date.parse('2026-12-20T10:00:00.000Z')
/** La hora de un momento de la muestra, en segundos desde que empezó. */
export const hora = (s: number) => new Date(T0 + s * 1000).toISOString()

let n = 0
type Linea = Record<string, unknown>
const linea = (s: number, x: Linea): Linea => ({
  uuid: `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
  sessionId: SESION,
  isSidechain: false,
  timestamp: hora(s),
  ...x,
})

export const escribio = (s: number, texto: string) =>
  linea(s, { type: 'user', message: { role: 'user', content: texto } })
/** Lo que el usuario mandó a mitad de un turno: queda como un adjunto. */
export const escribioTrabajando = (s: number, prompt: string) =>
  linea(s, {
    type: 'attachment',
    attachment: {
      type: 'queued_command',
      prompt,
      source_uuid: `00000000-0000-4000-9000-${String(++n).padStart(12, '0')}`,
      commandMode: 'prompt',
      timestamp: hora(s),
    },
  })
export const dijo = (s: number, content: Linea[], fin = false) =>
  linea(s, {
    type: 'assistant',
    message: {
      id: `msg_${n}`,
      type: 'message',
      role: 'assistant',
      model: 'claude-falso',
      content,
      stop_reason: fin ? 'end_turn' : 'tool_use',
    },
  })
export const texto = (text: string) => ({ type: 'text', text })
export const usa = (id: string, name: string, input: Linea) => ({ type: 'tool_use', id, name, input })
export const resultado = (s: number, id: string, toolUseResult?: unknown, contenido = 'ok') =>
  linea(s, {
    type: 'user',
    message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: contenido }] },
    ...(toolUseResult ? { toolUseResult } : {}),
  })

/** La IA lanza un subagente de fondo: la llamada y su resultado, que dice solo que arrancó. */
export const lanza = (s: number, id: string, agentId: string, description: string, prompt: string) => [
  dijo(s, [usa(id, 'Agent', { subagent_type: 'general-purpose', description, prompt })]),
  resultado(s + 1, id, {
    isAsync: true,
    status: 'async_launched',
    agentId,
    description,
    prompt,
    canReadOutputFile: true,
  }),
]

/** La IA lo vuelve a llamar con `SendMessage`. */
export const vuelveALlamar = (s: number, id: string, agentId: string) => [
  dijo(s, [usa(id, 'SendMessage', { to: agentId, message: 'Segunda vuelta' })]),
  resultado(s + 1, id, { success: true, message: `Resuming agent ${agentId}`, resumedAgentId: agentId }),
]

export interface Aviso {
  agentId: string
  herramienta?: string
  estado?: string
  respuesta?: string
  gasto?: [tokens: number, usos: number, ms: number]
}
export function textoDelAviso({
  agentId,
  herramienta,
  estado = 'completed',
  respuesta,
  gasto,
}: Aviso): string {
  const escapada = respuesta?.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return [
    '<task-notification>',
    `<task-id>${agentId}</task-id>`,
    ...(herramienta ? [`<tool-use-id>${herramienta}</tool-use-id>`] : []),
    `<status>${estado}</status>`,
    `<summary>Agent "Uno" finished</summary>`,
    ...(escapada === undefined ? [] : [`<result>${escapada}</result>`]),
    ...(gasto
      ? [
          `<usage><subagent_tokens>${gasto[0]}</subagent_tokens><tool_uses>${gasto[1]}</tool_uses><duration_ms>${gasto[2]}</duration_ms></usage>`,
        ]
      : []),
    '</task-notification>',
  ].join('\n')
}

/** El aviso de que terminó: primero en la cola y después como un mensaje o, a mitad de un turno, como un adjunto. */
export function avisa(s: number, a: Aviso, como: 'mensaje' | 'adjunto' | 'cola' = 'mensaje'): Linea[] {
  const t = textoDelAviso(a)
  const origin = { kind: 'task-notification', producer: 'session-task' }
  return [
    { type: 'queue-operation', operation: 'enqueue', timestamp: hora(s), sessionId: SESION, content: t },
    ...(como === 'mensaje'
      ? [linea(s + 1, { type: 'user', origin, message: { role: 'user', content: t } })]
      : como === 'adjunto'
        ? [
            linea(s + 1, {
              type: 'attachment',
              attachment: { type: 'queued_command', prompt: t, commandMode: 'task-notification', origin },
            }),
          ]
        : []),
  ]
}

/** Cada mensaje sigue al anterior, como en el archivo de verdad. */
export function jsonl(lineas: readonly Linea[]): string {
  let anterior: unknown = null
  return `${lineas
    .map((l) => {
      if (typeof l.uuid !== 'string') return JSON.stringify(l)
      const con = { parentUuid: anterior, ...l }
      anterior = l.uuid
      return JSON.stringify(con)
    })
    .join('\n')}\n`
}

/** Lo que hizo el evaluador en sus dos vueltas (su propia conversación). */
export const DEL_EVALUADOR = [
  escribio(2, PEDIDO),
  dijo(5, [texto('Abro la app y recorro los criterios.')]),
  dijo(6, [usa('e1', 'Bash', { command: 'pnpm e2e', description: 'Correr las pruebas' })]),
  resultado(60, 'e1'),
  dijo(100, [texto('Andan **2 de 3**: el botón `<b>` no aparece.')], true),
  escribio(201, 'Segunda vuelta'),
  dijo(205, [texto('Miro de nuevo el que falló.')]),
  dijo(206, [usa('e2', 'Bash', { command: 'pnpm e2e', description: 'Correr la que falló' })]),
  resultado(230, 'e2'),
  dijo(240, [texto('Segunda vuelta: andan **los 3**.')], true),
]
export const RESPUESTA_1 = 'Andan **2 de 3**: el botón `<b>` no aparece.'
export const RESPUESTA_2 = 'Segunda vuelta: andan **los 3**.'

/** La conversación entera: un evaluador con dos vueltas, otro agente, uno que se cortó y uno sin nada guardado. */
export const CONVERSACION = [
  escribio(0, 'Comprobá la galería'),
  ...lanza(1, 'toolu_ev', 'aev', 'Evaluador de la galería', PEDIDO),
  dijo(3, [texto('Lo dejé trabajando de fondo.')], true),
  ...avisa(100, {
    agentId: 'aev',
    herramienta: 'toolu_ev',
    respuesta: RESPUESTA_1,
    gasto: [30_000, 1, 98_000],
  }),
  dijo(110, [texto('Arreglo el que falló y lo vuelvo a llamar.')]),
  ...vuelveALlamar(200, 'toolu_msg', 'aev'),
  ...avisa(
    240,
    { agentId: 'aev', herramienta: 'toolu_msg', respuesta: RESPUESTA_2, gasto: [41_000, 1, 40_000] },
    'adjunto',
  ),
  ...lanza(250, 'toolu_otro', 'aotro', 'Revisar los documentos', 'Mirá docs/'),
  ...avisa(300, {
    agentId: 'aotro',
    herramienta: 'toolu_otro',
    respuesta: 'Listo',
    gasto: [12_500, 2, 45_000],
  }),
  ...lanza(310, 'toolu_corto', 'acorto', 'Buscar los colores', 'Buscá los colores'),
  ...lanza(320, 'toolu_vacio', 'avacio', 'Evaluador del menú', PEDIDO),
  dijo(330, [texto('Listo: dejé el estado al día.')], true),
]

/**
 * Claude Code resume lo hablado (T-406). `conserva`: cuántos de los últimos mensajes deja sin resumir, que después
 * devuelve debajo del resumen. Con `/compact` (`pedido`), lo que sigue cuelga del último conservado; si resumió solo, del resumen.
 */
export function resume(s: number, lineas: readonly Linea[], conserva: number, pedido = false): Linea[] {
  const mensajes = lineas.filter((l) => l.type === 'user' || l.type === 'assistant')
  const ultimo = mensajes.at(-1)?.uuid
  const conservados = conserva ? mensajes.slice(-conserva).map((l) => l.uuid) : []
  const resumen = linea(s + 2, {
    type: 'user',
    isCompactSummary: true,
    isVisibleInTranscriptOnly: true,
    message: {
      role: 'user',
      content:
        'This session is being continued from a previous conversation that ran out of context. Summary: …',
    },
  })
  const corte = linea(s, {
    type: 'system',
    subtype: 'compact_boundary',
    content: 'Conversation compacted',
    parentUuid: null,
    logicalParentUuid: ultimo,
    compactMetadata: {
      trigger: pedido ? 'manual' : 'auto',
      preTokens: 150_000,
      ...(conserva
        ? {
            preservedSegment: { headUuid: conservados[0], anchorUuid: resumen.uuid, tailUuid: ultimo },
            preservedMessages: { anchorUuid: resumen.uuid, uuids: conservados, allUuids: conservados },
          }
        : {}),
    },
  })
  const nota = linea(s + 3, {
    type: 'user',
    isMeta: true,
    message: { role: 'user', content: '<local-command-caveat>…</local-command-caveat>' },
    ...(pedido && conserva ? { parentUuid: ultimo } : {}),
  })
  return pedido
    ? [corte, resumen, nota]
    : [corte, linea(s + 1, { type: 'attachment', attachment: { type: 'instructions' } }), resumen]
}

/** La misma conversación, resumida dos veces: el evaluador quedó antes de los dos resúmenes. */
const primerTramo = [...CONVERSACION, ...resume(340, CONVERSACION, 1, true)]
const segundoTramo = [
  ...primerTramo,
  escribio(350, 'Ahora el menú'),
  dijo(355, [texto('Miro el menú.')]),
  dijo(360, [texto('El menú quedó listo.')], true),
]
export const RESUMIDA = [
  ...segundoTramo,
  ...resume(370, segundoTramo, 2),
  escribio(380, '¿Qué falta?'),
  dijo(385, [texto('No falta nada.')], true),
]

const DE_CADA_UNO: Record<string, Linea[]> = {
  aev: DEL_EVALUADOR,
  aotro: [
    escribio(251, 'Mirá docs/'),
    dijo(255, [usa('o1', 'Read', { file_path: 'docs/estado.md' })]),
    resultado(256, 'o1'),
    dijo(260, [usa('o2', 'Grep', { pattern: 'galería' })]),
    resultado(261, 'o2'),
    dijo(299, [texto('Listo')], true),
  ],
  acorto: [
    escribio(311, 'Buscá los colores'),
    dijo(315, [usa('c1', 'Read', { file_path: 'docs/diseno/tokens.css' })]),
  ],
}

/** Escribe la muestra en una carpeta de Claude Code de prueba (`CLAUDE_CONFIG_DIR`), para el proyecto `carpeta`. */
export async function guardarMuestra(
  config: string,
  carpeta: string,
  conversacion: readonly Linea[] = CONVERSACION,
): Promise<void> {
  const donde = join(config, 'projects', carpeta.replace(/[^a-zA-Z0-9]/g, '-'))
  await mkdir(join(donde, SESION, 'subagents'), { recursive: true })
  const con = (ls: readonly Linea[]) => ls.map((l) => (l.uuid ? { ...l, cwd: carpeta } : l))
  await writeFile(join(donde, `${SESION}.jsonl`), jsonl(con(conversacion)))
  for (const [id, ls] of Object.entries(DE_CADA_UNO))
    await writeFile(
      join(donde, SESION, 'subagents', `agent-${id}.jsonl`),
      jsonl(con(ls).map((l) => ({ ...l, isSidechain: true, agentId: id }))),
    )
}
