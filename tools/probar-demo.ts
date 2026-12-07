// Frente Demo (T-82): la demo de la primera vez con la IA real, como la hace Iridium desde D-269, en una carpeta
// descartable fuera del repo. La persona crea su proyecto con Nuevo proyecto (el nombre que pase `--nombre`), le
// cuenta su idea en el chat (`--idea`) con la ficha Demo adjunta (`compartido/demo-pedidos.ts`, la misma que usa la app); el
// control de Iridium revisa y, si marca algo, se lo devuelve una vez, como la app. Contesta cada pregunta como la
// Bandeja (la primera con la A, la segunda con la B, para ver que la página siga lo elegido) y toca Continuar (el
// mensaje de Seguí, con las respuestas en lo que espera); el mismo control. Mide el tiempo de cada turno, los tokens
// (de los registros de Claude Code o de Codex) y el uso antes y después, y copia lo que deja cada paso en
// `tools/salida/demo/<ia>-<nombre>/paso-N/`. Gasta uso de verdad (con Codex, cerca del 1 % del mes gratis).
// Uso: npx jiti tools/probar-demo.ts <claude|codex> <carpeta vacía fuera de este repo> --nombre <texto> --idea <texto>
//      [--familia <texto>]
// (La corrida de D-258, con la lista de compras y los dos pedidos, está en el historial de git y en
// docs/modulos/demo/corrida/.)
import { execFileSync } from 'node:child_process'
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { mensajeConCitas } from '../src/compartido/citas'
import { controlarProyecto } from '../src/main/app/control'
import { crearProyecto } from '../src/main/app/creacion'
import { mensajeDelControl } from '../src/main/core/control'
import { CITA_DEMO } from '../src/compartido/demo-pedidos'
import { armarRespuestaDe, partesDelContexto } from '../src/main/core/responder'
import {
  INSTRUCCION_CENTRO,
  instruccionLoQueEspera,
  MENSAJE_SEGUI,
  NADA_ESPERA,
} from '../src/main/core/sesiones'
import { leerPreguntas } from '../src/main/core/visor/preguntas'
import { instalarComando, instruccionNumeros, ponerEnPath } from '../src/main/infra/numeros'
import { crearMotorCodex } from '../src/main/motor/codex'
import type { EventoMotor, Motor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'

const raiz = resolve(import.meta.dirname, '..')
const ia = process.argv[2]
const base = process.argv[3] ? resolve(process.argv[3]) : ''
if ((ia !== 'claude' && ia !== 'codex') || !base)
  throw new Error('Uso: probar-demo.ts <claude|codex> <carpeta> --nombre <texto> --idea <texto>')
if (base.startsWith(raiz)) throw new Error('La carpeta va fuera del repo')
const arg = (nombre: string) => {
  const i = process.argv.indexOf(nombre)
  return i >= 0 ? (process.argv[i + 1] ?? '') : null
}
const nombreProyecto = arg('--nombre')
const ideaLibre = arg('--idea')
if (!nombreProyecto || !ideaLibre) throw new Error('Faltan --nombre y --idea')
const familia = arg('--familia')
const FAMILIAS = familia ? [familia] : ia === 'claude' ? ['haiku'] : ['luna', 'mini', 'nano']
const slug = nombreProyecto
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
const salida = join(raiz, 'tools', 'salida', 'demo', `${ia}-${slug}`)
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
const informe: Record<string, unknown> = {
  ia,
  fecha: new Date().toISOString(),
  nombre: nombreProyecto,
  idea: ideaLibre,
}

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)

// --- El motor y el modelo, elegido como dice la definición (› Cómo se elige el modelo), sin gastar. ---
const complementos = join(raiz, 'recursos', 'plugins', 'iridium')
let motor: { abrir: Motor['abrir']; cerrar?: () => void }
let modelo: string | null = null
let esfuerzo: 'low' | null = null
let usoDe: () => Promise<number | null>
if (ia === 'claude') {
  const sdk = crearMotorSdk({ plugins: [complementos] })
  const v = await sdk.verificar()
  const modelos = v.estado.tipo === 'listo' ? v.estado.modelos : []
  const elegido = modelos.find((m) => FAMILIAS.some((f) => `${m.id} ${m.nombre}`.toLowerCase().includes(f)))
  informe.modelos = modelos.map((m) => `${m.id} · ${m.nombre}`)
  modelo = elegido?.id ?? null
  usoDe = async () => (await sdk.uso())?.cincoHoras?.usado ?? null
  motor = sdk
} else {
  const codex = crearMotorCodex({ plugins: [complementos] })
  const cuenta = await codex.cuenta()
  const modelos = cuenta?.modelos ?? []
  let elegido = null
  for (const f of FAMILIAS) {
    elegido ??= modelos.find((m) => `${m.id} ${m.nombre}`.toLowerCase().includes(f))
  }
  informe.modelos = modelos.map((m) => `${m.id} · ${m.nombre}`)
  informe.plan = cuenta?.plan
  modelo = elegido?.id ?? null
  esfuerzo = elegido?.esfuerzos.includes('low') ? 'low' : null
  usoDe = async () => (await codex.cuenta())?.uso?.usado ?? null
  motor = codex
}
informe.modelo = modelo
informe.esfuerzo = esfuerzo
log('modelos', informe.modelos)
log('elegido', modelo, esfuerzo ?? '(sin esfuerzo)')
if (!modelo) throw new Error('No encontré un modelo de la familia barata')

