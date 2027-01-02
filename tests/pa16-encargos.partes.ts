// PA-I16 (En paralelo, parte 7; T-339, D-414): los encargos andando, con repositorios y copias de verdad y una IA de
// mentira que usa las herramientas como la de verdad. Dos frentes preparan a la vez y entran de a uno; nadie pisa a nadie;
// lo que se corta, sigue; y con esto apagado, nada cambia.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, vi } from 'vitest'
import type { ProgramaEnMarcha } from '../src/compartido/avanzando'
import {
  type DependenciasEncargos,
  Encargos,
  RECORDAR_FRENO_MS,
  RECORDAR_PAPELERA_MS,
} from '../src/main/app/encargos'
import { GuardadoDeIdeas } from '../src/main/app/guardar-ideas'
import { anotarIdea, lugarDeProyecto } from '../src/main/app/ideas'
import { Paralelo } from '../src/main/app/paralelo'
import { type DatosEncargos, type Encargo, type Programa, SIN_ENCARGOS } from '../src/main/core/encargos'
import { HERRAMIENTAS_ENCARGOS } from '../src/main/core/mcp-encargos'
import { type ContextoMcp, HERRAMIENTAS, responderMensaje } from '../src/main/core/mcp-iridium'
import type { Proceso } from '../src/main/core/programas'
import type { FinDeTrabajo } from '../src/main/core/sonido'
import { mirarElTurno, pedirLaPc, soltarLaPc } from '../src/main/core/turno-usuario'
import { mismaRuta } from '../src/main/infra/copias'
import { enPapelera } from '../src/main/infra/papelera'
import type { EstadoPrograma } from '../src/main/infra/programas'
import { alCerrar } from './ayuda-cierre'
import { enLaPrimera, it } from './preparar/partes'
import { repoModelo } from './preparar/repo-modelo'

const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
const BIEN: FinDeTrabajo = { resultado: 'ok', fondo: 0, avance: true }

interface Mandado {
  carpeta: string
  texto: string
  nueva: boolean
  chat?: string
  encargo?: string
  entrePartes?: boolean
}

/** Una PC de mentira: las conversaciones y los programas. Las carpetas, git y las copias son de verdad. */
class Mundo {
  readonly mandados: Mandado[] = []
  readonly ocupadas = new Set<string>()
  readonly chats = new Map<string, string>()
  readonly avisos: string[] = []
  /** Lo que dice cada aviso, debajo de su título. */
  readonly textos: string[] = []
  /** El programa que Windows no deja cerrar. */
  noCierra = false
  readonly registro: string[] = []
  readonly corren: ProgramaEnMarcha[][] = []
  readonly programas = new Map<number, EstadoPrograma>()
  procesos: Proceso[] = []
  conEncargos: string[] = []
  uso = true
  /** Lo que tarda en salir un mensaje a una IA; mientras tanto se puede hacer otra cosa. */
  alMandar: () => Promise<void> = async () => {}
  aLaVez = 4
  /** Con qué código termina un programa mientras la herramienta lo espera; sin él, sigue corriendo. */
  terminaEnseguida: number | null = null
  /** Lo que escriben los programas. */
  escribio = 'lo que escribió'
  sale = true
  fallanProcesos = false
  readonly perdidos = new Set<string>()
  alPedirProcesos: () => Promise<void> = async () => {}
  ahora = Date.now()
  paralelo!: Paralelo
  ideas!: GuardadoDeIdeas
  encargos!: Encargos
  private pid = 100

  constructor(
    readonly datos: string,
    readonly alfa: string,
  ) {
    this.conEncargos = [alfa]
  }

  async abrir(mas: Partial<DependenciasEncargos> = {}): Promise<void> {
    this.paralelo = new Paralelo({
      datos: this.datos,
      trabajando: (r) => this.ocupadas.has(r),
      tomada: (p) => this.encargos.tomada(p),
      mandar: async () => {},
      aLaVez: async () => this.aLaVez,
      alCambio: () => {},
      guardarLoEscrito: (r) => this.ideas.guardar(r),
      sinLoEscrito: (r, xs) => this.ideas.sinLosDeIridium(r, xs),
      registrar: (x) => this.registro.push(x),
      ahora: () => this.ahora,
    })
    this.ideas = new GuardadoDeIdeas(
      {
        archivo: join(this.datos, 'ideas-por-guardar.json'),
        ocupado: async (r) => this.encargos.tomada(r),
        enFila: (r, f) => this.paralelo.sinCruzarse(r, f),
        ramas: (r) => this.paralelo.bases(r),
        numerar: async () => 'T-900',
        registrar: () => {},
        alGuardar: (r) => void this.encargos.seGuardo(r),
      },
      { guardar: 600_000, nota: 600_000, reintentar: 600_000 },
    )
    await this.paralelo.iniciar()
    this.encargos = new Encargos({
      datos: this.datos,
      proyectos: async () => this.conEncargos,
      paralelo: this.paralelo,
      ocupada: (c) => this.ocupadas.has(c),
      chatDe: (c) => this.chats.get(c) ?? null,
      mandar: async (carpeta, texto, o) => {
        if (!this.sale) return false
        if (o.chat && this.perdidos.has(o.chat)) return 'sin-chat'
        await this.alMandar()
        this.mandados.push({
          carpeta,
          texto,
          nueva: o.nueva,
          ...(o.chat ? { chat: o.chat } : {}),
          ...(o.encargo ? { encargo: o.encargo, entrePartes: o.entrePartes } : {}),
        })
        this.ocupadas.add(carpeta)
        if (o.nueva) this.chats.set(carpeta, `chat-${this.mandados.length}`)
        return true
      },
      detener: async (c) => this.termina(c, { ...BIEN, resultado: 'detenida' }),
      aLaVez: async () => this.aLaVez,
      otrosTrabajando: () => 0,
      hayUso: () => this.uso,
      avisar: (t, x) => {
        this.avisos.push(t)
        this.textos.push(x)
      },
      registrar: (t) => this.registro.push(t),
      alCambiarProgramas: (p) => this.corren.push(p),
      ahora: () => this.ahora,
      esperaHerramientaMs: 20_000,
      programas: {
        procesos: async () => {
          if (this.fallanProcesos) throw new Error('Windows no contesta')
          await this.alPedirProcesos()
          return this.procesos
        },
        lanzarPrograma: async (_: string, o: Omit<Programa, 'pid' | 'nacio' | 'salida' | 'hijos'>) => {
          const pid = this.pid++
          this.programas.set(pid, { abierto: true, ordenTermino: false, hijos: [], quedan: [] })
          return {
            ...o,
            pid,
            nacio: pid,
            salida: join(this.datos, `${pid}.log`),
            hijos: [],
            lanzado: this.ahora,
          }
        },
        mirarPrograma: async (p: Programa) => this.comoEsta(p.pid),
        esperarPrograma: async (p: Programa) => {
          if (this.terminaEnseguida !== null)
            this.programas.set(p.pid, {
              abierto: false,
              ordenTermino: true,
              codigo: this.terminaEnseguida,
              hijos: [],
              quedan: [],
            })
          return this.comoEsta(p.pid)
        },
        salidaTocada: async (p: Programa) => ({ cuando: p.nacio, tamano: 0 }),
        ultimoArchivo: async () => ({ archivo: null, entero: true }),
        finalDe: async () => 'se quedó acá',
        cerrarPrograma: async (p: Programa) => {
          if (this.noCierra) return this.comoEsta(p.pid)
          this.programas.set(p.pid, { abierto: false, ordenTermino: true, hijos: [], quedan: [] })
          return this.comoEsta(p.pid)
        },
        salidaDe: async () => this.escribio,
        sinAnotar: async () => [],
        limpiarProgramas: async () => {},
      } as unknown as NonNullable<DependenciasEncargos['programas']>,
      ...mas,
    })
    await this.encargos.iniciar()
  }

  private comoEsta(pid: number): EstadoPrograma {
    return this.programas.get(pid) ?? { abierto: false, ordenTermino: true, hijos: [], quedan: [] }
  }

  async termina(carpeta: string, fin: FinDeTrabajo = BIEN): Promise<void> {
    this.ocupadas.delete(carpeta)
    await this.encargos.terminoDeResponder(carpeta, fin)
  }

  async leer(): Promise<DatosEncargos> {
    const texto = await readFile(join(this.datos, 'encargos.json'), 'utf8').catch(() => null)
    return texto ? JSON.parse(texto) : SIN_ENCARGOS
  }
  async encargoDe(id: string): Promise<Encargo> {
    const e = (await this.leer()).encargos.find((x) => x.id === id)
    if (!e) throw new Error(`no hay ${id}`)
    return e
  }

  /** La copia de un frente, una vez que su IA recibió el encargo. */
  async copiaDe(id: string): Promise<string> {
    return vi.waitFor(
      async () => {
        const e = await this.encargoDe(id)
        expect(e.estado, this.registro.join(' | ')).toBe('trabajando')
        return e.copia as string
      },
      { timeout: 20_000, interval: 50 },
    )
  }
  mensajes(carpeta: string): string[] {
    return this.mandados.filter((m) => mismaRuta(m.carpeta, carpeta)).map((m) => m.texto)
  }
  async mensaje(carpeta: string, n: number): Promise<string> {
    await vi.waitFor(() => expect(this.mensajes(carpeta).length).toBeGreaterThanOrEqual(n), {
      timeout: 20_000,
      interval: 50,
    })
    return this.mensajes(carpeta)[n - 1] as string
  }
  usar = (carpeta: string, h: Parameters<Encargos['paraIa']>[1], args: Record<string, unknown> = {}) =>
    this.encargos.paraIa(carpeta, h, args)
}

const pedido = (frente: string, mas: Record<string, unknown> = {}) => ({
  frente,
  titulo: `Lo de ${frente}`,
  lograr: 'Que ande',
  comprobar: 'Abrirlo',
  cambia: [`src/${frente}`],
  tamano: 'chico',
  ...mas,
})

/** Alfa, con tres frentes. */
const alfaDeMuestra = repoModelo(async (alfa) => {
  for (const f of ['armas', 'mapa', 'sonido']) {
    await mkdir(join(alfa, 'docs', 'modulos', f), { recursive: true })
    await writeFile(join(alfa, 'docs', 'modulos', f, 'estado.md'), `# ${f}\n`)
    await mkdir(join(alfa, 'src', f), { recursive: true })
    await writeFile(join(alfa, 'src', f, 'base.txt'), 'base\n')
  }
  await writeFile(join(alfa, '.gitignore'), 'pesados/\n')
  git(alfa, 'init', '-b', 'dev')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'config', 'core.autocrlf', 'false')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'primero')
})

