// Los plugins de un proyecto (frente Plugins, PG-I1; `modulos/plugins/diseno-tecnico.md` › Procesos centrales): encontrar
// las fichas, decidir con `plugins.json` y git si cada uno se prende solo o espera tu «Prender» (D-262), prender, apagar
// y correr un botón con lo que dice la ficha aprobada. Sin código de plugins todavía (PG-I2).
import { realpath, stat } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import type { GitDePlugin } from '../../compartido/plugins'
import {
  type AvisoPlugin,
  apagar,
  decidir,
  type EntradaPlugin,
  esDireccionWeb,
  huellaDe,
  ICONO_PLUGIN,
  ICONOS_PLUGIN,
  leerFicha,
  origenPlugin,
  type PluginVista,
  pideDe,
  prender,
} from '../../compartido/plugins'
import type { ArchivoDePlugins, FichaEnDisco } from '../infra/plugins'
import type { PlanScript } from './visor'

export interface DependenciasPlugins {
  archivo: ArchivoDePlugins
  leerFichas(proyecto: string): Promise<FichaEnDisco[]>
  gitDe(proyecto: string, carpeta: string): Promise<GitDePlugin>
  /** Cambió la lista de un proyecto: la barra y Ajustes se releen (`plugins-cambiaron`). */
  alCambiar(ruta: string): void
  /** Un plugin sumado en esta PC, llegado por git o que pide más (W-4). */
  alAviso(aviso: AvisoPlugin): void
  registrar?(texto: string): void
}

export type ResultadoPrender = { tipo: 'ok' } | { tipo: 'cambio' } | { tipo: 'no-esta' }

function vistaQueNoCarga(
  f: FichaEnDisco,
  estado: 'no-carga' | 'otra-version',
  motivo: string,
  nombre: string | null,
): PluginVista {
  return {
    carpeta: f.carpeta,
    nombre: nombre ?? f.carpeta,
    descripcion: null,
    icono: ICONO_PLUGIN,
    estado,
    motivo,
    origen: 'afuera',
    pide: null,
    huella: null,
    nuevo: [],
    conCodigo: f.conCodigo,
  }
}

export class Plugins {
  private vistas = new Map<string, PluginVista[]>()
  private colas = new Map<string, Promise<unknown>>()

  constructor(private readonly d: DependenciasPlugins) {}

  /** Una cosa a la vez por proyecto: dos lecturas seguidas no dan dos avisos. */
  private enCola<T>(ruta: string, f: () => Promise<T>): Promise<T> {
    const hecho = (this.colas.get(ruta) ?? Promise.resolve()).then(f)
    this.colas.set(
      ruta,
      hecho.catch(() => {}),
    )
    return hecho
  }

  /** La lista de un proyecto, leída de nuevo (al abrirlo y cuando la vigía ve un cambio en `.iridium/plugins/`). */
  lista(ruta: string): Promise<PluginVista[]> {
    return this.enCola(ruta, () => this.revisar(ruta))
  }

  /** La última lista leída, sin ir al disco (la barra la pide seguido). */
  ultima(ruta: string): PluginVista[] | null {
    return this.vistas.get(ruta) ?? null
  }

  private async revisar(ruta: string): Promise<PluginVista[]> {
    const fichas = await this.d.leerFichas(ruta)
    const antes = await this.d.archivo.de(ruta)
    const despues: Record<string, EntradaPlugin> = {}
    const vistas: PluginVista[] = []
    const avisos: AvisoPlugin[] = []
    for (const f of fichas) {
      const entrada = antes[f.carpeta]
      if (f.texto === null) {
        vistas.push(vistaQueNoCarga(f, 'no-carga', `falta \`plugin.json\``, null))
        if (entrada) despues[f.carpeta] = entrada
        continue
      }
      const l = leerFicha(f.texto)
      if (l.tipo !== 'ok') {
        vistas.push(
          l.tipo === 'otra-version'
            ? vistaQueNoCarga(
                f,
                'otra-version',
                `Pide la versión ${l.contrato} del contrato; esta Iridium tiene la 1`,
                l.nombre,
              )
            : vistaQueNoCarga(f, 'no-carga', l.motivo, l.nombre),
        )
        if (entrada) despues[f.carpeta] = entrada
        continue
      }
      const pide = pideDe(l.ficha)
      const huella = huellaDe(pide)
      // Git se pregunta solo si hace falta: un plugin nuevo o uno prendido que cambió lo que pide.
      const hace = !entrada || (entrada.aprobado !== null && entrada.huella !== huella)
      const origen = hace ? origenPlugin(await this.d.gitDe(ruta, f.carpeta)) : 'aca'
      const dec = decidir(entrada, pide, origen)
      despues[f.carpeta] = dec.entrada
      const icono = l.ficha.icono && ICONOS_PLUGIN.includes(l.ficha.icono) ? l.ficha.icono : ICONO_PLUGIN
      const vista: PluginVista = {
        carpeta: f.carpeta,
        nombre: l.ficha.nombre,
        descripcion: l.ficha.descripcion ?? null,
        icono,
        estado: dec.estado,
        motivo: null,
        origen,
        pide,
        huella,
        nuevo: dec.nuevo,
        conCodigo: f.conCodigo,
      }
      vistas.push(vista)
      if (dec.aviso) {
        avisos.push({
          ruta,
          carpeta: f.carpeta,
          nombre: vista.nombre,
          descripcion: vista.descripcion,
          tipo: dec.aviso,
          nuevo: dec.nuevo,
        })
        this.d.registrar?.(
          `Plugins: ${f.carpeta} de ${ruta} — ${dec.aviso === 'sumado' ? 'escrito en esta PC, prendido' : dec.aviso === 'nuevo' ? 'llegó por git, espera Prender' : `pide más: ${dec.nuevo.join('; ')}`}`,
        )
      }
    }
    // Lo de un plugin que ya no está se olvida: si vuelve, es nuevo.
    await this.d.archivo.cambiar(ruta, () => despues)
    const previa = this.vistas.get(ruta)
    this.vistas.set(ruta, vistas)
    if (previa === undefined ? vistas.length > 0 : JSON.stringify(previa) !== JSON.stringify(vistas))
      this.d.alCambiar(ruta)
    for (const a of avisos) this.d.alAviso(a)
    return vistas
  }