// --- Pasos 1 y 2: el proyecto de la persona, como Nuevo proyecto, con el nombre que eligió. ---
const raizProyectos = join(base, 'proyectos')
const herramientas = join(base, 'datos', 'herramientas')
await mkdir(raizProyectos, { recursive: true })
const plantillas = join(complementos, 'skills', 'iridium', 'plantillas')
const creado = await crearProyecto(raizProyectos, nombreProyecto, plantillas)
if (!creado.ok) throw new Error(creado.mensaje)
const proyecto = creado.ruta
execFileSync('git', ['-C', proyecto, 'init', '-q'])
execFileSync('git', ['-C', proyecto, 'add', '-A'])
execFileSync('git', [
  '-C',
  proyecto,
  '-c',
  'user.name=Demo',
  '-c',
  'user.email=demo@ejemplo',
  'commit',
  '-qm',
  'Inicio',
])
await instalarComando(join(raiz, 'recursos', 'herramientas'), herramientas)
ponerEnPath(herramientas)

async function copiarPaso(n: number): Promise<void> {
  const destino = join(salida, `paso-${n}`)
  await cp(proyecto, destino, { recursive: true, filter: (f) => !f.includes(`${join(proyecto, '.git')}`) })
}
await copiarPaso(1)

// --- Una conversación, como la pestaña del proyecto. ---
let conversacion: string | null = null
const tokens = { entrada: 0, escribir: 0, leer: 0, salida: 0 }

function turno(
  texto: string,
  espera: typeof NADA_ESPERA,
): Promise<{ ms: number; resultado: string; herramientas: number }> {
  return new Promise((listo) => {
    const t1 = Date.now()
    let resultado = '?'
    let usos = 0
    const extra = instruccionLoQueEspera(espera)
    const instruccion = [INSTRUCCION_CENTRO, instruccionNumeros(herramientas), extra]
      .filter(Boolean)
      .join(' ')
    const s = motor.abrir(
      {
        carpeta: proyecto,
        conversacion,
        instruccion,
        ajuste: { modelo: ia === 'codex' ? `codex:${modelo}` : modelo, esfuerzo },
        tono: null,
      },
      (e: EventoMotor) => {
        if (e.tipo === 'conversacion') conversacion = e.id
        if (e.tipo === 'mensaje') {
          if (e.mensaje.tipo === 'herramienta') usos++
          log('  ', JSON.stringify(e.mensaje).slice(0, 220))
        }
        if (e.tipo === 'turno') {
          resultado = e.resultado + (e.motivo ? ` (${e.motivo})` : '')
          log('  turno', JSON.stringify(e))
        }
        if (e.tipo === 'cerrada') listo({ ms: Date.now() - t1, resultado, herramientas: usos })
      },
    )
    s.enviar(texto)
  })
}

/** El turno y, como Iridium, el control: si marca algo, se lo devuelve una vez a la misma conversación. */
async function pasoConControl(nombre: string, texto: string, espera: typeof NADA_ESPERA) {
  const uso0 = await usoDe()
  const vueltas: unknown[] = []
  let t = await turno(texto, espera)
  vueltas.push({ ...t, control: null })
  for (let n = 0; n < 1 && t.resultado.startsWith('ok'); n++) {
    const avisos = (await controlarProyecto(proyecto)) ?? []
    ;(vueltas.at(-1) as Record<string, unknown>).control = avisos.map(
      (a) => `[${a.regla}] ${a.archivo}: ${a.texto}`,
    )
    if (avisos.length === 0) break
    log('  control', avisos.length, 'avisos; se los devuelve')
    t = await turno(mensajeDelControl(avisos), NADA_ESPERA)
    vueltas.push({ ...t, control: null })
  }
  const ultima = vueltas.at(-1) as Record<string, unknown>
  if (ultima.control === null && t.resultado.startsWith('ok'))
    ultima.control = ((await controlarProyecto(proyecto)) ?? []).map(
      (a) => `[${a.regla}] ${a.archivo}: ${a.texto}`,
    )
  const uso1 = await usoDe()
  informe[nombre] = { vueltas, uso: { antes: uso0, despues: uso1 } }
  log(nombre, JSON.stringify(informe[nombre]))
}

async function preguntas() {
  return leerPreguntas(await readFile(join(proyecto, 'docs', 'estado.md'), 'utf8'))
}