// Las más largas hacen más de cien pedidos a git, uno detrás de otro, y con otra suite al lado cada uno tarda el triple:
// el tope es para lo que se cuelga (cada espera de adentro tiene el suyo, más corto).
describe('los encargos andando', { timeout: 120_000 }, () => {
  let raiz: string
  let m: Mundo

  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pa16-'))
    const alfa = join(raiz, 'Alfa')
    await alfaDeMuestra(alfa)
    m = new Mundo(join(raiz, 'datos'), alfa)
    await mkdir(m.datos, { recursive: true })
    await m.abrir()
  })
  afterEach(async () => {
    m.encargos.cerrando()
    m.ideas.cerrar()
    await vi.waitFor(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }), {
      timeout: 15_000,
      interval: 300,
    })
  })

  const guardar = async (en: string, archivo: string, texto: string, mensaje = 'algo') => {
    await mkdir(dirname(join(en, archivo)), { recursive: true })
    await writeFile(join(en, archivo), texto)
    git(en, 'add', '--', archivo)
    git(en, 'commit', '-m', mensaje)
  }

  // Lo que Iridium escribe en trabajo.md mientras hay encargos (T-435). Sin `describe` propio: una parte podría no tener
  // ninguna de estas.
  const TRABAJO = '# Trabajo\n\n## T-1 — Algo\nEstado: pendiente\n'
  const anotar = (titulo: string) =>
    anotarIdea({ ...lugarDeProyecto(m.alfa), registro: m.ideas.registro(m.alfa) }, titulo)
  const conTrabajo = async () => {
    await guardar(m.alfa, 'docs/README.md', '# Docs\n\n**Framework:** 2026-11-16\n')
    await guardar(m.alfa, 'docs/trabajo.md', TRABAJO)
  }

  it('ideas (T-435): no se le pide a la IA que tiene la carpeta: al soltar, queda guardado', async () => {
    await conTrabajo()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/colt.txt', 'colt\n')
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    expect(await anotar('Mientras trabajaba\nCon nota')).toEqual({ tipo: 'ok', codigo: 'T-2' })
    await m.ideas.ahora(m.alfa)
    expect(git(m.alfa, 'log', '-1', '--format=%s')).not.toContain('Ideas')
    const r = await m.usar(c, 'turno', { accion: 'soltar' })
    expect(r.ok, r.texto).toBe(true)
    expect(r.texto).not.toMatch(/T-2|trabajo\.md/)
    expect(git(m.alfa, 'log', '-1', '--format=%s')).toBe('Ideas: T-2')
    expect(git(m.alfa, 'status', '--porcelain')).toBe('')
  })

  it('ideas (T-435): si al soltar no se puede guardar, tampoco se le pide', async () => {
    await conTrabajo()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/colt.txt', 'colt\n')
    await m.usar(c, 'turno', { accion: 'pedir' })
    await anotar('Mientras trabajaba')
    await writeFile(join(m.alfa, '.git/index.lock'), '')
    const r = await m.usar(c, 'turno', { accion: 'soltar' })
    expect(r.ok, r.texto).toBe(true)
    await rm(join(m.alfa, '.git/index.lock'))
    expect(await m.ideas.pendientes(m.alfa)).toEqual(['T-2'])
  })

  it('ideas (T-435): al guardarse lo que frenaba, el que esperaba entra enseguida', async () => {
    await conTrabajo()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/colt.txt', 'colt\n')
    await guardar(c, 'docs/trabajo.md', `${TRABAJO}\n## T-9 — De la copia\nEstado: hecho\n`)
    await anotar('Una idea')
    const candado = join(m.alfa, '.git/index.lock')
    await writeFile(candado, '')
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).ok).toBe(true)
    await m.termina(c)
    await vi.waitFor(() => expect(m.registro.join(' | ')).toMatch(/E-1 espera: /), {
      timeout: 20_000,
      interval: 100,
    })
    expect(existsSync(join(m.alfa, 'src/armas/colt.txt'))).toBe(false)
    await rm(candado)
    // Sin que se guarde nada, sigue trabado hasta su próximo intento.
    await m.encargos.mirar()
    expect(existsSync(join(m.alfa, 'src/armas/colt.txt'))).toBe(false)
    await m.ideas.ahora(m.alfa)
    await vi.waitFor(() => expect(existsSync(join(m.alfa, 'src/armas/colt.txt'))).toBe(true), {
      timeout: 20_000,
      interval: 100,
    })
    const t = await readFile(join(m.alfa, 'docs/trabajo.md'), 'utf8')
    expect(t).toMatch(/T-2 — Una idea/)
    expect(t).toMatch(/T-9 — De la copia/)
  })

  it('con una versión de Iridium por entrar no empieza nada; lo pedido queda y sigue después (T-430)', async () => {
    let porEntrar = false
    m.encargos.cerrando()
    await m.abrir({ porEntrar: () => porEntrar })
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const armas = await m.copiaDe('E-1')
    porEntrar = true
    // Uno nuevo queda en la cola, y dice por qué.
    const nuevo = await m.usar(m.alfa, 'encargo', pedido('mapa'))
    expect(nuevo.texto).toContain('Espera a que entre la versión nueva de Iridium')
    // Lo que pide el que ya trabaja queda guardado: ni la carpeta ni un programa.
    const orden = await m.usar(armas, 'correr', { orden: 'node a.cjs', con: 'pruebas' })
    expect(orden.texto).toContain('Todavía no: espera a que entre la versión nueva de Iridium')
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('entre la versión nueva de Iridium')
    await m.termina(armas)
    await m.encargos.mirar()
    await m.encargos.quietos(5_000)
    expect(m.encargos.aMitad()).toEqual([])
    expect((await m.leer()).programas).toEqual([])
    expect((await m.encargoDe('E-2')).estado).toBe('cola')
    expect(m.mandados).toHaveLength(1)

    // Se reinicia y ya no hay nada por entrar: los dos siguen.
    m.encargos.cerrando()
    porEntrar = false
    await m.abrir({ porEntrar: () => porEntrar })
    await m.copiaDe('E-2')
    await vi.waitFor(async () => expect((await m.leer()).programas).toHaveLength(1), { timeout: 20_000 })
  })

  it('una carpeta que se está dando cuenta como a mitad hasta que termina (T-430)', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const armas = await m.copiaDe('E-1')
    await guardar(armas, 'src/armas/nuevo.txt', 'x\n')
    const pide = m.usar(armas, 'turno', { accion: 'pedir' })
    await vi.waitFor(() => expect(m.encargos.aMitad()).toEqual([m.alfa]), { timeout: 10_000, interval: 5 })
    await m.encargos.quietos(20_000)
    expect(m.encargos.aMitad()).toEqual([])
    expect((await m.leer()).turnos).toMatchObject([{ que: 'carpeta', encargo: 'E-1', paso: 'dado' }])
    expect((await pide).texto).toContain('Tienes la carpeta')
  })

  it('dos frentes preparan a la vez y entran de a uno, el segundo con lo del primero ya probado', async () => {
    const r1 = await m.usar(m.alfa, 'encargo', pedido('armas'))
    expect(r1).toMatchObject({ ok: true })
    expect(r1.texto).toContain('E-1')
    expect((await m.usar(m.alfa, 'encargo', pedido('mapa'))).ok).toBe(true)
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    // Los dos trabajan a la vez, cada uno en su copia, con lo que se pidió.
    expect([...m.ocupadas].sort()).toEqual([c1, c2].sort())
    expect(m.mensajes(c1)[0]).toContain('Que ande')
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toMatch(/E-1[\s\S]*E-2/)

    await guardar(c1, 'src/armas/colt.txt', 'colt\n')
    await guardar(c2, 'src/mapa/ruta.txt', 'ruta\n')
    // El primero entra: lo suyo ya está en el proyecto.
    const t1 = await m.usar(c1, 'turno', { accion: 'pedir' })
    expect(t1.texto).toContain('Tienes la carpeta')
    expect(existsSync(join(m.alfa, 'src/armas/colt.txt'))).toBe(true)
    expect(m.encargos.tomada(m.alfa)).toBe(true)
    // El segundo espera: nada suyo entró, y termina su respuesta.
    const t2 = await m.usar(c2, 'turno', { accion: 'pedir' })
    expect(t2.texto).toMatch(/Todavía no: espera la carpeta/)
    expect(existsSync(join(m.alfa, 'src/mapa/ruta.txt'))).toBe(false)
    await m.termina(c2)
    expect(m.mensajes(c2)).toHaveLength(1)

    // El primero trabaja en la carpeta y la suelta: lo que hizo ahí vuelve a su copia, y entra el segundo solo.
    await writeFile(join(m.alfa, 'src/armas/colt.txt'), 'colt armada\n')
    const sucio = await m.usar(c1, 'turno', { accion: 'soltar' })
    expect(sucio).toMatchObject({ ok: false })
    expect(sucio.texto).toContain('src/armas/colt.txt')
    git(m.alfa, 'commit', '-am', 'armada')
    expect((await m.usar(c1, 'turno', { accion: 'soltar' })).ok).toBe(true)
    expect(await readFile(join(c1, 'src/armas/colt.txt'), 'utf8')).toBe('colt armada\n')
    // Antes de entrar, lo del primero ya está en su copia y se le pide probarlo junto (D-415).
    expect(await m.mensaje(c2, 2)).toMatch(
      /src\/armas\/colt\.txt[\s\S]*Compila y prueba[\s\S]*vuelve a pedir la carpeta/,
    )
    expect(await readFile(join(c2, 'src/armas/colt.txt'), 'utf8')).toBe('colt armada\n')
    expect(existsSync(join(m.alfa, 'src/mapa/ruta.txt'))).toBe(false)
    expect((await m.usar(c2, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    expect(existsSync(join(m.alfa, 'src/mapa/ruta.txt'))).toBe(true)

    // Con la carpeta en la mano no se cierra.
    expect((await m.usar(c2, 'encargo_cerrar', alCerrar('x'))).ok).toBe(false)
    expect((await m.usar(c2, 'turno', { accion: 'soltar' })).ok).toBe(true)
  })

  it('al cerrar dos frentes, lo de los dos queda junto, sin copias, y el chat se entera una vez', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await guardar(c1, 'src/armas/colt.txt', 'colt\n')
    await guardar(c2, 'src/mapa/ruta.txt', 'ruta\n')
    expect((await m.usar(c1, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    expect((await m.usar(c1, 'turno', { accion: 'soltar' })).ok).toBe(true)
    // El segundo recibe lo del primero y se le pide probarlo junto antes de cerrar.
    expect((await m.usar(c2, 'encargo_cerrar', alCerrar('x'))).texto).toContain('Compila y prueba')
    for (const [c, resumen] of [
      [c1, 'Quedó la Colt'],
      [c2, 'Quedó la ruta'],
    ] as const) {
      expect((await m.usar(c, 'encargo_cerrar', alCerrar(resumen))).ok).toBe(true)
      await m.termina(c)
    }
    await vi.waitFor(
      async () => {
        expect(existsSync(c1) || existsSync(c2)).toBe(false)
        expect((await m.leer()).turnos).toEqual([])
      },
      { timeout: 20_000, interval: 100 },
    )
    expect(await readFile(join(m.alfa, 'src/armas/colt.txt'), 'utf8')).toBe('colt\n')
    expect(await readFile(join(m.alfa, 'src/mapa/ruta.txt'), 'utf8')).toBe('ruta\n')
    expect(m.encargos.tomada(m.alfa)).toBe(false)
    expect(git(m.alfa, 'status', '--porcelain')).toBe('')
    await vi.waitFor(() => expect(git(m.alfa, 'branch', '--list', 'paralelo/*')).toBe(''), 10_000)
    // El chat del proyecto se entera con el próximo mensaje, una sola vez.
    const n = await m.encargos.novedades(m.alfa)
    expect(n?.texto).toContain('Quedó la Colt')
    await n?.dicho()
    expect((await m.encargos.novedades(m.alfa))?.texto ?? '').not.toContain('Quedó la Colt')
  }, 120_000)

  /** Pasa el tiempo y Iridium mira cada tanto, como con el reloj de verdad. */
  const pasan = async (minutos: number) => {
    for (let i = 0; i < minutos; i += 2) {
      m.ahora += 2 * 60_000
      await m.encargos.mirar()
    }
  }
  const dosConPruebas = async () => {
    // Los programas de mentira nacen en la hora de mentira.
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await m.usar(c1, 'correr', { orden: 'probar.bat', con: 'pruebas' })
    expect((await m.usar(c2, 'correr', { orden: 'otra.bat', con: 'pruebas' })).texto).toContain('Todavía no')
    await m.termina(c1)
    await m.termina(c2)
    return [c1, c2] as const
  }
  const conPruebas = async () =>
    (await m.leer()).turnos.filter((t) => t.que === 'pruebas').map((t) => t.encargo)

  it('una medida se pide con `sola` y corre marcada: nadie empieza otra al lado (T-464)', async () => {
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await m.usar(c1, 'correr', { orden: 'medir.bat', con: 'pruebas', sola: true })
    expect((await m.leer()).programas.map((p) => [p.orden, p.sola])).toEqual([['medir.bat', true]])
    const motor = await m.usar(c2, 'correr', { orden: 'otra.bat' })
    expect(motor.texto).toContain('mide sin nada al lado')
  })

  it('una corta corre al lado de una larga, se ven las dos y, si se alarga, queda dicho (T-443)', async () => {
    m.ahora = 0
    const corta = 'pnpm vitest run tests/corta.test.ts'
    for (const f of ['armas', 'mapa', 'sonido']) await m.usar(m.alfa, 'encargo', pedido(f))
    const [c1, c2, c3] = [await m.copiaDe('E-1'), await m.copiaDe('E-2'), await m.copiaDe('E-3')]
    // Dos corridas de un minuto: desde ahí se sabe que suele ser corta.
    for (const pid of [100, 101]) {
      await m.usar(c2, 'correr', { orden: corta, con: 'pruebas' })
      m.ahora += 60_000
      m.programas.set(pid, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
      await m.encargos.mirar()
    }
    await m.usar(c1, 'correr', { orden: 'probar.bat', con: 'pruebas' })
    expect((await m.usar(c2, 'correr', { orden: corta, con: 'pruebas' })).texto).toContain('sigue corriendo')
    expect((await m.usar(c3, 'correr', { orden: 'otra.bat', con: 'pruebas' })).texto).toContain('Todavía no')
    const ver = (await m.usar(m.alfa, 'frentes_ver')).texto
    expect(ver).toContain('Las pruebas pesadas: E-1 «Lo de armas», corre «probar.bat»')
    expect(ver).toContain('Las pruebas cortas, al lado de las largas: E-2 «Lo de mapa», corre «pnpm vitest')
    const enAhora = async () =>
      (await m.encargos.verAhora(m.alfa))?.turnos.map((t) => [t.que, t.frente, t.sigue, t.detalle])
    expect(await enAhora()).toEqual([
      ['Las pruebas pesadas', 'armas', 'sonido', ''],
      ['Las pruebas cortas', 'mapa', null, ''],
    ])
    // Los programas de mentira nacen en la hora de su número, casi cero: ya pasaron los 3 minutos.
    m.ahora += 3 * 60_000
    await m.encargos.mirar()
    expect(await enAhora()).toEqual([
      ['Las pruebas pesadas', 'armas', 'sonido', ''],
      ['Las pruebas pesadas', 'mapa', 'sonido', 'tarda más de lo que suele: entró como corta'],
    ])
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('Entró como corta y tarda más')
  })

  it('si a la copia le falta instalar lo que usa la prueba, lo dice y no toma turno (T-443)', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await writeFile(
      join(c, 'package.json'),
      JSON.stringify({ scripts: { test: 'vitest run' }, devDependencies: { vitest: '5.1.2' } }),
    )
    await writeFile(join(c, 'pnpm-lock.yaml'), '')
    const orden = { orden: 'call pnpm test', con: 'pruebas' }
    const r = await m.usar(c, 'correr', orden)
    expect(r.ok).toBe(false)
    expect(r.texto).toContain('a tu copia le falta instalar «vitest»')
    expect(r.texto).toContain('`pnpm install --frozen-lockfile`')
    const d = await m.leer()
    expect([d.turnos, d.programas, d.encargos[0]?.pide]).toEqual([[], [], undefined])
    // Instalado, entra.
    await mkdir(join(c, 'node_modules/vitest'), { recursive: true })
    await mkdir(join(c, 'node_modules/.bin'), { recursive: true })
    await writeFile(join(c, 'node_modules/vitest/package.json'), '{}')
    await writeFile(join(c, 'node_modules/.bin/vitest.cmd'), '')
    expect((await m.usar(c, 'correr', orden)).texto).toContain('sigue corriendo')
  })

  it('unas pruebas colgadas se cortan: pasa el que sigue, se le dice por qué y hay un aviso; a la segunda, frenado (T-408)', async () => {
    const [c1] = await dosConPruebas()
    await pasan(18)
    expect(await conPruebas()).toEqual(['E-1'])
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toMatch(
      /Las pruebas pesadas: E-1 «Lo de armas», corre «probar\.bat» desde hace 1\d min \(/,
    )
    expect(m.avisos).toEqual([])
    await pasan(8)
    await vi.waitFor(async () => expect(await conPruebas()).toEqual(['E-2']), 10_000)
    const dicho = await m.mensaje(c1, 2)
    expect(dicho).toMatch(/Iridium cortó «probar\.bat» por colgado: lleva 2\d min sin escribir nada/)
    expect(dicho).toContain('se quedó acá')
    expect(m.avisos).toEqual(['Se cortó una corrida colgada'])
    expect((await m.usar(c1, 'correr')).texto).toContain('Iridium lo cortó por colgado')

    // La corrige y se cuelga otra vez: no vuelve a empezar solo.
    m.programas.set(101, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
    await m.usar(c1, 'correr', { orden: 'probar.bat', con: 'pruebas' })
    await m.termina(c1)
    const antes = m.mensajes(c1).length
    await pasan(30)
    const e = await m.encargoDe('E-1')
    expect([e.estado, e.frenadoPor]).toEqual(['frenado', 'colgado'])
    expect(await conPruebas()).not.toContain('E-1')
    expect(m.avisos.at(-1)).toBe('«Lo de armas» se colgó otra vez y quedó frenado')
    await pasan(30)
    expect(m.mensajes(c1)).toHaveLength(antes)
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('Sus pruebas se colgaron dos veces')
  })

  it('unas pruebas ya colgadas al abrir Iridium se cortan también, sin decidir apenas abre (T-408)', async () => {
    const [c1] = await dosConPruebas()
    m.encargos.cerrando()
    // Su conversación ya no está al reabrir: sigue en otra, con el encargo entero y lo que pasó.
    m.perdidos.add((await m.encargoDe('E-1')).chat as string)
    m.ahora += 10 * 60 * 60_000
    await m.abrir()
    await m.encargos.mirar()
    expect(await conPruebas()).toEqual(['E-1'])
    await pasan(14)
    expect(await conPruebas()).toEqual(['E-2'])
    expect(m.avisos).toEqual(['Se cortó una corrida colgada'])
    const dicho = await m.mensaje(c1, 2)
    expect(dicho).toContain('su conversación se perdió')
    expect(dicho).toMatch(/Iridium cortó «probar\.bat» por colgado: [\s\S]*se quedó acá/)
  })

  it('dijo cuánto tarda: no se corta; y si Windows no lo deja cerrar, el turno sigue ocupado y se avisa (T-408)', async () => {
    const [c1] = await dosConPruebas()
    expect((await m.usar(c1, 'correr', { minutos: 60 })).texto).toContain('puede tardar 60 min')
    await pasan(50)
    expect(await conPruebas()).toEqual(['E-1'])
    expect(m.avisos).toEqual([])
    m.noCierra = true
    await pasan(30)
    expect(await conPruebas()).toEqual(['E-1'])
    expect(m.avisos).toEqual(['Unas pruebas pueden estar colgadas'])
  })

  it('el motor quieto no se corta: se avisa una vez y se le pide a su IA que lo mire (T-408)', async () => {
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'correr', { orden: 'motor.exe' })
    await m.termina(c)
    await pasan(80)
    expect(m.programas.get(100)?.abierto).toBe(true)
    expect(m.avisos).toEqual(['Lo que corre con el motor puede estar colgado'])
    expect(await m.mensaje(c, 2)).toMatch(
      /«motor\.exe» puede estar colgado: lleva 4\d min[\s\S]*Sigue abierto/,
    )
  })

  /** E-3 corre pruebas; detrás esperan E-1, con la carpeta y las pruebas, y E-2, solo con las pruebas (T-438). */
  const filaDeTres = async (siguen: string[] = [], sola = false, dos = 'pruebas') => {
    m.ahora = 0
    for (const f of ['armas', 'mapa', 'sonido']) await m.usar(m.alfa, 'encargo', pedido(f))
    const [c1, c2, c3] = [await m.copiaDe('E-1'), await m.copiaDe('E-2'), await m.copiaDe('E-3')]
    await m.usar(c3, 'correr', { orden: 'tres.bat', con: 'pruebas' })
    m.ahora++
    await m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas', carpeta: true, sola })
    m.ahora++
    await m.usar(c2, 'correr', { orden: 'dos.bat', con: dos })
    for (const [id, c] of [
      ['E-1', c1],
      ['E-2', c2],
      ['E-3', c3],
    ] as const)
      if (!siguen.includes(id)) await m.termina(c)
    return [c1, c2] as const
  }
  const terminaPrograma = async (pid: number) => {
    m.programas.set(pid, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
  }
  const corrieron = async () => (await m.leer()).programas.map((p) => p.orden)
  const corre = (orden: string) =>
    vi.waitFor(async () => expect((await corrieron()).at(-1), m.registro.join(' | ')).toBe(orden), 10_000)
  /** Deja la preparación de la carpeta detenida hasta que se la suelta. */
  const frenarPreparacion = () => {
    const de = m.paralelo.traerParaProbar.bind(m.paralelo)
    let soltar = () => {}
    const puerta = new Promise<void>((r) => {
      soltar = r
    })
    const espia = vi.spyOn(m.paralelo, 'traerParaProbar').mockImplementation(async (c) => {
      await puerta
      return de(c)
    })
    return { soltar, empezo: () => vi.waitFor(() => expect(espia).toHaveBeenCalled(), 10_000) }
  }

  it('el primero de la fila no pierde las pruebas mientras se le prepara la carpeta (T-438)', async () => {
    await filaDeTres()
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    // Dos vueltas más en medio de la preparación: no se las dan al que sigue.
    await m.encargos.mirar()
    await m.encargos.mirar()
    expect(await corrieron()).toEqual(['tres.bat'])
    p.soltar()
    await corre('uno.bat')
    expect((await m.leer()).turnos.map((t) => `${t.que} ${t.encargo}`).sort()).toEqual([
      'carpeta E-1',
      'pruebas E-1',
    ])
    await terminaPrograma(101)
    await corre('dos.bat')
  })

  it('una medida espera sin la carpeta, y mientras se la preparan no empieza nadie (T-474)', async () => {
    await filaDeTres([], true, 'motor')
    await m.encargos.mirar()
    expect((await m.leer()).turnos.map((t) => `${t.que} ${t.encargo}`)).toEqual(['pruebas E-3'])
    expect(await corrieron()).toEqual(['tres.bat'])
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain(
      'mide sin nada al lado, y mientras tanto no empieza otra orden',
    )
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    await m.encargos.mirar()
    await m.encargos.mirar()
    expect(await corrieron()).toEqual(['tres.bat'])
    p.soltar()
    await corre('uno.bat')
    await m.encargos.mirar()
    expect(await corrieron()).toEqual(['tres.bat', 'uno.bat'])
    await terminaPrograma(101)
    await vi.waitFor(async () => expect((await corrieron()).sort()).toContain('dos.bat'), 10_000)
  })

  it('si prepararle la carpeta tarda de más y empezó otra, la medida no la recibe y conserva su lugar (T-474)', async () => {
    await filaDeTres([], true)
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    m.ahora += 11 * 60_000
    await m.encargos.mirar()
    await corre('dos.bat')
    p.soltar()
    // Las pruebas son del mismo proyecto: no llega a recibirla, y sigue en la fila.
    await vi.waitFor(() => expect(m.registro.join('\n')).toContain('E-1 no recibe lo que le tocaba'), 10_000)
    await m.encargos.mirar()
    expect((await corrieron()).at(-1)).toBe('dos.bat')
    expect((await m.leer()).turnos.filter((t) => t.encargo === 'E-1')).toEqual([])
    await terminaPrograma(101)
    await corre('uno.bat')
  })

  it('una medida del motor que recibió la carpeta con otra ya corriendo no la retiene (T-474)', async () => {
    m.ahora = 0
    for (const f of ['armas', 'mapa']) await m.usar(m.alfa, 'encargo', pedido(f))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    const p = frenarPreparacion()
    const pide = m.usar(c1, 'correr', { orden: 'medir.bat', con: 'motor', carpeta: true, sola: true })
    await p.empezo()
    m.ahora += 11 * 60_000
    await m.usar(c2, 'correr', { orden: 'otra.bat', con: 'pruebas' })
    expect(await corrieron()).toEqual(['otra.bat'])
    await m.termina(c2)
    p.soltar()
    expect((await pide).texto).toContain('Todavía no')
    await m.termina(c1)
    await vi.waitFor(
      async () =>
        expect((await m.leer()).turnos.map((t) => `${t.que} ${t.encargo}`)).toEqual(['pruebas E-2']),
      10_000,
    )
    expect((await m.leer()).encargos.find((x) => x.id === 'E-1')?.pide).toMatchObject({
      turnos: ['carpeta', 'motor'],
      sola: true,
    })
    await terminaPrograma(100)
    await corre('medir.bat')
  })

  /** El usuario pide la PC; si nada corre, es suya. */
  const laPide = (toma: boolean) =>
    m.encargos.datosDelTurno.cambiar((d) => {
      const n = pedirLaPc(d, m.ahora)
      return toma ? mirarElTurno(n, { corre: false, espera: false, sinTocar: 0, ahora: m.ahora }).datos : n
    })

  it('con la PC en manos del usuario, la carpeta se da, lo pesado espera y al soltarla sigue la fila (T-472)', async () => {
    m.ahora = 0
    for (const f of ['armas', 'mapa']) await m.usar(m.alfa, 'encargo', pedido(f))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await laPide(true)
    const r = await m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas' })
    expect(r.texto).toMatch(/Todavía no[\s\S]*a que el usuario termine de probar/)
    await m.termina(c1)
    expect((await m.usar(c2, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    await m.usar(c2, 'turno', { accion: 'soltar' })
    await m.usar(c2, 'correr', { orden: 'dos.bat', con: 'pruebas' })
    await m.termina(c2)
    m.ahora += 60_000
    await m.encargos.mirar()
    expect(await corrieron()).toEqual([])
    await m.encargos.datosDelTurno.cambiar((d) => soltarLaPc(d, m.ahora))
    await corre('uno.bat')
    await terminaPrograma(100)
    await corre('dos.bat')
  })

  it('si el usuario la toma mientras a otro se le prepara la carpeta para correr, no la retiene (T-472)', async () => {
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c1 = await m.copiaDe('E-1')
    const p = frenarPreparacion()
    const pide = m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas', carpeta: true })
    await p.empezo()
    await laPide(true)
    p.soltar()
    expect((await pide).texto).toContain('Todavía no')
    await m.termina(c1)
    await vi.waitFor(async () => expect((await m.leer()).turnos).toEqual([]), 10_000)
    expect(await corrieron()).toEqual([])
    await m.encargos.datosDelTurno.cambiar((d) => soltarLaPc(d, m.ahora))
    await corre('uno.bat')
  })

  it('a quien dejó el motor abierto se le pide una vez que lo cierre cuando el usuario espera la PC (T-472)', async () => {
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c1 = await m.copiaDe('E-1')
    await m.usar(c1, 'correr', { orden: 'abrir.bat', con: 'motor', carpeta: true })
    m.ahora += 60_000
    m.programas.set(100, { abierto: true, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
    await laPide(false)
    await m.encargos.mirar()
    await m.termina(c1)
    await vi.waitFor(
      () => expect(m.mensajes(c1).join(' ')).toContain('El usuario espera la PC para probar'),
      10_000,
    )
    await m.encargos.mirar()
    await m.termina(c1)
    expect(m.mensajes(c1).filter((t) => t.includes('espera la PC para probar'))).toHaveLength(1)
  })

  it('a quien pide medir con la carpeta en la mano se le dice que la suelte (T-474)', async () => {
    m.ahora = 0
    for (const f of ['armas', 'mapa']) await m.usar(m.alfa, 'encargo', pedido(f))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await m.usar(c2, 'correr', { orden: 'otra.bat', con: 'pruebas' })
    await m.usar(c1, 'turno', { accion: 'pedir' })
    const r = await m.usar(c1, 'correr', { orden: 'medir.bat', con: 'motor', sola: true })
    expect(r.texto).toMatch(
      /Todavía no[\s\S]*suéltala[\s\S]*`carpeta: true`[\s\S]*recién cuando puedes medir/,
    )
  })

  it('si la preparación se niega o tiene que esperar, el que sigue corre enseguida y nada queda tomado (T-438)', async () => {
    const [c1] = await filaDeTres()
    // Primero, el proyecto tiene sin guardar lo que trae la copia: el pedido queda esperando.
    await guardar(c1, 'src/armas/base.txt', 'de armas\n')
    await writeFile(join(m.alfa, 'src/armas/base.txt'), 'sin guardar\n')
    await terminaPrograma(100)
    await corre('dos.bat')
    expect(m.registro.join('\n')).toContain('E-1 espera: ')
    expect((await m.leer()).turnos.map((t) => `${t.que} ${t.encargo}`)).toEqual(['pruebas E-2'])
    // Después, la copia tiene algo sin guardar: se le niega y las pruebas quedan libres.
    git(m.alfa, 'checkout', '--', 'src/armas/base.txt')
    await writeFile(join(c1, 'src/armas/base.txt'), 'a medias\n')
    m.ahora += 60 * 60_000
    await terminaPrograma(101)
    await vi.waitFor(() => expect(m.registro.join('\n')).toContain('E-1 no recibe la carpeta'), 10_000)
    await m.encargos.mirar()
    expect((await m.leer()).turnos).toEqual([])
  })

  it('cancelar al que se le prepara la carpeta suelta lo guardado, y el que sigue corre (T-438)', async () => {
    m.encargos.cerrando()
    await m.abrir({ esperaHerramientaMs: 200 })
    await filaDeTres()
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    // A la mitad no se corta; terminado, se cancela con lo que tenía.
    const no = await m.usar(m.alfa, 'encargo', { accion: 'cancelar', id: 'E-1', conservar: false })
    expect(no.texto).toContain('se le está preparando la carpeta')
    p.soltar()
    await corre('uno.bat')
    const si = await m.usar(m.alfa, 'encargo', { accion: 'cancelar', id: 'E-1', conservar: false })
    expect(si.ok, si.texto).toBe(true)
    await corre('dos.bat')
    expect((await m.leer()).turnos.filter((t) => t.que === 'pruebas').map((t) => t.encargo)).toEqual(['E-2'])
  })

  it('si Iridium se cierra a mitad de la preparación, al reabrir la fila sigue (T-438)', async () => {
    await filaDeTres()
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    // Nada quedó anotado: lo guardado se va con Iridium.
    expect((await m.leer()).turnos).toEqual([])
    m.encargos.cerrando()
    await m.abrir()
    await corre('uno.bat')
    await terminaPrograma(101)
    await corre('dos.bat')
    p.soltar()
  })

  it('una preparación que no termina no retiene las pruebas para siempre, y si no recibe lo suyo queda dicho (T-438)', async () => {
    await filaDeTres()
    const p = frenarPreparacion()
    await terminaPrograma(100)
    await p.empezo()
    m.ahora += 11 * 60_000
    await m.encargos.mirar()
    await corre('dos.bat')
    p.soltar()
    await vi.waitFor(
      () => expect(m.registro.join('\n')).toContain('E-1 no recibe lo que le tocaba: pruebas ya es de E-2'),
      10_000,
    )
    await terminaPrograma(101)
    await corre('uno.bat')
  })

  it('con el chat respondiendo al liberarse las pruebas, se le guardan hasta 5 minutos (T-438)', async () => {
    await filaDeTres()
    m.ocupadas.add(m.alfa)
    await terminaPrograma(100)
    await m.encargos.mirar()
    expect(await corrieron()).toEqual(['tres.bat'])
    // El chat termina: las recibe en el momento.
    m.ocupadas.delete(m.alfa)
    await m.encargos.mirar()
    await corre('uno.bat')
    await terminaPrograma(101)
    await corre('dos.bat')
  })

  it('si su propia IA todavía responde al liberarse las pruebas, se le guardan hasta 5 minutos (T-438)', async () => {
    const [c1] = await filaDeTres(['E-1'])
    await terminaPrograma(100)
    await m.encargos.mirar()
    expect(await corrieron()).toEqual(['tres.bat'])
    // Termina de responder: las recibe en el momento.
    await m.termina(c1)
    await corre('uno.bat')
    await terminaPrograma(101)
    await corre('dos.bat')
  })

  it('si su propia IA sigue respondiendo pasado el tope, corre el que sigue (T-438)', async () => {
    await filaDeTres(['E-1'])
    await terminaPrograma(100)
    await pasan(4)
    expect(await corrieron()).toEqual(['tres.bat'])
    await pasan(2)
    await corre('dos.bat')
  })

  it('si el chat sigue respondiendo pasado el tope, corre el que sigue (T-438)', async () => {
    await filaDeTres()
    m.ocupadas.add(m.alfa)
    await terminaPrograma(100)
    await pasan(4)
    expect(await corrieron()).toEqual(['tres.bat'])
    await pasan(2)
    await corre('dos.bat')
  })

  it('el Director ordena la fila, le escribe a uno que espera y cierra otro ya junto (T-463)', async () => {
    const [c1, c2] = await filaDeTres()
    const fila = (await m.usar(m.alfa, 'frentes_ver')).texto
    expect(fila).toMatch(/E-2 [^\n]* Lo pidió hace [^\n]*«dos\.bat»/)
    // Un frente no puede: es del chat del proyecto.
    expect((await m.usar(c2, 'encargo', { accion: 'ordenar', fila: ['E-2'] })).ok).toBe(false)
    expect((await m.usar(m.alfa, 'encargo', { accion: 'ordenar', fila: ['E-2', 'E-1'] })).ok).toBe(true)
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('Lo pusiste 1.º en el orden')

    const antes = m.mensajes(c1).length
    const r = await m.usar(m.alfa, 'encargo', {
      accion: 'escribir',
      id: 'E-1',
      mensaje: 'Ya no hace falta esa tanda.',
      retirar: true,
    })
    expect(r.texto).toContain('salió de la fila')
    const recibio = await m.mensaje(c1, antes + 1)
    expect(recibio).toContain('El Director del proyecto te escribe sobre el encargo E-1')
    expect(recibio).toContain('Ya no hace falta esa tanda.')
    expect(recibio).toContain('uno.bat')
    expect((await m.encargoDe('E-1')).pide).toBeUndefined()

    // Mientras responde no se cierra; con algo sin juntar, tampoco, y no se pierde.
    const cierra = { accion: 'cerrar', id: 'E-1', hecho: 'Ya está en el proyecto', falta: 'La tanda final' }
    expect((await m.usar(m.alfa, 'encargo', cierra)).texto).toContain('está respondiendo')
    await guardar(c1, 'src/armas/colt.txt', 'colt\n')
    await m.usar(c1, 'correr', { orden: 'otra.bat', con: 'pruebas' })
    await m.termina(c1)
    expect((await m.usar(m.alfa, 'encargo', cierra)).texto).toContain(
      '1 commit que el proyecto todavía no tiene',
    )
    git(m.alfa, 'merge', '--no-edit', git(c1, 'rev-parse', 'HEAD'))
    const cerrado = await m.usar(m.alfa, 'encargo', cierra)
    expect(cerrado.ok, cerrado.texto).toBe(true)
    expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'hecho', cierre: { falta: 'La tanda final' } })

    await terminaPrograma(100)
    await corre('dos.bat')
    expect(await corrieron()).toEqual(['tres.bat', 'dos.bat'])
  })

  it('la instrucción del chat del proyecto le dice que reparta; la de un frente y la de otro proyecto, no', async () => {
    expect(await m.encargos.instruccion(m.alfa)).toContain('`encargo`')
    expect(await m.encargos.instruccion(m.alfa)).toContain('guárdalo en git antes de terminar')
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    expect(await m.encargos.instruccion(await m.copiaDe('E-1'))).toBeNull()
    expect(await m.encargos.instruccion(join(raiz, 'Beta'))).toBeNull()
  })

  it('lo cerrado sin pedir la carpeta se junta solo, y el que cambia el mismo modelo espera', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas', { cambia: ['src/comun.txt', 'src/casa.umap'] }))
    const r = await m.usar(m.alfa, 'encargo', pedido('mapa', { cambia: ['src/comun.txt', 'src/casa.umap'] }))
    expect(r.texto).toContain('los dos cambian')
    const c1 = await m.copiaDe('E-1')
    expect((await m.encargoDe('E-2')).estado).toBe('cola')
    await guardar(c1, 'src/comun.txt', 'de armas\n')
    await m.usar(c1, 'encargo_cerrar', alCerrar('listo'))
    await m.termina(c1)
    const c2 = await m.copiaDe('E-2')
    // El segundo arranca con lo del primero ya adentro.
    expect(await readFile(join(c2, 'src/comun.txt'), 'utf8')).toBe('de armas\n')
  })

  it('dos que cambian el mismo código van a la vez; el segundo lo prueba con lo del primero antes de entrar (D-415)', async () => {
    const lineas = Array.from({ length: 30 }, (_, i) => `linea ${i}`)
    const con = (i: number, t: string) => `${lineas.map((l, j) => (j === i ? t : l)).join('\n')}\n`
    await guardar(m.alfa, 'src/comun.txt', con(-1, ''))
    for (const f of ['armas', 'mapa'])
      expect((await m.usar(m.alfa, 'encargo', pedido(f, { cambia: ['src/comun.txt'] }))).texto).toContain(
        'Arranca ahora',
      )
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await guardar(c1, 'src/comun.txt', con(2, 'de armas'))
    await guardar(c2, 'src/comun.txt', con(25, 'de mapa'))
    expect((await m.usar(c1, 'encargo_cerrar', alCerrar('listo'))).ok).toBe(true)
    await m.termina(c1)
    await vi.waitFor(() => expect(existsSync(c1)).toBe(false), 20_000)

    // El proyecto cambió: no se cierra hasta probarlo, y lo del otro ya está en su copia.
    const antes = await m.usar(c2, 'encargo_cerrar', alCerrar('listo'))
    expect(antes).toMatchObject({ ok: false })
    expect(antes.texto).toContain('Compila y prueba')
    const junto = await readFile(join(c2, 'src/comun.txt'), 'utf8')
    expect(junto).toContain('de armas')
    expect(junto).toContain('de mapa')
    expect(await readFile(join(m.alfa, 'src/comun.txt'), 'utf8')).not.toContain('de mapa')
    expect((await m.usar(c2, 'encargo_cerrar', alCerrar('listo'))).ok).toBe(true)
    await m.termina(c2)
    await vi.waitFor(
      async () => expect(await readFile(join(m.alfa, 'src/comun.txt'), 'utf8')).toBe(junto),
      20_000,
    )
  })

  it('si cambiaron la misma línea, el segundo la une en su copia y el proyecto no se rompe', async () => {
    await guardar(m.alfa, 'src/comun.txt', 'base\n')
    for (const f of ['armas', 'mapa'])
      await m.usar(m.alfa, 'encargo', pedido(f, { cambia: ['src/comun.txt'] }))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await guardar(c1, 'src/comun.txt', 'de armas\n')
    await guardar(c2, 'src/comun.txt', 'de mapa\n')
    await m.usar(c1, 'encargo_cerrar', alCerrar('listo'))
    await m.termina(c1)
    await vi.waitFor(() => expect(existsSync(c1)).toBe(false), 20_000)
    expect((await m.usar(c2, 'encargo_cerrar', alCerrar('listo'))).texto).toContain('git merge dev')
    expect(await readFile(join(m.alfa, 'src/comun.txt'), 'utf8')).toBe('de armas\n')
    expect(git(m.alfa, 'status', '--porcelain')).toBe('')
    expect(() => git(c2, 'merge', 'dev')).toThrow()
    await guardar(c2, 'src/comun.txt', 'de armas y de mapa\n')
    expect((await m.usar(c2, 'encargo_cerrar', alCerrar('listo'))).ok).toBe(true)
    await m.termina(c2)
    await vi.waitFor(
      async () => expect(await readFile(join(m.alfa, 'src/comun.txt'), 'utf8')).toBe('de armas y de mapa\n'),
      20_000,
    )
  })

  it('mientras se está sacando el modo, no se dejan encargos nuevos', async () => {
    m.encargos.cerrando()
    await m.abrir({ sacandose: async () => true })
    const r = await m.usar(m.alfa, 'encargo', pedido('armas'))
    expect(r).toMatchObject({ ok: false })
    expect(r.texto).toContain('sacó Trabaja por encargos')
  })

  it('lo que git no guarda se lleva y se trae, sin pisar lo que cambió por otro lado', async () => {
    await mkdir(join(m.alfa, 'pesados'))
    await writeFile(join(m.alfa, 'pesados/colt.glb'), 'vieja')
    const entrega = [{ de: 'pesados/colt.glb', a: 'pesados/colt.glb' }]
    const sinHoja = await m.usar(m.alfa, 'encargo', pedido('armas', { entrega }))
    expect(sinHoja.ok).toBe(false)
    const hoja = 'docs/modulos/armas/colt.md'
    await m.usar(m.alfa, 'encargo', pedido('armas', { entrega, trae: ['pesados/colt.glb'], hoja }))
    const c = await m.copiaDe('E-1')
    expect(await readFile(join(c, 'pesados/colt.glb'), 'utf8')).toBe('vieja')
    await writeFile(join(c, 'pesados/colt.glb'), 'nueva')
    // Sin la hoja de datos no entra.
    const falta = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(falta.texto).toContain(hoja)
    await guardar(c, hoja, '# Medidas\n')
    // Otro la cambió en el proyecto: se avisa y no se pisa.
    await writeFile(join(m.alfa, 'pesados/colt.glb'), 'de otro')
    const choca = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(choca).toMatchObject({ ok: false })
    expect(choca.texto).toContain('vistos')
    expect(await readFile(join(m.alfa, 'pesados/colt.glb'), 'utf8')).toBe('de otro')
    // Cambió otra vez después de avisarle: darlo por visto no alcanza.
    await writeFile(join(m.alfa, 'pesados/colt.glb'), 'de otro, de nuevo')
    const vistos = ['pesados/colt.glb']
    expect((await m.usar(c, 'turno', { accion: 'pedir', vistos })).texto).toContain('Volvió a cambiar')
    const da = await m.usar(c, 'turno', { accion: 'pedir', vistos })
    expect(da.texto).toContain('Tienes la carpeta')
    expect(await readFile(join(m.alfa, 'pesados/colt.glb'), 'utf8')).toBe('nueva')
  })

  it('lo que git no guarda y el encargo no nombra no se pierde ni se copia a mano: se pide, y lo lleva Iridium', async () => {
    await mkdir(join(m.alfa, 'pesados'), { recursive: true })
    await writeFile(join(m.alfa, 'pesados/base.bin'), 'base')
    await writeFile(join(m.alfa, 'pesados/mapa.uasset'), 'del usuario')
    await m.usar(m.alfa, 'encargo', pedido('armas', { trae: ['pesados/base.bin'] }))
    const c = await m.copiaDe('E-1')
    await writeFile(join(c, 'pesados/colt.uasset'), 'colt')
    await writeFile(join(c, 'pesados/mapa.uasset'), 'otro')
    await writeFile(join(c, 'pesados/prueba.tmp.bin'), 'x')

    // Ni pedir la carpeta ni cerrar: dice cuáles, y lo que trajo y no tocó no cuenta.
    const r = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(r).toMatchObject({ ok: false })
    expect(r.texto).toMatch(/pesados\/colt\.uasset/)
    expect(r.texto).not.toContain('base.bin')
    const x = await m.usar(c, 'encargo_cerrar', alCerrar('x'))
    expect(x).toMatchObject({ ok: false })
    expect(x.texto).toContain('`entrega`')

    // Al nombrarlos pide la hoja, y el que ya estaba en el proyecto y no vio choca: no se pisa.
    const mal = await m.usar(c, 'turno', { accion: 'pedir', entrega: ['colt.uasset'], hoja: 'docs/hoja.md' })
    expect(mal.texto).toContain('No está en tu copia: colt.uasset')
    expect((await m.encargoDe('E-1')).entrega.some((x) => x.de === 'colt.uasset')).toBe(false)
    const con = { accion: 'pedir', entrega: ['pesados/colt.uasset', 'pesados/mapa.uasset'] }
    const seQuedan = ['pesados/prueba.tmp.bin']
    expect((await m.usar(c, 'turno', { ...con, seQuedan })).texto).toContain('falta la hoja')
    await guardar(c, 'docs/modulos/armas/hoja.md', 'medidas')
    const choca = await m.usar(c, 'turno', { ...con, seQuedan, hoja: 'docs/modulos/armas/hoja.md' })
    expect(choca).toMatchObject({ ok: false })
    expect(choca.texto).toMatch(/cambió por otro lado[^.]*pesados\/mapa\.uasset/)
    expect(await readFile(join(m.alfa, 'pesados/mapa.uasset'), 'utf8')).toBe('del usuario')

    // Mirado, entra con lo suyo en su lugar, sin lo que dijo que se queda.
    const vistos = ['pesados/mapa.uasset']
    expect((await m.usar(c, 'turno', { accion: 'pedir', vistos })).texto).toContain('Tienes la carpeta')
    expect(await readFile(join(m.alfa, 'pesados/colt.uasset'), 'utf8')).toBe('colt')
    expect(await readFile(join(m.alfa, 'pesados/mapa.uasset'), 'utf8')).toBe('otro')
    expect(existsSync(join(m.alfa, 'pesados/prueba.tmp.bin'))).toBe(false)
    // Con la carpeta en la mano, sumar otro no haría nada: se le dice.
    const tarde = await m.usar(c, 'turno', { accion: 'pedir', entrega: ['pesados/otro.uasset'] })
    expect(tarde).toMatchObject({ ok: false })
    expect(tarde.texto).toContain('suéltala')
    expect((await m.usar(c, 'turno', { accion: 'soltar' })).ok).toBe(true)
    expect((await m.usar(c, 'encargo_cerrar', alCerrar('listo'))).ok).toBe(true)
  })

  // ── Un juntado frenado por algo que no se resuelve solo (E-185) ──────────────────────────────────────────────────

  /** Pasan esos minutos: Iridium prueba juntar y mira los encargos, y lo que empezó termina. */
  const pasaron = async (minutos: number) => {
    m.ahora += minutos * 60_000
    await m.paralelo.vuelta()
    await m.encargos.mirar()
    await vi.waitFor(() => expect(m.encargos.tomada(m.alfa)).toBe(false), { timeout: 20_000, interval: 50 })
  }
  /** `armas` pidió la carpeta para entregar algo que el proyecto tiene cambiado sin guardar. */
  const frenarArmas = async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/base.txt', 'del frente\n')
    await writeFile(join(m.alfa, 'src/armas/base.txt'), 'sin guardar\n')
    const r = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(r.texto).toContain('Todavía no')
    await m.termina(c)
    return c
  }
  const soltarArchivo = () => git(m.alfa, 'checkout', '--', 'src/armas/base.txt')
  const FRENA_ARMAS = '1 encargo de Alfa no se puede juntar'

  it('un encargo que no se junta por algo sin guardar avisa a los 10 minutos, cada 2 horas y al reabrir, y se va al guardarlo (E-185)', async () => {
    await frenarArmas()
    await pasaron(9)
    expect(m.avisos).toEqual([])
    expect((await m.encargos.verAhora(m.alfa))?.necesita).toEqual([])
    await pasaron(2)
    expect(m.avisos).toEqual([FRENA_ARMAS])
    expect(m.textos[0]).toMatch(
      /^Desde hace 11 min, porque hay cambios sin guardar en git en la carpeta del proyecto \(src\/armas\/base\.txt\)\. Nada se perdió/,
    )
    // Para el celular, lo mismo; en Frentes y para la IA del proyecto, frenado y con el archivo.
    expect(m.encargos.avisosPapelera()).toMatchObject([{ proyecto: m.alfa, titulo: FRENA_ARMAS }])
    const a = await m.encargos.verAhora(m.alfa)
    expect(a?.necesita).toMatchObject([{ clave: 'freno:proyecto', titulo: '1 encargo no se puede juntar' }])
    expect(a?.cola).toMatchObject([{ id: 'E-1', frenado: true }])
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toMatch(
      /E-1[^\n]*frenado porque hay cambios sin guardar[^\n]*src\/armas\/base\.txt[\s\S]*Frenados sin poder juntarse[^\n]*E-1/,
    )

    for (let i = 0; i < 2; i++) await pasaron(50)
    expect(m.avisos).toHaveLength(1)
    await pasaron(RECORDAR_FRENO_MS / 60_000 - 100)
    await pasaron(1)
    expect(m.avisos).toEqual([FRENA_ARMAS, FRENA_ARMAS])

    // Al reabrir Iridium, una vez, sin esperar otros 10 minutos.
    m.encargos.cerrando()
    await m.abrir()
    await pasaron(1)
    await pasaron(1)
    expect(m.avisos).toHaveLength(3)

    // Iridium no guardó ni deshizo nada. Guardado, deja de verse como frenado enseguida.
    expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('sin guardar\n')
    soltarArchivo()
    expect((await m.encargos.verAhora(m.alfa))?.necesita).toEqual([])
    await vi.waitFor(
      async () => expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('del frente\n'),
      20_000,
    )
    expect(m.encargos.avisosPapelera()).toEqual([])
    expect(m.avisos).toHaveLength(3)
  })

  it('con una IA trabajando en la carpeta del proyecto no avisa; al quedar quieta, sí (E-185)', async () => {
    await frenarArmas()
    m.ocupadas.add(m.alfa)
    await pasaron(30)
    expect(m.avisos).toEqual([])
    m.ocupadas.delete(m.alfa)
    await pasaron(1)
    expect(m.avisos).toEqual([FRENA_ARMAS])
  })

  it('si se guarda antes de los 10 minutos no avisa nunca (E-185)', async () => {
    await frenarArmas()
    await pasaron(9)
    soltarArchivo()
    m.ahora += 5 * 60_000
    await m.encargos.mirar()
    await vi.waitFor(
      async () => expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('del frente\n'),
      20_000,
    )
    expect(m.avisos).toEqual([])
  })

  it('un frente sin encargo también avisa, en un proyecto que no trabaja por encargos, y con dos por lo mismo sale uno (E-185)', async () => {
    m.conEncargos = []
    const frentes = ['armas', 'mapa'].map((clave) => ({
      clave,
      nombre: clave,
      toca: [`src/${clave}`],
      choques: [],
    })) as unknown as Parameters<Paralelo['empezar']>[2]
    for (const f of ['armas', 'mapa']) {
      const c = await m.paralelo.empezar(m.alfa, f, frentes)
      await guardar(c.carpeta, `src/${f}/base.txt`, 'del frente\n')
    }
    const estaba = () => m.avisos.length
    for (const f of ['armas', 'mapa']) await writeFile(join(m.alfa, 'src', f, 'base.txt'), 'sin guardar\n')
    await pasaron(0)
    await pasaron(9)
    expect(estaba()).toBe(0)
    expect((await m.paralelo.vista(m.alfa)).map((c) => c.frenada)).toEqual([undefined, undefined])
    await pasaron(2)
    expect(m.avisos).toEqual(['2 frentes de Alfa no se pueden juntar'])
    expect(m.textos[0]).toMatch(/src\/armas\/base\.txt, src\/mapa\/base\.txt/)
    expect((await m.paralelo.vista(m.alfa))[0]?.frenada).toMatch(/^Frenado porque .*src\/armas\/base\.txt/)
    await pasaron(60)
    expect(estaba()).toBe(1)
    await pasaron(61)
    expect(estaba()).toBe(2)
    // Reabrir, y resolver uno: el otro sigue.
    m.encargos.cerrando()
    await m.abrir()
    await pasaron(1)
    expect(estaba()).toBe(3)
    soltarArchivo()
    await pasaron(1)
    expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('del frente\n')
    expect((await m.paralelo.vista(m.alfa)).map((c) => !!c.frenada)).toEqual([false, true])
    git(m.alfa, 'checkout', '--', 'src/mapa/base.txt')
    await pasaron(1)
    expect(m.encargos.avisosPapelera()).toEqual([])
    expect(estaba()).toBe(3)
  })

  it('avisa si el proyecto quedó en otra rama y si git falla, y no por un frente sin nada que juntar (E-185)', async () => {
    m.conEncargos = []
    const frentes = [{ clave: 'mapa', nombre: 'mapa', toca: ['src/mapa'], choques: [] }]
    const c = await m.paralelo.empezar(
      m.alfa,
      'mapa',
      frentes as unknown as Parameters<Paralelo['empezar']>[2],
    )
    git(m.alfa, 'checkout', '-b', 'otra')
    await pasaron(0)
    await pasaron(15)
    expect(m.avisos).toEqual([])
    await guardar(c.carpeta, 'src/mapa/base.txt', 'del frente\n')
    await pasaron(0)
    await pasaron(11)
    expect(m.textos).toEqual([expect.stringContaining('el proyecto está en la rama otra, no en dev')])
    // De vuelta en la suya, git no puede escribir: es otro freno.
    git(m.alfa, 'checkout', 'dev')
    await writeFile(join(m.alfa, '.git', 'index.lock'), '')
    await pasaron(0)
    await pasaron(11)
    expect(m.textos).toHaveLength(2)
    expect(m.textos[1]).toContain('algo falló al juntarlo')
    expect(m.textos[1]).toContain('index.lock')
    await rm(join(m.alfa, '.git', 'index.lock'))
    await pasaron(1)
    expect(m.encargos.avisosPapelera()).toEqual([])
    expect(await readFile(join(m.alfa, 'src/mapa/base.txt'), 'utf8')).toBe('del frente\n')
  })

  it('con la papelera llena espera sin perder nada, se avisa sin repetir en cada intento y, al hacer lugar, sigue solo (T-382)', async () => {
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 30 })
    const donde = m.paralelo.carpetaPapelera(m.alfa)
    const vieja = join(donde, 'otro-E-0-20261201-101010-001')
    await mkdir(vieja, { recursive: true })
    await writeFile(join(vieja, 'x.fbx'), 'x'.repeat(25))
    const ficha = {
      id: 'otro-E-0-20261201-101010-001',
      proyecto: m.alfa,
      frente: 'otro',
      cuando: m.ahora - 60_000,
      vence: m.ahora + 20 * 24 * 60 * 60_000,
      archivos: 1,
      bytes: 25,
      nombres: ['x.fbx'],
      antes: 'E-0',
    }
    await writeFile(`${vieja}.json`, JSON.stringify(ficha))
    await mkdir(join(m.alfa, 'pesados'), { recursive: true })
    for (const f of ['armas', 'mapa'])
      await writeFile(join(m.alfa, 'pesados', `${f}.fbx`), `${f}-${'1'.repeat(9)}`)
    for (const f of ['armas', 'mapa'])
      await m.usar(m.alfa, 'encargo', pedido(f, { cambia: [`src/${f}`, `pesados/${f}.fbx`] }))
    const copias = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    for (const [i, c] of copias.entries()) {
      await guardar(c, `src/${i ? 'mapa' : 'armas'}/n.txt`, 'n\n')
      const r = await m.usar(c, 'turno', { accion: 'pedir' })
      if (i === 0) expect(r.texto).toMatch(/Todavía no: frenado porque la papelera de Iridium está llena/)
      await m.termina(c)
      await vi.waitFor(
        async () => expect((await m.encargoDe(`E-${i + 1}`)).pide?.papelera).toBeDefined(),
        30_000,
      )
    }
    // Ni entró nada ni se borró nada.
    expect(existsSync(join(m.alfa, 'src/armas/n.txt'))).toBe(false)
    expect(existsSync(join(vieja, 'x.fbx'))).toBe(true)
    const avisos = () => m.avisos.filter((a) => a.includes('papelera'))
    const anotado = () => m.registro.filter((r) => r.includes(' espera: ') && r.includes('papelera'))
    expect(avisos()).toEqual(['La papelera de Iridium frena 1 encargo de Alfa'])
    expect(anotado()).toHaveLength(2)

    // Se prueba de nuevo varias veces: ni otro aviso ni otra línea por intento.
    for (let i = 0; i < 3; i++) {
      m.ahora += 20 * 60_000
      await m.encargos.mirar()
      await vi.waitFor(() => expect(m.encargos.tomada(m.alfa)).toBe(false), 30_000)
    }
    expect([avisos().length, anotado().length]).toEqual([1, 2])
    // Pasadas dos horas sigue frenado: se recuerda, una vez, con cuántos son ahora (T-429).
    m.ahora += RECORDAR_PAPELERA_MS
    await m.encargos.mirar()
    await vi.waitFor(() => expect(m.encargos.tomada(m.alfa)).toBe(false), 30_000)
    await m.encargos.mirar()
    expect(avisos()).toEqual([
      'La papelera de Iridium frena 1 encargo de Alfa',
      'La papelera de Iridium frena 2 encargos de Alfa',
    ])
    expect(m.encargos.avisosPapelera()).toMatchObject([
      { proyecto: m.alfa, texto: expect.stringMatching(/^Están frenados desde hace 3 h porque la papelera/) },
    ])
    // Al reabrir Iridium se vuelve a decir, una vez: el de antes pudo pasar sin que nadie lo viera.
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 30 })
    m.ahora += 20 * 60_000
    await m.encargos.mirar()
    await vi.waitFor(() => expect(anotado()).toHaveLength(4), 30_000)
    m.ahora += 20 * 60_000
    await m.encargos.mirar()
    await vi.waitFor(() => expect(m.encargos.tomada(m.alfa)).toBe(false), 30_000)
    expect(avisos()).toHaveLength(3)
    // Si al reabrir no puede ni probar (la carpeta está en otra cosa), a los pocos minutos se avisa igual.
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 30, ocupadas: () => [{ proyecto: m.alfa, por: 'se está sincronizando' }] })
    await m.encargos.mirar()
    expect(avisos()).toHaveLength(3)
    m.ahora += 6 * 60_000
    await m.encargos.mirar()
    await m.encargos.mirar()
    expect(avisos()).toHaveLength(4)
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 30 })
    await vi.waitFor(() => expect(avisos()).toHaveLength(5), 30_000)
    // Los dos ya probaron: lo que sigue no se cruza con un intento a medias.
    await vi.waitFor(() => expect(anotado()).toHaveLength(6), 30_000)
    await vi.waitFor(() => expect(m.encargos.tomada(m.alfa)).toBe(false), 30_000)

    // Lo dice donde se ven los encargos y a la IA del proyecto, con qué borrar.
    const ver = (await m.usar(m.alfa, 'frentes_ver')).texto
    expect(ver).toMatch(/E-1[^\n]*: frenado porque la papelera de Iridium está llena/)
    expect(ver).toContain('otro-E-0-20261201-101010-001')
    const a = await m.encargos.verAhora(m.alfa)
    expect(a?.necesita).toMatchObject([{ clave: 'papelera', papelera: true }])
    expect(a?.necesita[0]?.titulo).toBe('2 encargos están frenados porque la papelera de Iridium está llena')

    // El usuario la borra: deja de pedírselo y entran enseguida, sin esperar al próximo intento.
    await rm(vieja, { recursive: true })
    expect((await m.encargos.verAhora(m.alfa))?.necesita).toEqual([])
    await vi.waitFor(() => expect(existsSync(join(m.alfa, 'src/armas/n.txt'))).toBe(true), 30_000)
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).pide).toBeUndefined(), 30_000)
    const guardadas = await enPapelera(donde)
    expect(guardadas.map((f) => f.antes)).toContain('E-1')
    expect(await readFile(join(guardadas[0]?.carpeta ?? '', 'pesados/armas.fbx'), 'utf8')).toBe(
      'armas-111111111',
    )
  }, 180_000)

  it('con la papelera llena de esta semana borra solo lo más viejo y sigue, también el que ya esperaba (T-407)', async () => {
    m.encargos.cerrando()
    // Con este tope no entra ni borrando: así queda frenado, con dos detrás, como los que ya esperaban al actualizar.
    await m.abrir({ topePapelera: 30 })
    const donde = m.paralelo.carpetaPapelera(m.alfa)
    const viejas: string[] = []
    for (const d of [5, 4, 3, 2, 1]) {
      const id = `otro-E-9${d}-20261201-101010-00${d}`
      const carpeta = join(donde, id)
      await mkdir(carpeta, { recursive: true })
      await writeFile(join(carpeta, 'x.fbx'), `${d}`.repeat(15))
      const cuando = m.ahora - d * 24 * 60 * 60_000
      const ficha = { id, proyecto: m.alfa, frente: 'otro', cuando, vence: cuando + 30 * 24 * 60 * 60_000 }
      await writeFile(
        `${carpeta}.json`,
        JSON.stringify({ ...ficha, archivos: 1, bytes: 15, nombres: ['x.fbx'], antes: `E-9${d}` }),
      )
      viejas.push(carpeta)
    }
    await mkdir(join(m.alfa, 'pesados'), { recursive: true })
    await writeFile(join(m.alfa, 'pesados', 'armas.fbx'), 'armas-111111111')
    await m.usar(m.alfa, 'encargo', pedido('armas', { cambia: ['src/armas', 'pesados/armas.fbx'] }))
    await m.usar(m.alfa, 'encargo', pedido('mapa', { despuesDe: ['E-1'] }))
    await m.usar(m.alfa, 'encargo', pedido('sonido', { despuesDe: ['E-2'] }))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/n.txt', 'n\n')
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('papelera de Iridium está llena')
    expect(m.avisos).toEqual(['La papelera de Iridium frena 3 encargos de Alfa'])
    const antes = await m.encargos.verAhora(m.alfa)
    expect([antes?.trabajando, antes?.borradas]).toEqual([[], []])
    expect(viejas.every((v) => existsSync(v))).toBe(true)
    await m.termina(c)
    expect((await m.encargoDe('E-1')).pide?.papelera).toBeDefined()

    // Iridium se abre de nuevo y ahora sí alcanza borrando: sin que nadie toque nada, recibe la carpeta.
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 60 })
    await vi.waitFor(() => expect(existsSync(join(m.alfa, 'src/armas/n.txt'))).toBe(true), 30_000)
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).pide).toBeUndefined(), 30_000)
    expect(viejas.map((v) => existsSync(v))).toEqual([false, false, true, true, true])
    expect(m.avisos).toHaveLength(1)
    const v = await m.encargos.verAhora(m.alfa)
    expect(v?.necesita).toEqual([])
    expect(v?.borradas).toMatchObject([
      {
        libero: 30,
        para: 'para el encargo E-1 de Alfa',
        copias: [{ proyecto: 'Alfa' }, { proyecto: 'Alfa' }],
      },
    ])
    // Y sigue dicho al reabrir.
    m.encargos.cerrando()
    await m.abrir({ topePapelera: 60 })
    expect((await m.encargos.verAhora(m.alfa))?.borradas).toEqual(v?.borradas)
  }, 180_000)

  it('el motor lo usa uno por vez; al que esperaba se le escribe cuando termina el otro', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
    await m.usar(m.alfa, 'encargo', pedido('mapa', { motor: true }))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    const uno = await m.usar(c1, 'correr', { orden: 'motor.exe uno' })
    expect(uno.texto).toContain('sigue corriendo')
    const dos = await m.usar(c2, 'correr', { orden: 'motor.exe dos' })
    expect(dos.texto).toMatch(/Todavía no: espera el motor/)
    expect(m.encargos.conPrograma()).toEqual([c1])
    // La ventana se entera de lo que corre, con su encargo (T-348).
    expect(m.corren.at(-1)).toMatchObject([{ copia: c1, frente: 'armas', titulo: 'Lo de armas' }])
    await m.termina(c1)
    await m.termina(c2)
    // Termina el primero: se le avisa a su IA y arranca el del segundo.
    const [pid] = [...m.programas.keys()]
    m.programas.set(pid as number, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
    expect(await m.mensaje(c1, 2)).toContain('Terminó «motor.exe uno»')
    await vi.waitFor(async () =>
      expect((await m.leer()).programas.map((p) => p.orden)).toContain('motor.exe dos'),
    )
    expect((await m.usar(c1, 'correr')).texto).toContain('terminó con código 0')
    expect(m.corren.at(-1)?.map((p) => p.frente)).toEqual(['mapa'])
  })

  it('si el motor le rechaza algo con la carpeta en la mano, le dice que la suelte; si sale bien o no la tiene, no', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
    const c = await m.copiaDe('E-1')
    const correr = async (codigo: number) => {
      const antes = new Set(m.programas.keys())
      await m.usar(c, 'correr', { orden: `motor.exe ${codigo}` })
      const pid = [...m.programas.keys()].find((x) => !antes.has(x)) as number
      m.programas.set(pid, { abierto: false, ordenTermino: true, codigo, hijos: [], quedan: [] })
      await m.encargos.mirar()
      return (await m.usar(c, 'correr')).texto
    }
    expect(await correr(1)).not.toContain('suéltala ahora')
    // No entrega nada: no se le dice que lo que entrega está en su lugar.
    const t = await m.usar(c, 'turno', { accion: 'pedir', motor: true })
    expect(t.texto).toContain('Tu copia ya está junta.')
    expect(await correr(1)).toContain('suéltala ahora')
    // Dos seguidas con error: la tercera espera al Director (T-463).
    expect((await m.usar(m.alfa, 'encargo', { accion: 'seguir', id: 'E-1' })).ok).toBe(true)
    expect(await correr(0)).not.toContain('suéltala ahora')
  })

  describe('la carpeta para una sola orden (PA-I29)', () => {
    const terminar = (codigo = 0) => {
      const pid = [...m.programas.keys()].at(-1) as number
      m.programas.set(pid, { abierto: false, ordenTermino: true, codigo, hijos: [], quedan: [] })
    }
    const turnos = async () => (await m.leer()).turnos.map((t) => t.que)

    it('junta su copia, corre en el proyecto, suelta sola y entra el que esperaba, todo sin su IA', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
      await m.usar(m.alfa, 'encargo', pedido('mapa'))
      const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
      await guardar(c1, 'src/armas/colt.txt', 'colt\n')
      const r = await m.usar(c1, 'correr', { orden: 'motor.exe probar', carpeta: true })
      expect(r.texto).toContain('sigue corriendo')
      expect(existsSync(join(m.alfa, 'src/armas/colt.txt'))).toBe(true)
      expect((await m.leer()).programas[0]).toMatchObject({ carpeta: m.alfa, suelta: true })
      expect(await turnos()).toEqual(['carpeta', 'motor'])
      expect((await m.usar(c2, 'turno', { accion: 'pedir' })).texto).toContain('Todavía no')
      await m.termina(c1)
      await m.termina(c2)
      // La orden cambió algo que git guarda y alguien lo guardó: vuelve a su copia.
      await guardar(m.alfa, 'src/armas/base.txt', 'del motor\n')
      terminar()
      await m.encargos.mirar()
      expect(await m.mensaje(c1, 2)).toMatch(
        /Terminó «motor\.exe probar»[\s\S]*Salió con código 0\. La carpeta se soltó sola/,
      )
      expect((await m.leer()).turnos.filter((t) => t.encargo === 'E-1')).toEqual([])
      expect(await readFile(join(c1, 'src/armas/base.txt'), 'utf8')).toBe('del motor\n')
      // Al otro le toca: se le pide probar con lo que entró, o entra.
      expect(await m.mensaje(c2, 2)).toMatch(/carpeta/)
      const v = await m.usar(c1, 'correr')
      expect(v.texto).toContain('terminó con código 0')
      expect(v.texto).toContain('La carpeta se soltó sola')
    })

    it('si termina enseguida, lo contesta la herramienta con la carpeta ya suelta', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas'))
      const c = await m.copiaDe('E-1')
      m.terminaEnseguida = 3
      const r = await m.usar(c, 'correr', { orden: 'compilar.bat', carpeta: true, con: 'pruebas' })
      expect(r.texto).toContain('terminó con código 3')
      expect(r.texto).toContain('La carpeta se soltó sola')
      expect(r.texto).not.toContain('suéltala ahora')
      expect(await turnos()).toEqual([])
    })

    it('si la orden deja algo sin guardar, la carpeta queda suya y se le dice qué', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
      const c = await m.copiaDe('E-1')
      await m.usar(c, 'correr', { orden: 'motor.exe importar', carpeta: true })
      await m.termina(c)
      await writeFile(join(m.alfa, 'src/armas/base.txt'), 'importado\n')
      terminar()
      await m.encargos.mirar()
      expect(await m.mensaje(c, 2)).toMatch(/La carpeta no se soltó[\s\S]*src\/armas\/base\.txt/)
      const r = await m.usar(c, 'correr')
      expect(r.texto).toMatch(/La carpeta no se soltó[\s\S]*src\/armas\/base\.txt/)
      // Una IA lo guardaba en su copia una y otra vez, y el encargo se frenaba con la carpeta tomada.
      expect(r.texto).toContain(`git -C "${m.alfa}" add`)
      expect(r.texto).toContain('en tu copia no alcanza')
      expect(await turnos()).toEqual(['carpeta'])
      git(m.alfa, 'commit', '-am', 'importado')
      expect((await m.usar(c, 'turno', { accion: 'soltar' })).ok).toBe(true)
      expect(await turnos()).toEqual([])
    })

    it('si no se le puede dar, dice por qué, no corre nada y no queda con la carpeta', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
      const c = await m.copiaDe('E-1')
      await writeFile(join(c, 'src/armas/base.txt'), 'a medias\n')
      const r = await m.usar(c, 'correr', { orden: 'motor.exe', carpeta: true })
      expect(r).toMatchObject({ ok: false })
      expect(r.texto).toMatch(/No se te dio la carpeta: [\s\S]*sin guardar en git/)
      expect(m.programas.size).toBe(0)
      expect(await turnos()).toEqual([])
    })

    it('detenido con la orden en marcha, Frentes dice que la carpeta se libera sola, y se libera', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
      const c = await m.copiaDe('E-1')
      await m.usar(c, 'correr', { orden: 'motor.exe', carpeta: true })
      await m.termina(c)
      await m.encargos.detenerUno(m.alfa, 'E-1')
      expect((await m.encargos.verAhora(m.alfa))?.necesita[0]?.detalle).toContain('termina solo')
      terminar()
      await m.encargos.mirar()
      await vi.waitFor(async () => expect(await turnos()).toEqual([]), 10_000)
      expect((await m.encargoDe('E-1')).estado).toBe('frenado')
    })

    it('al reabrir Iridium con la orden ya terminada, la suelta igual', async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
      const c = await m.copiaDe('E-1')
      await m.usar(c, 'correr', { orden: 'motor.exe', carpeta: true })
      m.encargos.cerrando()
      await m.termina(c, { ...BIEN, resultado: 'detenida' })
      terminar()
      await m.abrir()
      expect(await m.mensaje(c, 2)).toContain('Terminó «motor.exe»')
      expect(await turnos()).toEqual([])
    })
  })

  it('el chat del proyecto pide la carpeta: si la tiene un frente, no queda esperándola', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'turno', { accion: 'pedir' })
    m.ocupadas.add(m.alfa)
    const r = await m.usar(m.alfa, 'turno', { accion: 'pedir' })
    expect(r).toMatchObject({ ok: false })
    expect(r.texto).toContain('E-1')
    expect((await m.leer()).pedidosChat).toEqual([])
    await m.usar(c, 'turno', { accion: 'soltar' })
    expect((await m.usar(m.alfa, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    // Mientras la tiene el chat, el frente espera aunque el chat haya terminado de responder.
    m.ocupadas.delete(m.alfa)
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('Todavía no')
    expect((await m.usar(m.alfa, 'turno', { accion: 'soltar' })).ok).toBe(true)
    await m.termina(c)
    expect(await m.mensaje(c, 2)).toContain('Ya tienes la carpeta')
    // Terminó una parte (PA-I26): va con su encargo entero, por si conviene seguir en otra conversación.
    const [primero, segundo] = m.mandados.filter((x) => mismaRuta(x.carpeta, c))
    expect(primero?.encargo).toBeUndefined()
    expect(segundo).toMatchObject({
      nueva: false,
      entrePartes: true,
      encargo: expect.stringMatching(/Que ande[\s\S]*- Tienes la carpeta del proyecto/),
    })
  })

  it('al cerrar Iridium se corta y al volver sigue en su misma conversación', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'turno', { accion: 'pedir' })
    const chat = (await m.encargoDe('E-1')).chat
    expect(chat).toBeTruthy()
    m.encargos.cerrando()
    await m.termina(c, { ...BIEN, resultado: 'detenida' })
    expect((await m.encargoDe('E-1')).frenadoPor).toBeUndefined()
    m.chats.clear()
    await m.abrir()
    const texto = await m.mensaje(c, 2)
    expect(texto).toContain('se cortó sin terminar')
    expect(texto).toContain('Todavía tienes la carpeta')
    // También va con su encargo entero: si la caché venció, sigue en otra (D-422).
    expect(m.mandados.at(-1)).toMatchObject({
      nueva: false,
      chat,
      entrePartes: false,
      encargo: expect.stringMatching(/Que ande[\s\S]*- Tienes la carpeta del proyecto/),
    })
    // Después de dos veces frenado sin cerrar no insiste: lo tiene el chat del proyecto.
    for (let i = 0; i < 4 && (await m.encargoDe('E-1')).estado !== 'frenado'; i++) {
      const n = m.mensajes(c).length
      await m.termina(c)
      await vi.waitUntil(() => m.mensajes(c).length > n, { timeout: 3000, interval: 50 }).catch(() => {})
    }
  })

  it('si su conversación ya no existe al volver, sigue en una nueva, en la misma copia', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'turno', { accion: 'pedir' })
    const chat = (await m.encargoDe('E-1')).chat as string
    await writeFile(join(c, 'src/armas/a-medias.txt'), 'a medias\n')
    m.encargos.cerrando()
    m.ocupadas.clear()
    m.chats.clear()
    m.perdidos.add(chat)
    await m.abrir()
    const texto = await m.mensaje(c, 2)
    expect(m.mandados.at(-1)).toMatchObject({ nueva: true })
    // Recibe el encargo entero, porque no se acuerda de nada, y que todavía tiene la carpeta.
    expect(texto).toContain('Que ande')
    expect(texto).toContain('su conversación se perdió')
    expect(texto).toContain('Todavía tienes la carpeta')
    expect(existsSync(join(c, 'src/armas/a-medias.txt'))).toBe(true)
    await vi.waitFor(async () => {
      const e = await m.encargoDe('E-1')
      expect(e.estado).toBe('trabajando')
      expect(e.chat && e.chat !== chat).toBeTruthy()
    }, 10_000)
  })

  it('el que detuvo el usuario no sigue solo; con su mensaje, sí', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.termina(c, { ...BIEN, resultado: 'detenida' })
    await m.encargos.mirar()
    expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'frenado', frenadoPor: 'usuario' })
    expect(m.mensajes(c)).toHaveLength(1)
    await m.encargos.escribio(c, 'sigue', async () => {
      m.ocupadas.add(c)
      return true
    })
    expect((await m.encargoDe('E-1')).estado).toBe('trabajando')
  })

  it('cancelar aparta lo hecho en otra rama o lo junta, como se elija', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await guardar(c1, 'src/armas/a.txt', 'a\n')
    await guardar(c2, 'src/mapa/b.txt', 'b\n')
    await writeFile(join(c2, 'src/mapa/suelto.txt'), 'sin guardar\n')
    expect((await m.usar(m.alfa, 'encargo', { accion: 'cancelar', id: 'E-1' })).texto).toContain('conservar')
    expect((await m.usar(m.alfa, 'encargo', { accion: 'cancelar', id: 'E-1', conservar: false })).ok).toBe(
      true,
    )
    expect((await m.usar(m.alfa, 'encargo', { accion: 'cancelar', id: 'E-2', conservar: true })).ok).toBe(
      true,
    )
    await vi.waitFor(() => expect(existsSync(c1) || existsSync(c2)).toBe(false), {
      timeout: 20_000,
      interval: 100,
    })
    expect(existsSync(join(m.alfa, 'src/armas/a.txt'))).toBe(false)
    expect(git(m.alfa, 'branch', '--list', 'apartado/*')).toContain('apartado/armas-')
    expect(existsSync(join(m.alfa, 'src/mapa/b.txt'))).toBe(true)
    expect(existsSync(join(m.alfa, 'src/mapa/suelto.txt'))).toBe(true)
  })

  const seCierra = (c: string) =>
    vi.waitFor(
      async () => {
        expect(existsSync(c), m.registro.join(' | ')).toBe(false)
        expect(await m.paralelo.de(m.alfa)).toEqual([])
      },
      { timeout: 20_000, interval: 100 },
    )
  const cancelar = (id: string, conservar: boolean) =>
    m.usar(m.alfa, 'encargo', { accion: 'cancelar', id, conservar })
  /** Deja en la copia un merge con un choque sin resolver. */
  const chocarEn = async (c: string) => {
    await guardar(c, 'src/armas/base.txt', 'del frente\n')
    await guardar(m.alfa, 'src/armas/base.txt', 'del proyecto\n')
    expect(() => git(c, 'merge', 'dev')).toThrow()
  }

  it('cancelar descartando mientras se le da la carpeta no junta lo descartado a sus espaldas', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/a.txt', 'a\n')
    // La carpeta se está dando cuando llega el cancelar.
    let seguir = () => {}
    const frenada = new Promise<void>((r) => {
      seguir = r
    })
    const juntar = m.paralelo.juntarDeEncargo.bind(m.paralelo)
    const empezo = new Promise<void>((r) => {
      m.paralelo.juntarDeEncargo = async (x) => {
        r()
        await frenada
        return juntar(x)
      }
    })
    const da = m.usar(c, 'turno', { accion: 'pedir' })
    await empezo
    let cancelado = false
    const cancela = cancelar('E-1', false).then((r) => {
      cancelado = true
      return r
    })
    await new Promise((r) => setTimeout(r, 300))
    // Espera a que termine: no se cancela a mitad de camino.
    expect(cancelado).toBe(false)
    expect((await m.encargoDe('E-1')).estado).toBe('trabajando')
    seguir()
    expect((await da).texto).toContain('Tienes la carpeta')
    const r = await cancela
    expect(r.ok).toBe(true)
    // Lo que alcanzó a entrar no queda escondido: el chat del proyecto recibe la carpeta y se le dice.
    expect(r.texto).toContain('ahora es tuya')
  })

  it('cancelar conservando con un merge a medias no mete las marcas del choque: se aparta', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await chocarEn(c)
    expect((await cancelar('E-1', true)).ok).toBe(true)
    await seCierra(c)
    expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('del proyecto\n')
    const rama = git(m.alfa, 'branch', '--list', 'apartado/*', '--format=%(refname:short)')
    expect(git(m.alfa, 'show', `${rama}:src/armas/base.txt`)).toContain('del frente')
  })

  it('un merge que el frente está resolviendo no se deshace al volver a escribirle', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await chocarEn(c)
    await writeFile(join(c, 'src/armas/base.txt'), 'casi resuelto\n')
    await m.termina(c)
    await m.mensaje(c, 2)
    await m.paralelo.antesDeTurno(c)
    expect(await readFile(join(c, 'src/armas/base.txt'), 'utf8')).toBe('casi resuelto\n')
    expect(git(c, 'rev-parse', '--verify', 'MERGE_HEAD')).toBeTruthy()
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('merge sin terminar')
  })

  it('una copia a medio borrar no traba el frente: se termina de borrar y el siguiente arranca', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/a.txt', 'a\n')
    await m.usar(c, 'encargo_cerrar', alCerrar('listo'))
    // Iridium se cortó mientras la borraba: quedó la carpeta sin su git.
    const borrar = m.paralelo.cerrarDeEncargo.bind(m.paralelo)
    m.paralelo.cerrarDeEncargo = async () => {
      await rm(join(c, '.git'), { force: true })
      throw new Error('se cortó')
    }
    await m.termina(c)
    await vi.waitFor(() => expect(existsSync(join(c, '.git'))).toBe(false), 20_000)
    m.paralelo.cerrarDeEncargo = borrar
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c2 = await m.copiaDe('E-2')
    expect(existsSync(join(c2, '.git'))).toBe(true)
    expect(await readFile(join(c2, 'src/armas/a.txt'), 'utf8')).toBe('a\n')
  })

  it('cancelar uno que todavía no llegó a empezar no deja su copia tirada', async () => {
    // Nunca pudo empezar.
    m.sale = false
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await vi.waitFor(() => expect(m.registro.join()).toContain('no pudo empezar'), { timeout: 15_000 })
    const [copia] = await m.paralelo.de(m.alfa)
    expect(copia).toBeTruthy()
    await cancelar('E-1', false)
    m.ahora += 60_000
    await m.encargos.mirar()
    await seCierra(copia?.carpeta as string)
    // Justo mientras se le mandaba el primer mensaje.
    m.sale = true
    let c = ''
    m.alMandar = async () => {
      c = (await m.paralelo.de(m.alfa))[0]?.carpeta ?? ''
      await cancelar('E-2', false)
    }
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await vi.waitFor(() => expect(c).not.toBe(''), { timeout: 20_000 })
    await seCierra(c)
    expect(m.ocupadas.size).toBe(0)
    // El frente queda libre.
    m.alMandar = async () => {}
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.copiaDe('E-3')
  })

  it('uno que pide y se le niega siempre no da vueltas sin fin', async () => {
    const hoja = 'docs/modulos/armas/colt.md'
    const entrega = [{ de: 'pesados/colt.glb', a: 'pesados/colt.glb' }]
    await m.usar(m.alfa, 'encargo', pedido('armas', { entrega, hoja }))
    const c = await m.copiaDe('E-1')
    // Nunca hace lo que se le pide: ni el archivo ni la hoja.
    for (let i = 0; i < 25; i++) {
      const e = await m.encargoDe('E-1')
      if (e.estado === 'frenado' && e.frenos >= 2) break
      const n = m.mensajes(c).length
      if (m.ocupadas.has(c)) {
        expect((await m.usar(c, 'turno', { accion: 'pedir' })).ok).toBe(false)
        await m.termina(c)
      }
      await vi.waitUntil(() => m.mensajes(c).length > n, { timeout: 1500, interval: 25 }).catch(() => {})
    }
    expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'frenado', frenos: 2 })
    expect(m.mensajes(c).length).toBeLessThan(8)
    expect(m.avisos).toHaveLength(1)
  })

  it('si al abrir Windows no dice qué corre, los encargos siguen andando', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas', { motor: true }))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'correr', { orden: 'motor.exe uno' })
    m.encargos.cerrando()
    m.ocupadas.clear()
    m.fallanProcesos = true
    await m.abrir()
    expect(m.registro.join()).toContain('no se pudo ver qué programas siguen')
    // El programa no se dio por terminado, y al volver a saberlo sigue.
    expect((await m.leer()).programas[0]?.termino).toBeUndefined()
    m.fallanProcesos = false
    for (const pid of m.programas.keys())
      m.programas.set(pid, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
    expect(await m.mensaje(c, 2)).toContain('Terminó «motor.exe uno»')
  })

  it('el chat del proyecto nunca recibe la carpeta y un «ahora no se puede» a la vez', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'turno', { accion: 'pedir' })
    // El frente la suelta justo mientras se arma la respuesta de que no se puede.
    let veces = 0
    m.alPedirProcesos = async () => {
      // La primera es la vuelta que mira si se le puede dar; la segunda, la que arma la respuesta.
      if (!(await m.leer()).pedidosChat.length || ++veces !== 2) return
      await m.usar(c, 'turno', { accion: 'soltar' })
      await vi.waitFor(async () => expect((await m.leer()).turnos[0]?.encargo).toBe('chat'), 10_000)
    }
    const r = await m.usar(m.alfa, 'turno', { accion: 'pedir' })
    await new Promise((x) => setTimeout(x, 1500))
    await m.encargos.mirar()
    const laTiene = (await m.leer()).turnos.some((t) => t.encargo === 'chat')
    expect(laTiene).toBe(r.ok)
    expect((await m.leer()).pedidosChat).toEqual([])
  })

  it.runIf(process.platform === 'win32')(
    'con el archivo tomado un rato por otro programa, el cambio no se pierde',
    async () => {
      await m.usar(m.alfa, 'encargo', pedido('armas'))
      const c = await m.copiaDe('E-1')
      const orden = `$f = [IO.File]::Open('${join(m.datos, 'encargos.json')}', 'Open', 'Read', 'None'); 'listo'; Start-Sleep -Milliseconds 2500; $f.Close()`
      const otro = spawn('powershell.exe', ['-NoProfile', '-Command', orden], { windowsHide: true })
      await new Promise((r) => otro.stdout.once('data', r))
      const r = await m.usar(c, 'encargo_cerrar', alCerrar('listo'))
      expect(r.ok).toBe(true)
      await vi.waitFor(async () => expect((await m.encargoDe('E-1')).estado).toBe('hecho'), 10_000)
    },
  )

  it('mirar una conversación vieja de la copia no cambia la que se retoma', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    // Con la PC cargada, anotar la conversación puede tardar más que el segundo que se espera sin decirlo.
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).chat).toBeTruthy(), 10_000)
    const suyo = (await m.encargoDe('E-1')).chat
    await m.termina(c, { ...BIEN, resultado: 'detenida' })
    m.encargos.tieneChat(c, 'chat-viejo')
    await new Promise((r) => setTimeout(r, 100))
    expect((await m.encargoDe('E-1')).chat).toBe(suyo)
    // Escribir en ella, sí.
    m.ocupadas.add(c)
    m.encargos.tieneChat(c, 'chat-viejo')
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).chat).toBe('chat-viejo'))
  })

  it('un choque de git se lo dice al frente, deja el proyecto intacto y se resuelve en la copia', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/base.txt', 'del frente\n')
    await guardar(m.alfa, 'src/armas/base.txt', 'del proyecto\n')
    const r = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(r.texto).toContain('git merge dev')
    expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('del proyecto\n')
    expect(git(m.alfa, 'status', '--porcelain')).toBe('')
    expect((await m.leer()).turnos).toEqual([])
    try {
      git(c, 'merge', 'dev')
    } catch {
      await writeFile(join(c, 'src/armas/base.txt'), 'de los dos\n')
      git(c, 'commit', '-am', 'junto')
    }
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    expect(await readFile(join(m.alfa, 'src/armas/base.txt'), 'utf8')).toBe('de los dos\n')
  })

  const items = (...ts: string[]) => `# Trabajo\n${ts.map((t) => `\n## ${t}\nEstado: pendiente\n`).join('')}`
  /** El frente y el proyecto usaron el mismo código, T-2, cada uno por su lado. */
  const conRepetidos = async () => {
    await guardar(m.alfa, 'docs/trabajo.md', items('T-1 — Una'))
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'docs/trabajo.md', items('T-1 — Una', 'T-2 — Del frente'))
    await guardar(m.alfa, 'docs/trabajo.md', items('T-1 — Una', 'T-2 — Del proyecto'))
    return c
  }

  it('con códigos que quedarían repetidos no se da la carpeta: los nombra y dice cómo seguir (T-385)', async () => {
    const c = await conRepetidos()
    const antes = git(m.alfa, 'rev-parse', 'HEAD')
    const r = await m.usar(c, 'turno', { accion: 'pedir' })
    expect(r.ok).toBe(false)
    expect(r.texto).toContain('códigos repetidos en `docs/trabajo.md`: T-2.')
    expect(r.texto).toContain('iridium-numero')
    expect(git(m.alfa, 'rev-parse', 'HEAD')).toBe(antes)
    expect((await m.leer()).turnos).toEqual([])
  })

  it('con códigos repetidos y código de los dos lados, ni la carpeta ni el cierre; corregidos, entra (T-385)', async () => {
    const c = await conRepetidos()
    // Con código de los dos lados se prueba junto antes de entrar: ese aviso también los nombra.
    await guardar(c, 'src/armas/a.txt', 'del frente\n')
    await writeFile(join(m.alfa, 'src-otro.txt'), 'del proyecto\n')
    git(m.alfa, 'add', '-A')
    git(m.alfa, 'commit', '-qm', 'otro')
    const ahora = git(m.alfa, 'rev-parse', 'HEAD')
    for (const r of [
      await m.usar(c, 'turno', { accion: 'pedir' }),
      await m.usar(c, 'encargo_cerrar', alCerrar('listo')),
    ])
      expect(r).toMatchObject({ ok: false, texto: expect.stringContaining('`docs/trabajo.md`: T-2.') })
    expect(git(m.alfa, 'rev-parse', 'HEAD')).toBe(ahora)

    await guardar(c, 'docs/trabajo.md', items('T-1 — Una', 'T-3 — Del frente'))
    await m.usar(c, 'turno', { accion: 'pedir' })
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    expect((await readFile(join(m.alfa, 'docs/trabajo.md'), 'utf8')).match(/T-\d/g)?.sort()).toEqual([
      'T-1',
      'T-2',
      'T-3',
    ])
  })

  it('con el motor del usuario abierto en el proyecto, no entra nadie', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    m.procesos = [
      {
        pid: 7,
        padre: 1,
        nacio: 5,
        nombre: 'UnrealEditor.exe',
        comando: `UnrealEditor.exe "${join(m.alfa, 'Alfa.uproject')}"`,
      } as Proceso,
    ]
    expect((await m.usar(c, 'turno', { accion: 'pedir' })).texto).toContain('cierres Unreal')
    m.procesos = []
    await m.termina(c)
    await m.encargos.mirar()
    expect(await m.mensaje(c, 2)).toContain('Ya tienes la carpeta')
  })

  it('si la IA no puede empezar, espera y no se pierde', async () => {
    m.sale = false
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await vi.waitFor(() => expect(m.registro.join()).toContain('no pudo empezar'), { timeout: 15_000 })
    expect((await m.encargoDe('E-1')).estado).toBe('cola')
    m.sale = true
    m.ahora += 60_000
    await m.encargos.mirar()
    await m.copiaDe('E-1')
  })

  it('Frenar todo detiene a los frentes y no arranca nada, ni al reabrir; al reanudar sigue en su chat (PA-I22)', async () => {
    m.aLaVez = 1
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c1 = await m.copiaDe('E-1')
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    await vi.waitFor(async () =>
      expect((await m.encargos.verAhora(m.alfa))?.trabajando.map((e) => e.id)).toEqual(['E-1']),
    )
    expect((await m.encargos.verAhora(m.alfa))?.cola[0]?.detalle).toContain('espera lugar')
    await m.encargos.frenarTodo(m.alfa)
    await m.encargos.mirar()
    expect(m.ocupadas.size).toBe(0)
    expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'cola', cortado: true })
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('El usuario frenó la cola')
    // Reabrir Iridium no la reanuda.
    m.encargos.cerrando()
    await m.abrir()
    m.ahora += 60 * 60_000
    await m.encargos.mirar()
    expect(m.mandados).toHaveLength(1)
    expect((await m.encargos.resumen())[0]).toMatchObject({ frenada: true, esperan: 2, trabajando: 0 })
    await m.encargos.reanudar(m.alfa)
    expect(await m.mensaje(c1, 2)).toContain('se cortó sin terminar')
    expect(m.mandados.map((x) => x.nueva)).toEqual([true, false])
  })

  it('frenar mientras se le escribe a un frente también lo detiene, y Detener igual', async () => {
    let soltar = () => {}
    const frenar = async (que: () => Promise<void>, arranca: () => Promise<unknown>) => {
      m.alMandar = () => new Promise((r) => (soltar = r))
      const antes = soltar
      void arranca()
      await vi.waitFor(() => expect(soltar).not.toBe(antes), { timeout: 20_000 })
      m.alMandar = async () => {}
      await que()
      soltar()
      await vi.waitFor(() => expect(m.ocupadas.size).toBe(0), { timeout: 20_000 })
    }
    await frenar(
      () => m.encargos.frenarTodo(m.alfa),
      () => m.usar(m.alfa, 'encargo', pedido('armas')),
    )
    // A medias: ya se le había escrito y se lo detuvo.
    await vi.waitFor(
      async () => expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'cola', cortado: true }),
      {
        timeout: 20_000,
      },
    )
    await frenar(
      () => m.encargos.detenerUno(m.alfa, 'E-1'),
      () => m.encargos.reanudar(m.alfa),
    )
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).frenadoPor).toBe('usuario'), {
      timeout: 20_000,
    })
  })

  it('cerrar revisa la entrega: el informe, las preguntas, y suma lo que cambió de más (PA-I28)', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/colt.txt', 'colt\n')
    await guardar(c, 'src/ui/boton.txt', 'de más\n')
    const cierra = (mas: Record<string, unknown>) =>
      m.usar(c, 'encargo_cerrar', alCerrar('Quedó', { sinInforme: '', ...mas }))
    expect((await m.usar(c, 'encargo_cerrar', { resumen: 'listo' })).texto).toContain('`noAnduvo`')
    expect((await cierra({ informe: 'docs/evidencia/E-1.md' })).texto).toContain('no está en tu copia')
    await guardar(c, 'docs/evidencia/E-1.md', '# Comprobado\n\n- [ ] Suena — falla: mudo\n')
    expect((await cierra({ informe: 'docs/evidencia/E-1.md' })).texto).toContain('Quién')
    await guardar(
      c,
      'docs/evidencia/E-1.md',
      '# Comprobado\n**Quién:** otra IA\n**Gasto:** 5 mil tokens en 1 min\n\n- [ ] Suena — falla: mudo\n',
    )
    const conPregunta = { informe: 'docs/evidencia/E-1.md', falta: 'Q-9' }
    expect((await cierra(conPregunta)).texto).toContain('Q-9 no está en ningún')
    expect((await cierra({ ...conPregunta, falta: '', paraElChat: 'Q-9' })).texto).toContain(
      'Q-9 no está en ningún',
    )
    await guardar(c, 'docs/modulos/armas/estado.md', '# Armas\n\n- **Q-9 — ¿Suena?**\n')
    expect(await cierra(conPregunta)).toMatchObject({ ok: true })
    await m.termina(c)
    await vi.waitFor(async () => expect((await m.leer()).encargos[0]?.juntado).toBeDefined(), 20_000)
    expect((await m.leer()).encargos[0]?.fuera).toEqual(['src/ui/boton.txt'])
    const n = (await m.encargos.novedades(m.alfa))?.texto
    expect(n).toContain('FALLA: Suena (falla: mudo)')
    expect(n).toContain('`src/ui/boton.txt`')
  })

  it('Detener uno con su IA quieta y su programa corriendo lo frena sin cerrar el programa, y Que siga lo retoma', async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await m.usar(c, 'correr', { orden: 'jugar.bat' })
    await m.termina(c)
    const v = await m.encargos.verAhora(m.alfa)
    expect(v?.trabajando[0]).toMatchObject({ id: 'E-1', programa: 'jugar.bat' })
    await m.encargos.detenerUno(m.alfa, 'E-1')
    await m.encargos.mirar()
    expect(await m.encargoDe('E-1')).toMatchObject({ estado: 'frenado', frenadoPor: 'usuario' })
    expect((await m.leer()).programas[0]?.termino).toBeUndefined()
    expect((await m.encargos.verAhora(m.alfa))?.necesita[0]?.titulo).toContain('está detenido')
    // Otro proyecto no puede mover el de este.
    await m.encargos.queSiga(join(raiz, 'Beta'), 'E-1')
    expect((await m.encargoDe('E-1')).estado).toBe('frenado')
    await m.encargos.queSiga(m.alfa, 'E-1')
    expect(await m.mensaje(c, 2)).toContain('se cortó sin terminar')
  })

  it('detener la cola deja terminar lo que corre, avisa cuando queda quieta y al soltarla sigue el orden (T-441)', async () => {
    const despiertos: string[] = []
    m.encargos.cerrando()
    await m.abrir({
      despertar: async (_, texto) => {
        despiertos.push(texto)
        return true
      },
    })
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [armas, mapa] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await m.usar(armas, 'correr', { orden: 'node a.cjs', con: 'pruebas' })
    await m.termina(armas)
    await m.usar(mapa, 'correr', { orden: 'node b.cjs', con: 'pruebas' })
    await m.termina(mapa)
    const detiene = await m.usar(m.alfa, 'cola', { accion: 'detener', por: 'entra algo nuevo' })
    expect(detiene.texto).toContain('Termina lo que corre: «node a.cjs», de E-1')
    expect((await m.usar(m.alfa, 'encargo', pedido('sonido'))).texto).toContain('suelte la cola')
    expect(despiertos).toEqual([])

    const [pid] = [...m.programas.keys()]
    m.programas.set(pid as number, { abierto: false, ordenTermino: true, codigo: 0, hijos: [], quedan: [] })
    await m.encargos.mirar()
    await vi.waitFor(() => expect(despiertos).toHaveLength(1))
    expect(despiertos[0]).toContain('quedó quieta')
    expect((await m.leer()).programas.map((p) => p.orden)).toEqual(['node a.cjs'])
    expect((await m.leer()).turnos).toEqual([])
    expect(m.mandados).toHaveLength(2)
    expect((await m.encargos.novedades(m.alfa))?.texto).toContain('ya no corre nada')

    // Reabrir no la suelta: sigue detenida hasta que se lo digan.
    m.encargos.cerrando()
    await m.abrir()
    await m.encargos.mirar()
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('entra algo nuevo. Ya no corre nada')
    expect(m.mandados).toHaveLength(2)
    expect((await m.usar(m.alfa, 'cola', { accion: 'seguir' })).texto).toContain('en el mismo orden')
    await m.mensaje(armas, 2)
    await m.copiaDe('E-3')
    await vi.waitFor(async () =>
      expect((await m.leer()).programas.map((p) => p.orden)).toEqual(['node a.cjs', 'node b.cjs']),
    )
  })

  it('a la fuerza, a mano y con condiciones: cada uno arranca cuando corresponde, y dice por qué no (T-441)', async () => {
    m.aLaVez = 1
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const armas = await m.copiaDe('E-1')
    const aMano = await m.usar(m.alfa, 'encargo', pedido('mapa', { como: 'mano' }))
    expect(aMano.texto).toContain('lo dejó aparte')
    const mal = await m.usar(m.alfa, 'encargo', pedido('sonido', { condiciones: { desde: 'mañana' } }))
    expect(mal).toMatchObject({ ok: false })
    await m.usar(m.alfa, 'encargo', pedido('sonido', { condiciones: { uso: 50 } }))
    const ya = await m.usar(m.alfa, 'encargo', { accion: 'empezar', id: 'E-2', como: 'ya' })
    expect(ya.texto).toContain('todavía no puede arrancar, ni a la fuerza. Espera lugar')
    expect((await m.usar(m.alfa, 'encargo', { accion: 'empezar', id: 'E-1', como: 'ya' })).ok).toBe(false)
    await m.usar(armas, 'encargo_cerrar', alCerrar('Listo'))
    await m.termina(armas)
    await m.copiaDe('E-2')
    m.aLaVez = 4
    await m.encargos.mirar()
    const ver = (await m.usar(m.alfa, 'frentes_ver')).texto
    expect(ver).toContain('al menos 50 % de uso (no se sabe cuánto queda)')
    await m.usar(m.alfa, 'encargo', { accion: 'cambiar', id: 'E-3', condiciones: {} })
    await m.copiaDe('E-3')
  })

  it('pedir la versión nueva: sin una no detiene nada; si no entra, sigue y lo dice; si entró, también (T-441)', async () => {
    let motivo: string | null = 'no hay una versión nueva lista'
    let pausa = false
    const version = {
      pedir: () => {
        if (motivo === null) pausa = true
        return motivo
      },
      soltar: () => {
        const estaba = pausa
        pausa = false
        return estaba
      },
      frena: () => (pausa ? { desde: m.ahora, pedida: true, faltan: ['que termine la IA de Beta'] } : null),
      commit: () => 'aaa1111',
    }
    m.encargos.cerrando()
    await m.abrir({ version, porEntrar: () => pausa })
    await m.usar(m.alfa, 'cola', { accion: 'detener', por: 'para actualizar' })
    const sin = await m.usar(m.alfa, 'cola', { accion: 'version' })
    expect(sin).toMatchObject({ ok: false })
    expect(sin.texto).toContain('No se detuvo nada: no hay una versión nueva lista')
    expect((await m.leer()).versionPedida).toBeUndefined()

    motivo = null
    const pide = await m.usar(m.alfa, 'cola', { accion: 'version' })
    expect(pide.texto).toContain('Ahora espera que termine la IA de Beta')
    expect((await m.leer()).detenidas).toBeUndefined()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    expect((await m.encargoDe('E-1')).estado).toBe('cola')
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain('Pediste poner la versión nueva')

    pausa = false
    await m.encargos.versionNoEntro('no alcanzó el lugar en el disco.')
    expect(m.avisos).toContain('La versión nueva de Iridium no entró')
    expect(m.encargos.avisosPapelera()).toMatchObject([{ freno: 'version' }])
    expect((await m.encargos.novedades(m.alfa))?.texto).toContain(
      'no alcanzó el lugar en el disco. La cola ya sigue',
    )
    await m.copiaDe('E-1')

    await m.usar(m.alfa, 'cola', { accion: 'version' })
    pausa = false
    m.encargos.cerrando()
    await m.abrir({ version, porEntrar: () => pausa })
    expect(await m.encargos.versionPedida()).toMatchObject({ commit: 'aaa1111' })
    await m.encargos.versionEntro()
    const n = await m.encargos.novedades(m.alfa)
    expect(n?.texto).toContain('se reinició con la versión nueva')
    await n?.dicho()
    expect((await m.leer()).porContar).toBeUndefined()
  })

  it('un paso de la lista entra a la cola; otro del mismo frente o uno que no está, no (T-441)', async () => {
    const paso = (que: string, carpeta: string) => ({
      tipo: 'paso' as const,
      que,
      frente: carpeta,
      carpeta,
      tamano: 'chico' as const,
      de: `docs/modulos/${carpeta}/estado.md:3`,
      codigos: [],
      toca: [`src/${carpeta}`],
      motivo: null,
    })
    m.encargos.cerrando()
    await m.abrir({
      paraRepartir: async () => ({ freno: null, cosas: [paso('La torre', 'mapa'), paso('El río', 'mapa')] }),
    })
    const r = await m.usar(m.alfa, 'cola', { accion: 'llenar', pasos: ['La torre', 'El río', 'Otra'] })
    expect(r.texto).toContain('E-1 «La torre», del frente mapa')
    expect(r.texto).toContain('«El río» no: ya tiene un encargo abierto: E-1')
    expect(r.texto).toContain('«Otra» no: no está en la lista')
    expect((await m.leer()).encargos).toHaveLength(1)
    await m.copiaDe('E-1')
  })

  it('para prender o apagar, todo tiene que estar quieto', async () => {
    expect(await m.encargos.faltaParaPrender(m.alfa, true)).toBeNull()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.copiaDe('E-1')
    expect(await m.encargos.faltaParaPrender(m.alfa, false)).toContain('un encargo sin terminar')
    const sinGit = join(raiz, 'Beta')
    await mkdir(sinGit)
    expect(await m.encargos.faltaParaPrender(sinGit, true)).toContain('git')
    // Sin git no tiene sentido esperar; con algo en marcha, sí.
    expect(await m.encargos.trabaParaPrender(sinGit, true)).toMatchObject({ esperar: false })
    expect(await m.encargos.trabaParaPrender(m.alfa, false)).toMatchObject({ esperar: true })
  })

  // ── Que nada se estanque sin aviso (T-463, E-207) ──────────────────────────────────────────────────────────────

  /** El chat recibe lo que Iridium le escribe, como de verdad: lo que pasó va delante. */
  const conChat = async (mas: Partial<DependenciasEncargos> = {}) => {
    const escritos: string[] = []
    m.encargos.cerrando()
    await m.abrir({
      despertar: async (p, texto) => {
        const n = await m.encargos.novedades(p)
        escritos.push(`${n?.texto}\n${texto}`)
        await n?.dicho()
        return true
      },
      ...mas,
    })
    return escritos
  }
  const fallar = async (c: string, orden: string) => {
    m.terminaEnseguida = 1
    const r = await m.usar(c, 'correr', { orden, con: 'pruebas' })
    expect(r.texto).toContain('código 1')
    m.terminaEnseguida = null
  }

  it('dos corridas con error despiertan al Director; la tercera espera, y corre cuando dice que siga o pasa el plazo', async () => {
    m.ahora = 0
    const escritos = await conChat()
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await fallar(c, 'a.bat')
    await m.encargos.mirar()
    expect(escritos).toEqual([])
    await fallar(c, 'b.bat')
    await m.encargos.mirar()
    await vi.waitFor(() => expect(escritos).toHaveLength(1), 10_000)
    expect(escritos[0]).toMatch(/E-1 «Lo de armas»[^\n]*«a\.bat» \(código 1[^\n]*«b\.bat» \(código 1/)

    const r = await m.usar(c, 'correr', { orden: 'c.bat', con: 'pruebas' })
    expect(r.texto).toContain('Todavía no: espera a que la IA del proyecto decida')
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toMatch(
      /E-1[^\n]*Espera a que la IA del proyecto decida[^\n]*«seguir»/,
    )
    await m.termina(c)
    await pasan(6)
    expect(await corrieron()).toEqual(['a.bat', 'b.bat'])
    const si = await m.usar(m.alfa, 'encargo', { accion: 'seguir', id: 'e-1' })
    expect(si, si.texto).toMatchObject({ ok: true })
    await corre('c.bat')
    expect((await m.usar(m.alfa, 'encargo', { accion: 'seguir', id: 'E-1' })).ok).toBe(false)

    // Falla otras dos y nadie contesta: sigue sola a los diez minutos.
    m.programas.set(102, { abierto: false, ordenTermino: true, codigo: 1, hijos: [], quedan: [] })
    await m.encargos.mirar()
    await fallar(c, 'd.bat')
    await m.usar(c, 'correr', { orden: 'e.bat', con: 'pruebas' })
    await m.termina(c)
    await pasan(8)
    expect((await corrieron()).at(-1)).toBe('d.bat')
    await pasan(4)
    await corre('e.bat')
    expect(escritos).toHaveLength(2)
  })

  it('el chat pide una corrida con las pruebas ocupadas: queda en la fila, otro recibe la carpeta y le llega cómo salió', async () => {
    const escritos = await conChat()
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    await m.usar(m.alfa, 'encargo', pedido('mapa'))
    const [c1, c2] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
    await m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas' })
    m.ocupadas.add(m.alfa)
    const r = await m.usar(m.alfa, 'correr', { orden: 'todo.bat', con: 'pruebas' })
    expect(r.texto).toMatch(/Todavía no: espera las pruebas: las tiene «Lo de armas»/)
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toContain(
      'La corrida que pediste, «todo.bat», está en la fila',
    )
    expect((await m.usar(m.alfa, 'correr')).texto).toContain(
      '«todo.bat» todavía no corre: espera las pruebas',
    )
    m.ocupadas.delete(m.alfa)
    // Otro frente recibe la carpeta y junta mientras espera.
    await guardar(c2, 'src/mapa/ruta.txt', 'ruta\n')
    expect((await m.usar(c2, 'turno', { accion: 'pedir' })).texto).toContain('Tienes la carpeta')
    const pedidoEn = git(m.alfa, 'rev-parse', 'HEAD')
    await writeFile(join(m.alfa, 'src/mapa/base.txt'), 'a medio cambiar\n')

    await terminaPrograma(100)
    await corre('todo.bat')
    const p = (await m.leer()).programas.at(-1) as Programa
    // El clon usa los fines de línea de la PC, no los que configuró la muestra.
    const enLaFoto = async (x: Programa) =>
      (await readFile(join(x.carpeta, 'src/mapa/base.txt'), 'utf8')).replace('\r\n', '\n')
    expect([p.encargo, p.foto]).toEqual(['corrida', pedidoEn])
    // Corre sobre lo guardado, no en la carpeta, y nada de lo que pase en ella le llega.
    expect(mismaRuta(p.carpeta, m.alfa)).toBe(false)
    expect(await enLaFoto(p)).toBe('base\n')
    git(m.alfa, 'commit', '-am', 'mapa')
    expect((await m.usar(c2, 'turno', { accion: 'soltar' })).ok).toBe(true)
    expect(m.encargos.tomada(m.alfa)).toBe(false)
    expect(m.encargos.conPrograma()).toEqual([m.alfa])
    expect(await enLaFoto(p)).toBe('base\n')

    await terminaPrograma(101)
    await vi.waitFor(() => expect(escritos).toHaveLength(1), 10_000)
    expect(escritos[0]).toContain('La corrida que pediste, «todo.bat», terminó bien (código 0)')
    expect((await m.usar(m.alfa, 'correr')).texto).toMatch(
      /«todo\.bat» terminó con código 0[\s\S]*lo que escribió/,
    )
    expect((await m.leer()).turnos).toEqual([])
    // La siguiente usa lo nuevo, en la misma carpeta.
    m.terminaEnseguida = 0
    await m.usar(m.alfa, 'correr', { orden: 'otra.bat', con: 'pruebas' })
    const otra = (await m.leer()).programas.at(-1) as Programa
    expect(otra.carpeta).toBe(p.carpeta)
    expect(await enLaFoto(otra)).toBe('a medio cambiar\n')
    await m.encargos.mirar()
    // Lo vio en la respuesta: no se lo despierta por eso.
    expect(escritos).toHaveLength(1)
  })

  it('la corrida del chat se retira de la fila, sigue al reabrir Iridium y dice por qué si no se pudo lanzar', async () => {
    m.ahora = 0
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c1 = await m.copiaDe('E-1')
    await m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas' })
    await m.termina(c1)
    expect((await m.usar(m.alfa, 'turno', { accion: 'cancelar' })).ok).toBe(false)
    await m.usar(m.alfa, 'correr', { orden: 'no va.bat', con: 'pruebas' })
    expect((await m.usar(m.alfa, 'turno', { accion: 'cancelar' })).texto).toContain(
      '«no va.bat» salió de la fila',
    )
    expect((await m.leer()).pedidosChat).toEqual([])
    await m.usar(m.alfa, 'correr', { orden: 'todo.bat', con: 'pruebas' })
    const escritos = await conChat()
    await terminaPrograma(100)
    await corre('todo.bat')
    expect((await m.usar(m.alfa, 'correr', { cerrar: true })).texto).toContain('Cerrado: todo.bat')
    expect((await m.leer()).turnos).toEqual([])

    // El proyecto deja de tener nada guardado: la foto no sale, y se entera.
    await m.usar(c1, 'correr', { orden: 'dos.bat', con: 'pruebas' })
    await m.usar(m.alfa, 'correr', { orden: 'sin foto.bat', con: 'pruebas' })
    await rm(join(m.datos, 'fotos'), { recursive: true, force: true })
    await writeFile(join(m.datos, 'fotos'), 'no es una carpeta')
    await terminaPrograma(102)
    await vi.waitFor(() => expect(escritos.at(-1)).toContain('no se pudo lanzar «sin foto.bat»'), 10_000)
    const d = await m.leer()
    expect([d.pedidosChat, d.turnos.filter((t) => t.que === 'pruebas')]).toEqual([[], []])
  })

  it('el chat sin la carpeta no abre el motor; con ella y las pruebas ocupadas, se le dice cómo no retenerla', async () => {
    m.ahora = 0
    expect((await m.usar(m.alfa, 'correr', { orden: 'motor.exe' })).texto).toContain(
      'Unas pruebas las pides sin ella',
    )
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c1 = await m.copiaDe('E-1')
    await m.usar(c1, 'correr', { orden: 'uno.bat', con: 'pruebas' })
    expect((await m.usar(m.alfa, 'turno', { accion: 'pedir' })).ok).toBe(true)
    const r = await m.usar(m.alfa, 'correr', { orden: 'todo.bat', con: 'pruebas' })
    expect(r).toMatchObject({ ok: false })
    expect(r.texto).toContain('suelta la carpeta con `turno` y pídela de nuevo')
  })

  // ── Las pruebas completas (E-195) ──
  const conRegla = (mas: Record<string, unknown> = {}) =>
    guardar(
      m.alfa,
      '.proyecto.json',
      JSON.stringify({
        version: 1,
        estado: 'en-uso',
        pruebas: {
          completa: 'todo.bat',
          cada: 5,
          repetir: 'algunas.bat {pruebas}',
          antes: ['src/base.txt'],
          ...mas,
        },
      }),
    )
  const ids = ['armas', 'mapa', 'sonido']
  /** Un encargo de punta a punta: cambia ese archivo, cierra y se junta. */
  const juntaUno = async (n: number, archivo = `src/${ids[n % 3]}/${n}.txt`) => {
    const frente = ids[n % 3] as string
    const r = await m.usar(m.alfa, 'encargo', pedido(frente, { cambia: [archivo] }))
    const id = /E-\d+/.exec(r.texto)?.[0] as string
    const c = await m.copiaDe(id)
    await guardar(c, archivo, `${n}\n`)
    const fin = await m.usar(c, 'encargo_cerrar', alCerrar(`el ${n}`))
    expect(fin.ok, fin.texto).toBe(true)
    await m.termina(c)
    await vi.waitFor(
      async () => {
        await m.encargos.mirar()
        expect((await m.encargoDe(id)).enCompleta, m.registro.join(' | ')).toBe(true)
      },
      { timeout: 20_000, interval: 100 },
    )
    return id
  }
  const juntaUnoSinRegla = async () => {
    await m.usar(m.alfa, 'encargo', pedido('armas'))
    const c = await m.copiaDe('E-1')
    await guardar(c, 'src/armas/1.txt', '1\n')
    await m.usar(c, 'encargo_cerrar', alCerrar('listo'))
    await m.termina(c)
    await vi.waitFor(async () => expect((await m.encargoDe('E-1')).juntado).toBeDefined(), 20_000)
    for (let i = 0; i < 3; i++) await m.encargos.mirar()
  }
  const deCompletas = async () => (await m.leer()).programas.filter((p) => p.encargo === 'completa')
  const correCompleta = (cuantas: number) =>
    vi.waitFor(
      async () => {
        await m.encargos.mirar()
        const ps = await deCompletas()
        expect(ps.length, m.registro.join(' | ')).toBe(cuantas)
        return ps.at(-1) as Programa
      },
      { timeout: 20_000, interval: 100 },
    )
  const terminaCompleta = async (p: Programa, codigo: number, escribio = '') => {
    m.escribio = escribio
    m.programas.set(p.pid, { abierto: false, ordenTermino: true, codigo, hijos: [], quedan: [] })
    await m.encargos.mirar()
    await m.encargos.mirar()
  }
  const reabre = async (mas: Partial<DependenciasEncargos> = {}) => {
    m.encargos.cerrando()
    await m.abrir(mas)
  }

  it('completas (E-195): al llegar a la cuenta corre una sola vez, sobre lo guardado, y la cuenta sigue tras un reinicio', async () => {
    m.ahora = 0
    await conRegla({ cada: 3 })
    await m.encargos.mirar()
    await juntaUno(1)
    await reabre()
    await juntaUno(2)
    for (let i = 0; i < 3; i++) await m.encargos.mirar()
    expect(await deCompletas()).toEqual([])
    expect((await m.encargos.verAhora(m.alfa))?.completa?.titulo).toBe('2 de 3 encargos juntados')
    await juntaUno(3)
    const p = await correCompleta(1)
    expect([p.orden, p.foto]).toEqual(['todo.bat', git(m.alfa, 'rev-parse', 'HEAD')])
    expect(mismaRuta(p.carpeta, m.alfa)).toBe(false)
    expect(existsSync(join(p.carpeta, 'src/sonido/2.txt'))).toBe(true)
    // Nadie espera por ella, y con Iridium cerrado a la mitad no se pide otra.
    expect(m.encargos.tomada(m.alfa)).toBe(false)
    expect(m.encargos.programasEnMarcha()).toEqual([])
    await reabre()
    for (let i = 0; i < 3; i++) await m.encargos.mirar()
    expect(await deCompletas()).toHaveLength(1)
    await terminaCompleta(p, 0)
    const d = await m.leer()
    expect(d.completas?.[0]).toMatchObject({ juntados: [], ultima: { como: 'bien', commit: p.foto } })
    expect([d.turnos, d.pedidosChat, d.encargos.length]).toEqual([[], [], 3])
    for (let i = 0; i < 3; i++) await m.encargos.mirar()
    expect(await deCompletas()).toHaveLength(1)
    expect((await m.usar(m.alfa, 'frentes_ver')).texto).toMatch(
      /0 de 3 encargos juntados\. La última salió bien/,
    )
  })

  it('completas (E-195): en rojo busca quién la rompió y le deja el arreglo a su frente', async () => {
    m.ahora = 0
    await conRegla({ cada: 2 })
    const escritos = await conChat()
    await m.encargos.mirar()
    const falla = ' FAIL  tests/b.test.ts > algo\n'
    for (let n = 1; n <= 2; n++) await juntaUno(n)
    const rotoPor = await m.encargoDe('E-2')
    await terminaCompleta(await correCompleta(1), 1, falla)
    // Lo que entra mientras se busca es de la próxima.
    let p = await correCompleta(2)
    expect(p.orden).toBe('algunas.bat tests/b.test.ts')
    await juntaUno(3)
    for (let i = 2; !(await m.leer()).completas?.[0]?.ultima; i++) {
      if (i > 2) p = await correCompleta(i)
      // Falla donde ya está lo del segundo: la foto es ese commit de verdad.
      const mal = existsSync(join(p.carpeta, 'src/sonido/2.txt'))
      await terminaCompleta(p, mal ? 1 : 0, mal ? falla : '')
      expect(i).toBeLessThan(8)
    }
    const d = await m.leer()
    const arreglo = d.encargos.at(-1) as Encargo
    expect(d.encargos).toHaveLength(4)
    expect(arreglo).toMatchObject({
      id: 'E-4',
      frente: rotoPor.frente,
      titulo: 'Arreglar la prueba b, que rompió E-2',
    })
    expect(d.completas?.[0]).toMatchObject({
      juntados: ['E-3'],
      ultima: { como: 'mal', fallas: [{ encargo: 'E-2', arreglo: 'E-4' }] },
    })
    await vi.waitFor(() => expect(escritos.join()).toContain('E-4 lo arregla'), 10_000)
    // Su IA recibe qué probar.
    const c = await m.copiaDe('E-4')
    expect(m.mensajes(c).at(-1)).toContain('Las completas (`todo.bat`) no: las corre Iridium')
  })

  it('completas (E-195): al juntarse algo que usa toda la app no espera a los demás', async () => {
    m.ahora = 0
    await conRegla()
    await m.encargos.mirar()
    await juntaUno(1, 'src/base.txt')
    const p = await correCompleta(1)
    expect(existsSync(join(p.carpeta, 'src/base.txt'))).toBe(true)
    expect((await m.leer()).completas?.[0]?.probando?.porque).toBe(
      'E-1 cambió `src/base.txt`, que usa toda la app',
    )
  })

  it('completas (E-195): una falla que no se repite no encarga nada, y sin la regla no corre ninguna', async () => {
    m.ahora = 0
    await juntaUnoSinRegla()
    expect((await m.leer()).completas).toBeUndefined()
    expect(m.mandados.every((x) => !x.texto.includes('Qué pruebas corres'))).toBe(true)
    await conRegla({ cada: 1 })
    await m.encargos.mirar()
    await juntaUno(2)
    await terminaCompleta(await correCompleta(1), 1, ' FAIL  tests/b.test.ts > algo\n')
    await terminaCompleta(await correCompleta(2), 0)
    const d = await m.leer()
    expect(d.completas?.[0]?.ultima?.como).toBe('falsa')
    expect([d.encargos.length, d.porContar ?? []]).toEqual([2, []])
  })

  it('apagado no hace nada: ni roles, ni herramientas, ni novedades, ni archivos', async () => {
    m.encargos.cerrando()
    m = new Mundo(join(raiz, 'datos apagados'), m.alfa)
    m.conEncargos = []
    await mkdir(m.datos)
    await m.abrir()
    expect(await m.encargos.rol(m.alfa)).toBeNull()
    expect(await m.encargos.novedades(m.alfa)).toBeNull()
    expect((await m.usar(m.alfa, 'encargo', pedido('armas'))).ok).toBe(false)
    await m.encargos.terminoDeResponder(m.alfa, BIEN)
    await m.encargos.mirar()
    expect(m.encargos.tomada(m.alfa)).toBe(false)
    expect(m.encargos.conPrograma()).toEqual([])
    expect(existsSync(join(m.datos, 'encargos.json'))).toBe(false)
    expect(m.mandados).toEqual([])
  })
})