  /** Prender con la huella que se vio (diseño técnico › 5): si cambió en el medio, no prende. */
  prender(ruta: string, carpeta: string, huellaVista: string): Promise<ResultadoPrender> {
    return this.enCola(ruta, async () => {
      const f = (await this.d.leerFichas(ruta)).find((x) => x.carpeta === carpeta)
      const l = f?.texto ? leerFicha(f.texto) : null
      if (l?.tipo !== 'ok') return { tipo: 'no-esta' as const }
      const pide = pideDe(l.ficha)
      let r = { tipo: 'cambio' } as ResultadoPrender
      await this.d.archivo.cambiar(ruta, (antes) => {
        const nueva = prender(antes[carpeta], pide, huellaVista)
        if (!nueva) return antes
        r = { tipo: 'ok' }
        return { ...antes, [carpeta]: nueva }
      })
      this.d.registrar?.(
        `Plugins: ${carpeta} de ${ruta} — ${r.tipo === 'ok' ? 'prendido a mano' : 'no se prende: cambió lo que pide'}`,
      )
      await this.revisar(ruta)
      return r
    })
  }

  apagar(ruta: string, carpeta: string): Promise<void> {
    return this.enCola(ruta, async () => {
      await this.d.archivo.cambiar(ruta, (antes) => {
        const e = antes[carpeta]
        return e ? { ...antes, [carpeta]: apagar(e) } : antes
      })
      await this.revisar(ruta)
    })
  }

  /**
   * Qué corre un botón (diseño técnico › Un botón): el de la ficha aprobada, solo si el plugin está prendido y lo del
   * disco es lo que se aprobó. Un `comando`, en la consola; un `abrir`, dentro del proyecto o una dirección.
   */
  boton(ruta: string, carpeta: string, id: string): Promise<PlanScript> {
    return this.enCola(ruta, async () => {
      const vistas = await this.revisar(ruta)
      const p = vistas.find((v) => v.carpeta === carpeta)
      if (p?.estado !== 'prendido' || !p.pide)
        return { tipo: 'error', mensaje: 'Ese plugin no está prendido.' }
      const entrada = (await this.d.archivo.de(ruta))[carpeta]
      const b = entrada?.aprobado?.botones.find((x) => x.id === id)
      if (!b || entrada?.huella !== p.huella)
        return { tipo: 'error', mensaje: 'Ese botón ya no está en la ficha aprobada.' }
      const nombre = `${p.nombre} › ${b.texto}`
      if (b.tipo === 'comando') return { tipo: 'terminal', nombre, cwd: ruta, comando: b.valor }
      if (esDireccionWeb(b.valor)) return { tipo: 'web', nombre, direccion: b.valor.trim() }
      const destino = await dentroDelProyecto(ruta, b.valor)
      if (!destino) return { tipo: 'error', mensaje: `No se encuentra ${b.valor} en el proyecto.` }
      return { tipo: 'sistema', nombre, ruta: destino, modo: 'abrir' }
    })
  }
}

/** La ruta real de algo del proyecto, o null si no existe o sale de él (también por un enlace). */
async function dentroDelProyecto(proyecto: string, relativa: string): Promise<string | null> {
  try {
    const base = await realpath(proyecto)
    const real = await realpath(join(proyecto, relativa))
    const rel = relative(base, real)
    if (rel.startsWith('..') || rel.includes(`..${sep}`) || /^[a-z]:/i.test(rel)) return null
    if (rel.split(/[\\/]/)[0] === '.git') return null
    await stat(real)
    return real
  } catch {
    return null
  }
}
