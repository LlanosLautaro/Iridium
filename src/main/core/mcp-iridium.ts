// El conector propio de Iridium para la IA (frente Biblioteca, T-118, D-263 › 3): un servidor MCP que Iridium le ofrece
// a cada conversación que abre, a Claude y a Codex por igual. Este módulo es lo que responde, sin red ni disco: los
// mensajes JSON-RPC del protocolo MCP y lo que hace cada herramienta con lo que le pasan (`infra/mcp-iridium.ts` es el
// servidor HTTP que lo atiende). Tres herramientas, todas de solo lectura:
// - `biblioteca_buscar`: las entradas de la biblioteca que tienen lo buscado, con si valen para este proyecto;
// - `biblioteca_leer`: el texto de una entrada (solo las de la biblioteca);
// - `revisar_formatos`: el control de fin de turno, en el momento (como `iridium-control`).

/** El nombre del conector: sus herramientas son `mcp__iridium__…` en Claude y `iridium · …` en Codex. */
export const CONECTOR_IRIDIUM = 'iridium'

/** Las versiones del protocolo que se entienden; a otra se le contesta con la más nueva (lo pide el protocolo). */
export const VERSIONES_MCP = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const

/** Lo que vuelve la IA al buscar sin nada: todas, como un índice. Con algo buscado, hasta tantas. */
export const MAXIMO_RESULTADOS = 8

/** Una entrada de la biblioteca como la usa el conector. */
export interface EntradaParaIa {
  /** Relativa a la biblioteca, con `/`: `recetas/pruebas-sin-ventanas.md`. */
  ruta: string
  titulo: string
  clase: string | null
  para: string | null
  seAplica: string | null
  /** Lo que dice de ella el índice (`SKILL.md`), después de la ruta; null si el índice no la nombra. */
  resumen: string | null
  /** El archivo entero. */
  texto: string
}

/** Lo que el conector necesita para responder en una conversación: su proyecto y cómo leer lo de Iridium. */
export interface ContextoMcp {
  /** La versión de Iridium, para `serverInfo`. */
  version: string
  /** Las entradas de la biblioteca, leídas cada vez (son pocas); null si esta versión no la trae. */
  biblioteca(): Promise<EntradaParaIa[] | null>
  /** El tipo del proyecto de la conversación (`app`, `herramienta`, `juego`). */
  tipo(): Promise<string>
  /** El texto del control sobre el proyecto, como el de `iridium-control`; null si no pasó al framework. */
  revisar(): Promise<string | null>
}

type Id = string | number | null
interface Respuesta {
  jsonrpc: '2.0'
  id: Id
  result?: unknown
  error?: { code: number; message: string }
}

const ERRORES = {
  parseo: -32700,
  pedido: -32600,
  metodo: -32601,
  parametros: -32602,
  interno: -32603,
} as const

const INSTRUCCIONES =
  'Las herramientas de Iridium, de solo lectura. biblioteca_buscar y biblioteca_leer: lo que sabe Iridium de diseño ' +
  'y desarrollo (recetas probadas, guías, catálogos); buscá antes de diseñar una pantalla, armar las pruebas o ' +
  'resolver un problema común, y leé solo la entrada que sirve. revisar_formatos: el control de Iridium sobre los ' +
  'documentos del proyecto, el mismo que corre al terminar el turno.'