enLaPrimera((it) => {
  describe('las herramientas en el conector', () => {
    const contexto = (
      rol: 'chat' | 'frente' | null,
      usar = vi.fn(async () => ({ ok: true, texto: 'hecho' })),
    ) => ({ version: '1', encargos: { rol: async () => rol, usar } }) as unknown as ContextoMcp
    const nombres = async (c: ContextoMcp) => {
      const r = await responderMensaje({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, c)
      return ((r?.result ?? { tools: [] }) as { tools: { name: string }[] }).tools.map((t) => t.name)
    }
    const llamar = (c: ContextoMcp, name: string) =>
      responderMensaje({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: {} } }, c)

    it('aparecen solo en un proyecto con encargos, las de cada uno', async () => {
      const siempre = HERRAMIENTAS.map((h) => h.name)
      expect(await nombres(contexto(null))).toEqual(siempre)
      expect(await nombres({ version: '1' } as ContextoMcp)).toEqual(siempre)
      expect((await nombres(contexto('chat'))).slice(siempre.length)).toEqual(
        HERRAMIENTAS_ENCARGOS.chat.map((h) => h.name),
      )
      expect((await nombres(contexto('frente'))).slice(siempre.length)).toEqual([
        'turno',
        'correr',
        'encargo_cerrar',
      ])
    })

    it('una que no le toca no existe para esa conversación', async () => {
      const usar = vi.fn(async () => ({ ok: true, texto: 'hecho' }))
      expect((await llamar(contexto('frente', usar), 'encargo'))?.error).toBeTruthy()
      expect((await llamar(contexto(null, usar), 'turno'))?.error).toBeTruthy()
      expect(usar).not.toHaveBeenCalled()
      expect((await llamar(contexto('frente', usar), 'turno'))?.result).toMatchObject({
        content: [{ type: 'text', text: 'hecho' }],
      })
    })
  })
})