const tipoDe = (contexto: string) => /Tipo:\s*([^\s·]+)/i.exec(contexto)?.[1]?.toLowerCase() ?? null
const vista = (p: Awaited<ReturnType<typeof preguntas>>[number]) => ({
  codigo: p.codigo,
  pregunta: p.pregunta,
  tipo: tipoDe(p.contexto),
  opciones: p.opciones,
  puntos: partesDelContexto(p.contexto).puntos,
})

// --- Paso 3: la persona cuenta su idea en el chat, con la ficha Demo adjunta (citada). ---
await pasoConControl('paso3', mensajeConCitas([CITA_DEMO], ideaLibre), NADA_ESPERA)
await copiarPaso(3)
const qs = (await preguntas()).filter((p) => p.opciones.length > 0)
informe.preguntas = (await preguntas()).map(vista)

// --- Pasos 4 y 5: contesta cada pregunta como la Bandeja: la primera con la A, la segunda con la B. ---
if (qs.length === 0) {
  informe.corte = 'No dejó ninguna pregunta con opciones'
} else {
  await mkdir(join(proyecto, 'docs', 'respuestas'), { recursive: true })
  const elegidas: Record<string, string> = {}
  for (const [n, q] of qs.entries()) {
    const letra = q.opciones[Math.min(n, q.opciones.length - 1)]?.letra ?? 'A'
    elegidas[q.codigo] = `${letra}) ${q.opciones.find((o) => o.letra === letra)?.texto ?? ''}`
    const respuesta = armarRespuestaDe(
      {
        codigo: q.codigo,
        pregunta: q.pregunta,
        opciones: q.opciones,
        puntos: partesDelContexto(q.contexto).puntos,
      },
      { opcion: letra, otro: '', notas: [], marcas: [], nota: '' } as never,
    )
    await writeFile(join(proyecto, 'docs', 'respuestas', `${q.codigo}.md`), respuesta, 'utf8')
  }
  informe.elegidas = elegidas
  await copiarPaso(5)

  // --- Paso 6: Continuar, el mensaje de Seguí con las respuestas en lo que espera, en la misma conversación. ---
  await pasoConControl('paso6', MENSAJE_SEGUI, { ...NADA_ESPERA, respuestas: qs.map((q) => q.codigo) })
  await copiarPaso(6)
  const html = await stat(join(proyecto, 'index.html')).catch(() => null)
  const procesadas: Record<string, boolean> = {}
  for (const q of qs)
    procesadas[q.codigo] = (
      await readFile(join(proyecto, 'docs', 'respuestas', `${q.codigo}.md`), 'utf8')
    ).includes('> Procesada el')
  informe.paso7 = {
    indexHtml: html ? `${html.size} bytes` : 'no está',
    procesadas,
    preguntas: (await preguntas()).map(vista),
  }
}

// --- Los tokens de la conversación, de los registros de cada IA. ---
async function tokensClaude(id: string) {
  const carpeta = join(homedir(), '.claude', 'projects', proyecto.replace(/[^a-zA-Z0-9]/g, '-'))
  const vistos = new Set<string>()
  for (const linea of (await readFile(join(carpeta, `${id}.jsonl`), 'utf8')).split('\n')) {
    if (!linea.trim()) continue
    const r = JSON.parse(linea)
    const m = r.message
    if (r.type !== 'assistant' || !m?.usage || vistos.has(m.id)) continue
    vistos.add(m.id)
    tokens.entrada += m.usage.input_tokens ?? 0
    tokens.escribir += m.usage.cache_creation_input_tokens ?? 0
    tokens.leer += m.usage.cache_read_input_tokens ?? 0
    tokens.salida += m.usage.output_tokens ?? 0
  }
  return { ...tokens, respuestas: vistos.size }
}
async function tokensCodex(id: string) {
  const sesiones = join(homedir(), '.codex', 'sessions')
  const buscar = async (d: string): Promise<string | null> => {
    for (const e of await readdir(d, { withFileTypes: true }).catch(() => [])) {
      const p = join(d, e.name)
      if (e.isDirectory()) {
        const r = await buscar(p)
        if (r) return r
      } else if (e.name.includes(id.replace(/^codex:/, ''))) return p
    }
    return null
  }
  const archivo = await buscar(sesiones)
  if (!archivo) return null
  let total: unknown = null
  for (const linea of (await readFile(archivo, 'utf8')).split('\n')) {
    if (!linea.includes('token_count')) continue
    const r = JSON.parse(linea)
    total = r.payload?.info?.total_token_usage ?? total
  }
  return total
}
if (conversacion) {
  informe.conversacion = conversacion
  informe.tokens = ia === 'claude' ? await tokensClaude(conversacion) : await tokensCodex(conversacion)
}
informe.totalMs = Date.now() - t0
await writeFile(join(salida, 'informe.json'), JSON.stringify(informe, null, 2), 'utf8')
log('INFORME', JSON.stringify(informe, null, 2))
motor.cerrar?.()
process.exit(0)