export const HERRAMIENTAS = [
  {
    name: 'biblioteca_buscar',
    title: 'Buscar en la biblioteca de Iridium',
    description:
      'Busca en la biblioteca de Iridium (recetas probadas, guías, catálogos y dónde buscar) las entradas que tratan ' +
      'un tema, y dice cuáles valen para el tipo de este proyecto. Sin texto, devuelve todas, como un índice. Usala ' +
      'antes de diseñar una pantalla o una maqueta, antes de armar las pruebas y antes de resolver algo que suena a ' +
      'problema común (actualizar una app, guardar datos, empaquetar). Después leé solo la que sirve con biblioteca_leer.',
    inputSchema: {
      type: 'object',
      properties: {
        texto: {
          type: 'string',
          description:
            'Las palabras del tema, en español: «pruebas ventanas», «maqueta», «actualizar». Vacío: todas.',
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'biblioteca_leer',
    title: 'Leer una entrada de la biblioteca',
    description:
      'Devuelve el texto entero de una entrada de la biblioteca de Iridium, por su ruta tal como la da biblioteca_buscar ' +
      '(«recetas/pruebas-sin-ventanas.md»). Una receta se aplica tal cual y dice cómo se prueba; una guía es una lista ' +
      'para repasar; un catálogo trae opciones para que elija el usuario.',
    inputSchema: {
      type: 'object',
      properties: {
        entrada: { type: 'string', description: 'La ruta de la entrada: «diseno/repaso-de-maquetas.md».' },
      },
      required: ['entrada'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'revisar_formatos',
    title: 'Revisar los formatos con el control de Iridium',
    description:
      'Corre en el momento el control de Iridium sobre los documentos de este proyecto (estado.md, trabajo.md, las ' +
      'preguntas, las rutas de los frentes, scripts.md, las maquetas…) y dice qué está mal escrito, con el archivo y ' +
      'la línea: lo mismo que te devolvería al terminar el turno. No cambia nada. Usala antes de cerrar un turno en ' +
      'el que escribiste muchos formatos.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
] as const

/** Sin tildes ni mayúsculas, para que «diseno» encuentre «Diseño». */
function plano(t: string): string {
  return t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Si una entrada vale para ese tipo de proyecto, por su `Para:` (`todos` o la lista de tipos antes de ` · `). */
export function valePara(para: string | null, tipo: string): boolean {
  if (!para) return true
  const tipos = (para.split(' · ')[0] ?? '').split(',').map((t) => plano(t.trim()))
  return tipos.includes('todos') || tipos.includes(plano(tipo))
}

/**
 * Las entradas que tienen lo buscado, la que más primero: cada palabra cuenta más en el título y el resumen que en el
 * texto, y una palabra que no está en ninguna parte la deja afuera. Sin palabras, todas, en el orden del índice.
 */
export function buscarEntradas(entradas: readonly EntradaParaIa[], texto: string): EntradaParaIa[] {
  const palabras = plano(texto)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((p) => p.length > 2)
  if (!palabras.length) return [...entradas]
  const puntuadas = entradas.flatMap((e, i) => {
    const arriba = plano(`${e.titulo} ${e.resumen ?? ''} ${e.ruta} ${e.clase ?? ''} ${e.seAplica ?? ''}`)
    const cuerpo = plano(e.texto)
    let puntos = 0
    for (const p of palabras) {
      // La raíz, para que «prueba» encuentre «pruebas» y «actualizar», «actualización».
      const raiz = p.length > 5 ? p.slice(0, p.length - 2) : p
      if (arriba.includes(raiz)) puntos += 3
      else if (cuerpo.includes(raiz)) puntos += 1
      else return []
    }
    return [{ e, puntos, i }]
  })
  return puntuadas
    .sort((a, b) => b.puntos - a.puntos || a.i - b.i)
    .slice(0, MAXIMO_RESULTADOS)
    .map((x) => x.e)
}

/** El texto que devuelve `biblioteca_buscar`. */
export function textoDeBusqueda(
  encontradas: readonly EntradaParaIa[],
  buscado: string,
  tipo: string,
): string {
  if (!encontradas.length)
    return (
      `La biblioteca no tiene entradas sobre «${buscado.trim()}». Probá con otras palabras o sin texto para ver ` +
      'todas; si nada sirve, leé «fuentes/donde-buscar.md».'
    )
  const cabeza = buscado.trim()
    ? `Entradas sobre «${buscado.trim()}» (este proyecto es de tipo ${tipo}):`
    : `Todas las entradas de la biblioteca (este proyecto es de tipo ${tipo}):`
  return [
    cabeza,
    '',
    ...encontradas.map((e) => {
      const datos = [
        e.clase,
        e.para ? `para ${e.para}` : null,
        valePara(e.para, tipo) ? null : 'NO vale para este tipo',
      ]
        .filter(Boolean)
        .join(' · ')
      const lineas = [`- \`${e.ruta}\` — ${e.titulo}${datos ? ` (${datos})` : ''}`]
      if (e.resumen) lineas.push(`  ${e.resumen}`)
      if (e.seAplica) lineas.push(`  Se aplica: ${e.seAplica}`)
      return lineas.join('\n')
    }),
    '',
    'Leé solo la que sirve con biblioteca_leer.',
  ].join('\n')
}

const texto = (t: string, error = false) => ({
  content: [{ type: 'text', text: t }],
  ...(error ? { isError: true } : {}),
})

/** Lo que hace una herramienta: el resultado de `tools/call`, o null si no existe. */
async function llamar(nombre: string, args: Record<string, unknown>, ctx: ContextoMcp): Promise<unknown> {
  switch (nombre) {
    case 'biblioteca_buscar': {
      const entradas = await ctx.biblioteca()
      if (!entradas) return texto('Esta versión de Iridium no trae la biblioteca.', true)
      const buscado = typeof args.texto === 'string' ? args.texto : ''
      return texto(textoDeBusqueda(buscarEntradas(entradas, buscado), buscado, await ctx.tipo()))
    }
    case 'biblioteca_leer': {
      const entradas = await ctx.biblioteca()
      if (!entradas) return texto('Esta versión de Iridium no trae la biblioteca.', true)
      const pedida = typeof args.entrada === 'string' ? args.entrada.trim().replaceAll('\\', '/') : ''
      const e =
        entradas.find((x) => x.ruta === pedida) ??
        entradas.find((x) => x.ruta === `${pedida.replace(/\.md$/i, '')}.md`)
      if (!e)
        return texto(
          `«${pedida}» no es una entrada de la biblioteca. Las que hay: ${entradas.map((x) => x.ruta).join(', ')}.`,
          true,
        )
      return texto(e.texto)
    }
    case 'revisar_formatos': {
      const r = await ctx.revisar()
      return texto(
        r ??
          'Este proyecto no pasó al framework (`docs/README.md` sin `**Framework:**`): el control no corre, ' +
            'tampoco al terminar el turno.',
      )
    }
    default:
      return null
  }
}

const respuesta = (id: Id, result: unknown): Respuesta => ({ jsonrpc: '2.0', id, result })
const falla = (id: Id, code: number, message: string): Respuesta => ({
  jsonrpc: '2.0',
  id,
  error: { code, message },
})

/** Responde un mensaje JSON-RPC; null si es una notificación (no lleva respuesta). */
export async function responderMensaje(m: unknown, ctx: ContextoMcp): Promise<Respuesta | null> {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return falla(null, ERRORES.pedido, 'Pedido inválido')
  const { id, method, params } = m as { id?: unknown; method?: unknown; params?: unknown }
  const esId = typeof id === 'string' || typeof id === 'number'
  // Una respuesta del cliente (no le pedimos nada) o una notificación: no se contesta.
  if (typeof method !== 'string') return esId ? null : falla(null, ERRORES.pedido, 'Pedido inválido')
  if (!esId) return null
  const p = (params && typeof params === 'object' ? params : {}) as Record<string, unknown>
  try {
    switch (method) {
      case 'initialize': {
        const pedida = typeof p.protocolVersion === 'string' ? p.protocolVersion : ''
        return respuesta(id, {
          protocolVersion: (VERSIONES_MCP as readonly string[]).includes(pedida) ? pedida : VERSIONES_MCP[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: CONECTOR_IRIDIUM, title: 'Iridium', version: ctx.version },
          instructions: INSTRUCCIONES,
        })
      }
      case 'ping':
        return respuesta(id, {})
      case 'tools/list':
        return respuesta(id, { tools: HERRAMIENTAS })
      case 'tools/call': {
        const nombre = typeof p.name === 'string' ? p.name : ''
        const args = (p.arguments && typeof p.arguments === 'object' ? p.arguments : {}) as Record<
          string,
          unknown
        >
        const r = await llamar(nombre, args, ctx)
        return r === null
          ? falla(id, ERRORES.parametros, `No hay una herramienta «${nombre}»`)
          : respuesta(id, r)
      }
      case 'resources/list':
        return respuesta(id, { resources: [] })
      case 'resources/templates/list':
        return respuesta(id, { resourceTemplates: [] })
      case 'prompts/list':
        return respuesta(id, { prompts: [] })
      default:
        return falla(id, ERRORES.metodo, `Método desconocido: ${method}`)
    }
  } catch (e) {
    return falla(id, ERRORES.interno, e instanceof Error ? e.message : String(e))
  }
}

/**
 * Responde el cuerpo de un POST: un mensaje o una lista. null si no lleva respuesta (solo notificaciones: va 202).
 * Un cuerpo que no es JSON, el error de parseo.
 */
export async function responderCuerpo(
  cuerpo: string,
  ctx: ContextoMcp,
): Promise<Respuesta | Respuesta[] | null> {
  let m: unknown
  try {
    m = JSON.parse(cuerpo)
  } catch {
    return falla(null, ERRORES.parseo, 'El cuerpo no es JSON')
  }
  if (Array.isArray(m)) {
    if (!m.length) return falla(null, ERRORES.pedido, 'Lista vacía')
    const rs = (await Promise.all(m.map((x) => responderMensaje(x, ctx)))).filter(
      (r): r is Respuesta => r !== null,
    )
    return rs.length ? rs : null
  }
  return responderMensaje(m, ctx)
}
