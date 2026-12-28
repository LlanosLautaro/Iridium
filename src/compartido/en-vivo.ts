// Lo que hace la IA ahora, en palabras (T-141, `modulos/paridad/ux.md` › Tercera parte › Los textos en vivo): el
// grupo de herramientas en marcha dice «Corriendo las pruebas» en vez de «Usó 3 herramientas». Sale de lo que Iridium
// ya recibe de cada herramienta: no gasta uso. Reglas puras, para Claude (`motor/sdk.ts`) y Codex (`motor/codex.ts`).
import { CONECTOR_PC } from './capacidades'
import { partesDe } from './enlaces'

/** Lo que no está en la lista: se suma cuando aparezca. */
export const EN_LA_CONSOLA = 'Usando la consola'

/** Los comandos de consola, por cómo empiezan (el primero que coincide gana). */
const COMANDOS: readonly [RegExp, string][] = [
  [/^git\s+(?:commit|push)\b/, 'Guardando en Git'],
  [/^git\b/, 'Mirando Git'],
  [
    /^(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:test|cobertura)\b|^(?:npx\s+|pnpm\s+(?:exec\s+)?)?vitest\b/,
    'Corriendo las pruebas',
  ],
  [/^(?:pnpm|npm|yarn)\s+(?:run\s+)?e2e\b|^(?:npx\s+|pnpm\s+(?:exec\s+)?)?playwright\b/, 'Probando la app'],
  [/^(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:build|armar)\b/, 'Armando la app'],
  [/^(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:typecheck|lint)\b|^(?:npx\s+)?(?:tsc|biome)\b/, 'Revisando el código'],
  [/^(?:pnpm|npm|yarn)\s+(?:install|add|i)\b/, 'Instalando'],
  [/^(?:grep|rg|find|ls|dir|Get-ChildItem|Select-String)\b/i, 'Buscando'],
  [/^(?:cat|type|head|tail|sed\s+-n|Get-Content)\b/i, 'Leyendo'],
]

/**
 * Un comando de consola en palabras. Mira el primer comando de verdad: sin el `cd … &&` del principio, sin las
 * variables (`CI=1 pnpm test`) y sin el `powershell -Command "…"` que lo envuelve.
 */
export function ahoraDeComando(comando: string | null): string {
  if (comando === null) return EN_LA_CONSOLA
  let c = comando.trim()
  // Codex en Windows: `"C:\WINDOWS\powershell.exe" -Command 'type docs\estado.md'` (como `comandoVisible`).
  const envuelto = /^\S*(?:powershell|pwsh)(?:\.exe)?["']?\s.*?-Command\s+(['"])([\s\S]*)\1\s*$/i.exec(c)
  if (envuelto?.[2]) c = envuelto[2].trim()
  for (;;) {
    const sinCd = /^(?:cd|Set-Location)\s+(?:"[^"]*"|'[^']*'|\S+)\s*(?:&&|;)\s*/i.exec(c)
    const sinVariable = /^[A-Z_][A-Z0-9_]*=\S*\s+/.exec(c)
    const quitar = sinCd ?? sinVariable
    if (!quitar) break
    c = c.slice(quitar[0].length)
  }
  return COMANDOS.find(([r]) => r.test(c))?.[1] ?? EN_LA_CONSOLA
}

/** Escribir o editar un archivo: la documentación (`.md`) o código. */
export function ahoraDeArchivo(ruta: string | null): string {
  return ruta !== null && /\.(?:md|mdx|markdown)$/i.test(ruta)
    ? 'Editando la documentación'
    : 'Editando código'
}

/** Una herramienta de Claude Code en palabras de ahora: «Leyendo», «Editando código», «Corriendo las pruebas». */
export function ahoraDeHerramienta(nombre: string, entrada: Readonly<Record<string, unknown>>): string {
  const texto = (k: string) => {
    const v = entrada[k]
    return typeof v === 'string' && v !== '' ? v : null
  }
  switch (nombre) {
    case 'Read':
      return 'Leyendo'
    case 'Write':
    case 'Edit':
    case 'MultiEdit':
      return ahoraDeArchivo(texto('file_path'))
    case 'NotebookEdit':
      return 'Editando código'
    case 'Bash':
    case 'PowerShell':
      return ahoraDeComando(texto('command'))
    case 'Grep':
    case 'Glob':
      return 'Buscando'
    case 'WebSearch':
      return 'Buscando en la web'
    case 'WebFetch':
      return 'Leyendo una página'
    case 'Task':
    case 'Agent':
      return 'Delegando en un agente'
    case 'TodoWrite':
      return 'Ordenando tareas'
    case 'Skill':
      return 'Usando una skill'
    default:
      if (nombre.startsWith('mcp__claude-in-chrome__')) return 'En el navegador'
      if (nombre.startsWith(`mcp__${CONECTOR_PC}__`)) return 'Usando la PC'
      if (nombre.startsWith('mcp__iridium__')) return ahoraDeIridium(nombre.slice('mcp__iridium__'.length))
      return 'Usando una herramienta'
  }
}

/** Lo que hace la IA con una herramienta del conector de Iridium (T-118), en palabras del usuario. */
export function ahoraDeIridium(herramienta: string): string {
  if (herramienta === 'biblioteca_guardar') return 'Escribiendo en la biblioteca'
  if (herramienta.startsWith('biblioteca_')) return 'Consultando la biblioteca'
  if (herramienta === 'revisar_formatos') return 'Revisando los formatos'
  if (herramienta === 'anotar_pregunta') return 'Anotando una pregunta'
  if (herramienta === 'anotar_trabajo') return 'Anotando un trabajo'
  if (herramienta === 'anotar_decision') return 'Anotando una decisión'
  if (herramienta === 'enlaces_buscar') return 'Mirando los enlaces'
  if (herramienta === 'enlace_ficha') return 'Resumiendo un enlace'
  if (herramienta === 'enlace_marcar') return 'Marcando un enlace'
  return 'Usando una herramienta'
}

/** Lo que ya hizo la IA con Enlaces (EN-9), en palabras; null si la herramienta no es de Enlaces. */
export function pasoDeEnlaces(
  herramienta: string,
  entrada: Readonly<Record<string, unknown>>,
): { accion: string; objeto: string | null } | null {
  const t = (k: string) => {
    const v = entrada[k]
    return typeof v === 'string' && v.trim() ? v.trim() : null
  }
  const url = t('url')
  const partes = url ? partesDe(url) : null
  const cual = partes ? `${partes.sitio}${partes.resto}`.slice(0, 80) : 'un enlace'
  switch (herramienta) {
    case 'enlaces_buscar': {
      const que = t('texto') ?? t('etiqueta')
      return { accion: 'Miró los enlaces', objeto: que ? `«${que.slice(0, 80)}»` : null }
    }
    case 'enlace_ficha':
      if (!url) return { accion: 'Intentó resumir', objeto: cual }
      return { accion: t('noLeido') && !t('resumen') ? 'No pudo leer' : 'Resumió', objeto: cual }
    // El estado va antes que la dirección: en el ancho del chat, lo largo se corta al final.
    case 'enlace_marcar': {
      if (!url) return { accion: 'Intentó marcar', objeto: cual }
      const estado = t('estado')
      return { accion: `Pasó a ${estado === 'en-uso' ? 'en uso' : (estado ?? 'otro estado')}`, objeto: cual }
    }
    default:
      return null
  }
}
