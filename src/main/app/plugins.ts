// Los plugins de un proyecto (frente Plugins, PG-I1 y PG-I2; `modulos/plugins/diseno-tecnico.md` › Procesos centrales):
// encontrar las fichas, decidir con `plugins.json` y git si cada uno se prende solo o espera tu «Prender» (D-262),
// prender, apagar y correr un botón con lo que dice la ficha aprobada. Con código (PG-I2): despertarlo cuando hace
// falta (su panel se ve, terminó un botón, tocaste una acción, cambió un archivo que mira), atender cada pedido de `$`
// contra la ficha aprobada, contar las fallas (tres seguidas lo apagan solo), recargarlo cuando cambia su carpeta y
// dar sus avisos con tope.
import { mkdir, readdir, readFile, realpath, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import type { EventoPlugin, Ficha, GitDePlugin, PanelPluginVista } from '../../compartido/plugins'
import {
  type ArchivoFondo,
  type AvisoPlugin,
  apagar,
  CARPETA_PLUGINS,
  type ConfirmarPlugin,
  coincide,
  conFalla,
  decidir,
  type EntradaPlugin,
  esDireccionWeb,
  esquemaPedido,
  esRutaQueSale,
  faltaParaFondo,
  huellaDe,
  ICONO_PLUGIN,
  ICONOS_PLUGIN,
  leerFicha,
  MAX_LEER,
  MAX_PORTAPAPELES,
  origenPlugin,
  PANEL_VACIO,
  type PluginVista,
  pideDe,
  prender,
  puedeLeer,
  puedeListar,
  type ResultadoVer,
  sinFallas,
  TopeAvisos,
} from '../../compartido/plugins'
import { accionDelPanel, revisarPiezas } from '../../compartido/plugins-piezas'
import type { ArchivoDePlugins, DatosDePlugins, FichaEnDisco, ResultadoCorrer } from '../infra/plugins'
import type { AbrirPagina, PluginADespertar, ResultadoEvento } from '../plugins/anfitrion'
import type { PlanScript } from './visor'

/** Lo que usa del anfitrión (`main/plugins/anfitrion.ts`). */
export interface AnfitrionDePlugins {
  evento(p: PluginADespertar, e: EventoPlugin, o?: { sinUso?: boolean }): Promise<ResultadoEvento>
  visible(clave: string, visible: boolean): void
  dormir(clave: string): void
  estaDespierto(clave: string): boolean
  recargar(clave: string): boolean
  /** La vista propia (D-268): la página del `webview` de su sección pasa a ser la suya. */
  adoptar(p: PluginADespertar, abrir: AbrirPagina): void
}

export interface DependenciasPlugins {
  archivo: ArchivoDePlugins
  leerFichas(proyecto: string): Promise<FichaEnDisco[]>
  gitDe(proyecto: string, carpeta: string): Promise<GitDePlugin>
  /** Cambió la lista de un proyecto: la barra y Ajustes se releen (`plugins-cambiaron`). */
  alCambiar(ruta: string): void
  /** Un plugin sumado en esta PC, llegado por git, que pide más, que avisa o que se apagó solo (W-4). */
  alAviso(aviso: AvisoPlugin): void
  registrar?(texto: string): void
  /** El código de los plugins (PG-I2); sin él, los plugins son solo sus botones. */
  anfitrion?: AnfitrionDePlugins
  datos?: DatosDePlugins
  /** `$.correr` de un plugin con acceso completo. */
  correr?(
    comando: string,
    shell: 'cmd' | 'powershell',
    cwd: string,
    senal: AbortSignal,
  ): Promise<ResultadoCorrer>
  /** Cambió el panel de un plugin (`panel-plugin`). */
  alPanel?(ruta: string, carpeta: string, panel: PanelPluginVista): void
  /** `$.confirmar` (D-268): el cuadro de confirmación de Iridium; true si se confirmó. */
  confirmar?(c: Omit<ConfirmarPlugin, 'id'>): Promise<boolean>
  /** `$.abrir` (D-268): un archivo del proyecto (relativo, con «/») en Archivos. */
  abrirArchivo?(ruta: string, archivo: string): void
  /** `$.abrir('https://…')` con "navegador": true (T-283): la dirección, en el navegador del usuario. */
  abrirEnlace?(url: string): void
  /** `$.portapapeles()` con "portapapeles": true (T-283): el texto copiado ahora. */
  portapapeles?(): Promise<string> | string
}

export type ResultadoPrender = { tipo: 'ok' } | { tipo: 'cambio' } | { tipo: 'no-esta' }
export type ResultadoAccion = { tipo: 'ok' } | { tipo: 'error'; mensaje: string }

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
    vista: 'piezas',
  }
}

const clave = (ruta: string, carpeta: string) => `${ruta}|${carpeta}`

/** Lo que se sabe de la carpeta de cada plugin desde la última lectura. */
interface Leido {
  ficha: Ficha | null
  firma: string
  conCodigo: boolean
  /** Su parte de fondo en el disco (D-373). */
  fondo: ArchivoFondo | null
}

export class Plugins {
  private vistas = new Map<string, PluginVista[]>()
  private colas = new Map<string, Promise<unknown>>()
  private leidos = new Map<string, Leido>()
  private paneles = new Map<string, PanelPluginVista>()
  private visibles = new Set<string>()
  /** Los que tienen su sección en pantalla, no solo montada y escondida (T-283): solo esos leen el portapapeles. */
  private enPantalla = new Set<string>()
  /** Los que tuvieron su sección a la vista y ahora no (T-356). */
  private ocultos = new Set<string>()
  /** A los que ya se les mandó `ocultar`: al volver les toca `mostrar`. */
  private sabenOcultos = new Set<string>()
  /** Los que otro evento despertó estando ocultos: su página nueva todavía no se mostró nunca. */
  private sinMostrarse = new Set<string>()
  /** Los que escuchan `ocultar`: solo a esos les llega algo al volver. */
  private escuchanOcultar = new Set<string>()
  /** Los que tienen un `mostrar` de abrir su sección por mandarse: al volver no les hace falta otro. */
  private porMostrar = new Set<string>()
  private corriendo = new Map<string, AbortController>()
  private tope = new TopeAvisos()
  /** El `mostrar` en marcha de cada uno: `ver` espera a que termine de dibujar, para que no lo tape (T-369). */
  private mostrando = new Map<string, Promise<ResultadoEvento | null>>()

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
    const recargados: string[] = []
    for (const f of fichas) {
      const k = clave(ruta, f.carpeta)
      const previo = this.leidos.get(k)
      if (previo && previo.firma !== f.firma && this.d.anfitrion?.recargar(k)) {
        this.frenarCorridas(k)
        recargados.push(f.carpeta)
      }
      const entrada = antes[f.carpeta]
      if (f.texto === null) {
        vistas.push(vistaQueNoCarga(f, 'no-carga', `falta \`plugin.json\``, null))
        this.leidos.set(k, { ficha: null, firma: f.firma, conCodigo: f.conCodigo, fondo: f.fondo })
        if (entrada) despues[f.carpeta] = entrada
        continue
      }
      const leida = leerFicha(f.texto)
      // `"fondo": true` sin `plugin.js` o sin `fondo.js` no carga (D-373 › 1).
      const falta = leida.tipo === 'ok' ? faltaParaFondo(leida.ficha, f) : null
      const l =
        falta && leida.tipo === 'ok'
          ? { tipo: 'no-carga' as const, motivo: falta, nombre: leida.ficha.nombre }
          : leida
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
        this.leidos.set(k, { ficha: null, firma: f.firma, conCodigo: f.conCodigo, fondo: f.fondo })
        if (entrada) despues[f.carpeta] = entrada
        continue
      }
      this.leidos.set(k, { ficha: l.ficha, firma: f.firma, conCodigo: f.conCodigo, fondo: f.fondo })
      const pide = pideDe(l.ficha)
      const huella = huellaDe(pide)
      // Git se pregunta solo si hace falta: un plugin nuevo o uno prendido que cambió lo que pide.
      const hace = !entrada || (entrada.aprobado !== null && entrada.huella !== huella)
      const origen = hace ? origenPlugin(await this.d.gitDe(ruta, f.carpeta)) : 'aca'
      const dec = decidir(entrada, pide, origen, f.firma)
      if (entrada?.apagadoSolo !== undefined && dec.entrada.apagadoSolo === undefined) {
        this.d.registrar?.(`Plugins: ${f.carpeta} de ${ruta} — cambió su carpeta; se vuelve a probar`)
        this.paneles.set(k, { ...(this.paneles.get(k) ?? PANEL_VACIO), error: null })
      }
      despues[f.carpeta] = dec.entrada
      const icono = l.ficha.icono && ICONOS_PLUGIN.includes(l.ficha.icono) ? l.ficha.icono : ICONO_PLUGIN
      const vista: PluginVista = {
        carpeta: f.carpeta,
        nombre: l.ficha.nombre,
        descripcion: l.ficha.descripcion ?? null,
        icono,
        estado: dec.estado,
        motivo: dec.estado === 'fallo' ? (dec.entrada.apagadoSolo ?? null) : null,
        origen,
        pide,
        huella,
        nuevo: dec.nuevo,
        conCodigo: f.conCodigo,
        vista: l.ficha.vista ?? 'piezas',
        ...(l.ficha.fondo ? { conFondo: true } : {}),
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
    // Lo que ya no corre (apagado, pide más, se fue) se duerme y frena lo que estaba corriendo.
    const siguen = new Set(vistas.filter((v) => v.estado === 'prendido').map((v) => clave(ruta, v.carpeta)))
    for (const k of [...this.leidos.keys()]) {
      if (!k.startsWith(`${ruta}|`) || siguen.has(k)) continue
      this.d.anfitrion?.dormir(k)
      this.frenarCorridas(k)
      if (!fichas.some((f) => clave(ruta, f.carpeta) === k)) this.leidos.delete(k)
    }
    // Lo de un plugin que ya no está se olvida: si vuelve, es nuevo.
    await this.d.archivo.cambiar(ruta, () => despues)
    const previa = this.vistas.get(ruta)
    this.vistas.set(ruta, vistas)
    if (previa === undefined ? vistas.length > 0 : JSON.stringify(previa) !== JSON.stringify(vistas))
      this.d.alCambiar(ruta)
    for (const a of avisos) this.d.alAviso(a)
    // Uno recargado con su panel a la vista se muestra de nuevo con lo nuevo (diseño técnico › Recargar).
    for (const c of recargados) {
      if (this.visibles.has(clave(ruta, c)) && siguen.has(clave(ruta, c))) void this.mostrar(ruta, c)
    }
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
      if (r.tipo === 'ok')
        this.paneles.set(clave(ruta, carpeta), { ...this.panelEnMemoria(ruta, carpeta), error: null })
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

  // ——— El código (PG-I2) ———

  private panelEnMemoria(ruta: string, carpeta: string): PanelPluginVista {
    return this.paneles.get(clave(ruta, carpeta)) ?? PANEL_VACIO
  }

  private ponerPanel(ruta: string, carpeta: string, cambio: Partial<PanelPluginVista>): void {
    const nuevo = { ...this.panelEnMemoria(ruta, carpeta), ...cambio }
    this.paneles.set(clave(ruta, carpeta), nuevo)
    this.d.alPanel?.(ruta, carpeta, nuevo)
  }

  /** El panel de un plugin: lo último que mostró, al instante (de la memoria o de sus datos). */
  async panel(ruta: string, carpeta: string): Promise<PanelPluginVista> {
    const k = clave(ruta, carpeta)
    const ya = this.paneles.get(k)
    if (ya?.piezas) return ya
    const guardado = await this.d.datos?.panel(ruta, carpeta).catch(() => null)
    if (!guardado) return ya ?? PANEL_VACIO
    const p = { ...(ya ?? PANEL_VACIO), piezas: guardado.piezas, fecha: guardado.fecha }
    this.paneles.set(k, p)
    return p
  }

  /** Su panel se ve o dejó de verse: si se ve, lo despierta para que se ponga al día (`mostrar`). */
  panelVisible(ruta: string, carpeta: string, visible: boolean): void {
    const k = clave(ruta, carpeta)
    if (visible) this.visibles.add(k)
    else this.visibles.delete(k)
    this.d.anfitrion?.visible(k, visible)
    // Recién montada: le toca su `mostrar` de siempre, no el de volver.
    if (visible) this.sabenOcultos.delete(k)
    // La vista propia se despierta sola: la página de su `webview` es la suya (`adoptar`).
    if (visible && this.leidos.get(k)?.ficha?.vista !== 'propia') void this.mostrar(ruta, carpeta)
  }

  private mostrar(
    ruta: string,
    carpeta: string,
    antes?: () => Promise<boolean>,
  ): Promise<ResultadoEvento | null> {
    const k = clave(ruta, carpeta)
    this.porMostrar.add(k)
    const p = (async () => {
      if (antes && !(await antes())) return null
      return this.despertarCon(
        ruta,
        carpeta,
        { evento: 'mostrar' },
        {
          alMandar: (e) => {
            this.porMostrar.delete(k)
            this.sabenOcultos.delete(k)
            return e
          },
        },
      )
    })().finally(() => this.porMostrar.delete(k))
    this.anotarMostrando(k, p)
    // Se mostró estando oculto (cambió su código, o se ocultó mientras cargaba): que no quede dibujando escondido.
    p.then(
      (r) => {
        if (r?.ok) this.avisarOculto(ruta, carpeta)
      },
      () => {},
    )
    return p
  }

  private anotarMostrando(k: string, p: Promise<ResultadoEvento | null>): void {
    this.mostrando.set(k, p)
    const listo = () => {
      if (this.mostrando.get(k) === p) this.mostrando.delete(k)
    }
    p.then(listo, listo)
  }

  /**
   * `ocultar` (T-356), una vez por cada vez que se oculta. No despierta a uno dormido ni lo mantiene despierto. Si vale
   * se decide al mandarlo, no al pedirlo: con idas y vueltas rápidas, el último aviso es siempre el de cómo quedó.
   */
  private avisarOculto(ruta: string, carpeta: string): void {
    const k = clave(ruta, carpeta)
    const alMandar = (e: EventoPlugin) => {
      if (!this.ocultos.has(k) || this.sabenOcultos.has(k)) return null
      this.sabenOcultos.add(k)
      return e
    }
    void this.despertarCon(ruta, carpeta, { evento: 'ocultar' }, { sinUso: true, alMandar }).then(
      (r) => {
        if (r.ok && r.ver === 'no-sabe') this.escuchanOcultar.delete(k)
        else if (r.ok) this.escuchanOcultar.add(k)
      },
      () => {},
    )
  }

  /**
   * `mostrar` al volver, si se le había dicho que estaba oculto: con `vuelve` si es la misma página que se había
   * mostrado; si mientras tanto se durmió o la despertó otra cosa, el de siempre.
   */
  private avisarQueVuelve(ruta: string, carpeta: string): void {
    const k = clave(ruta, carpeta)
    const antes = this.mostrando.get(k)
    const p = (async () => {
      let mandado = false
      const r = await this.despertarCon(
        ruta,
        carpeta,
        { evento: 'mostrar' },
        {
          // La vista propia se despierta sola, con la página de su `webview`.
          sinUso: this.leidos.get(k)?.ficha?.vista === 'propia',
          alMandar: (e) => {
            if (this.porMostrar.has(k)) return null
            const nueva = !this.d.anfitrion?.estaDespierto(k) || this.sinMostrarse.has(k)
            const sabia = this.sabenOcultos.delete(k)
            mandado = !this.ocultos.has(k) && (nueva ? this.escuchanOcultar.has(k) : sabia)
            // Se ocultó de nuevo antes de mandarlo: sigue sabiendo que está oculto.
            if (!mandado && sabia) this.sabenOcultos.add(k)
            if (!mandado) return null
            return nueva ? e : { evento: 'mostrar', dato: { vuelve: true } }
          },
        },
      )
      // Si no hizo falta, `ver` espera al `mostrar` que ya estaba en marcha.
      return mandado ? r : ((await antes) ?? null)
    })()
    this.anotarMostrando(k, p)
  }

  /**
   * Mostrar en su sección lo que nombró la IA (T-369): el plugin lo recibe en `$.al('ver', …)` después de `mostrar`.
   * `que` es solo un dato: lo que el plugin pida con él pasa por `$` y su ficha, como siempre.
   */
  async ver(ruta: string, carpeta: string, que: string): Promise<ResultadoVer> {
    const v = (this.vistas.get(ruta) ?? (await this.lista(ruta))).find((x) => x.carpeta === carpeta)
    if (v?.estado !== 'prendido') return 'apagado'
    if (!v.conCodigo) return 'no-sabe'
    const mostro = await this.mostrando.get(clave(ruta, carpeta))
    // Si recién falló al mostrarse, su panel ya lo dice: pedirle otra cosa contaría una falla más.
    if (mostro?.ok === false) return 'fallo'
    const r = await this.despertarCon(ruta, carpeta, { evento: 'ver', dato: { que } })
    return r.ok ? (r.ver ?? 'ok') : 'fallo'
  }

  /** Su sección quedó en pantalla o dejó de estarlo (cambió de sección, de proyecto o se cerró) (T-283). */
  aLaVista(ruta: string, carpeta: string, si: boolean): void {
    const k = clave(ruta, carpeta)
    if (si) {
      this.enPantalla.add(k)
      if (this.ocultos.delete(k)) this.avisarQueVuelve(ruta, carpeta)
      return
    }
    if (!this.enPantalla.delete(k)) return
    this.ocultos.add(k)
    this.avisarOculto(ruta, carpeta)
  }

  /** El plugin de una vista propia (D-268), si está prendido, con código y con `"vista": "propia"`. */
  async paraVista(ruta: string, carpeta: string): Promise<PluginADespertar | null> {
    const p = await this.aDespertar(ruta, carpeta)
    if (!p || this.leidos.get(p.clave)?.ficha?.vista !== 'propia') return null
    return p
  }

  /** La página del `webview` de su sección es la suya: el anfitrión la adopta y le manda `mostrar`. */
  async adoptar(ruta: string, carpeta: string, abrir: AbrirPagina): Promise<void> {
    await this.mostrar(ruta, carpeta, async () => {
      const p = await this.paraVista(ruta, carpeta)
      if (!p || !this.d.anfitrion) return false
      this.d.anfitrion.adoptar(p, abrir)
      this.sabenOcultos.delete(p.clave)
      return true
    })
  }

  /** Reintentar, desde la línea de error del panel. */
  reintentar(ruta: string, carpeta: string): Promise<void> {
    this.ponerPanel(ruta, carpeta, { error: null })
    // La vista propia se reintenta montando su `webview` de nuevo (lo hace la sección): acá, que no quede la vieja.
    if (this.leidos.get(clave(ruta, carpeta))?.ficha?.vista === 'propia') {
      this.d.anfitrion?.dormir(clave(ruta, carpeta))
      return Promise.resolve()
    }
    return this.mostrar(ruta, carpeta).then(() => {})
  }

  /** Terminó un botón suyo en la consola: lo despierta con el resultado. */
  alTerminarBoton(
    ruta: string,
    carpeta: string,
    dato: { id: string; ok: boolean; codigo: number; salida: string },
  ): Promise<void> {
    return this.despertarCon(ruta, carpeta, { evento: 'boton', dato }).then(() => {})
  }

  /**
   * Una acción de una fila (diseño técnico › Una acción de una fila): solo la que está en el último panel que mostró;
   * la fila dice «<acción>…» hasta que termina.
   */
  async accion(ruta: string, carpeta: string, accion: string, fila: string): Promise<ResultadoAccion> {
    const panel = await this.panel(ruta, carpeta)
    const a = panel.piezas ? accionDelPanel(panel.piezas, fila, accion) : null
    if (!a) {
      this.d.registrar?.(
        `Plugins: ${carpeta} — rechazada la acción ${accion} de ${fila}: no está en su panel`,
      )
      return { tipo: 'error', mensaje: 'Esa acción ya no está en el panel.' }
    }
    this.ponerPanel(ruta, carpeta, { haciendo: { fila, texto: a.accion.texto } })
    const r = await this.despertarCon(ruta, carpeta, { evento: 'accion', dato: { accion, fila } })
    this.ponerPanel(ruta, carpeta, { haciendo: null })
    return r.ok ? { tipo: 'ok' } : { tipo: 'error', mensaje: r.motivo }
  }

  /** Cambiaron archivos de un proyecto (relativos, con «/»): despierta a los que los miran (`mira`). */
  archivosCambiaron(ruta: string, rutas: readonly string[]): void {
    for (const v of this.vistas.get(ruta) ?? []) {
      if (v.estado !== 'prendido' || !v.conCodigo) continue
      const mira = this.leidos.get(clave(ruta, v.carpeta))?.ficha?.mira ?? []
      if (mira.length === 0) continue
      const propias = `${CARPETA_PLUGINS}/${v.carpeta}/`
      const cuales = rutas.filter((r) => !r.startsWith(propias) && mira.some((m) => coincide(m, r)))
      if (cuales.length > 0)
        void this.despertarCon(ruta, v.carpeta, { evento: 'archivos', dato: { rutas: cuales.slice(0, 200) } })
    }
  }

  /** El plugin a despertar, si está prendido, tiene código y lo del disco es lo aprobado. */
  private async aDespertar(ruta: string, carpeta: string): Promise<PluginADespertar | null> {
    if (!this.d.anfitrion) return null
    const v = (this.vistas.get(ruta) ?? (await this.lista(ruta))).find((x) => x.carpeta === carpeta)
    if (v?.estado !== 'prendido' || !v.conCodigo) return null
    const e = (await this.d.archivo.de(ruta))[carpeta]
    if (!e?.aprobado || e.huella !== v.huella) return null
    const dir = join(ruta, ...CARPETA_PLUGINS.split('/'), carpeta)
    const fondo = this.leidos.get(clave(ruta, carpeta))?.fondo ?? null
    return {
      clave: clave(ruta, carpeta),
      ruta,
      carpeta,
      dir,
      red: e.aprobado.red,
      nombre: v.nombre,
      // Solo si lo aprobado lo dice y con acceso completo (D-373 › 1).
      fondo: e.aprobado.fondo && e.aprobado.acceso === 'completo' && fondo ? join(dir, fondo) : null,
    }
  }

  private async despertarCon(
    ruta: string,
    carpeta: string,
    e: EventoPlugin,
    /** `alMandar`: se pregunta justo antes de mandarlo qué se manda; null si ya no hace falta. */
    { alMandar, ...o }: { sinUso?: boolean; alMandar?: (e: EventoPlugin) => EventoPlugin | null } = {},
  ): Promise<ResultadoEvento> {
    const p = await this.aDespertar(ruta, carpeta)
    if (!p || !this.d.anfitrion) return { ok: false, motivo: 'no está prendido', cuenta: false }
    const antes = await this.panel(ruta, carpeta)
    const mando = alMandar ? alMandar(e) : e
    if (!mando) return { ok: false, motivo: 'ya no hace falta', cuenta: false }
    if (mando.evento === 'mostrar') this.sinMostrarse.delete(p.clave)
    else if (!o.sinUso && !this.d.anfitrion.estaDespierto(p.clave)) this.sinMostrarse.add(p.clave)
    const espera = e.evento === 'mostrar' && !antes.piezas
    if (espera) this.ponerPanel(ruta, carpeta, { cargando: true })
    const r = await this.d.anfitrion.evento(p, mando, o)
    if (espera) this.ponerPanel(ruta, carpeta, { cargando: false })
    if (r.ok) {
      if (this.panelEnMemoria(ruta, carpeta).error) this.ponerPanel(ruta, carpeta, { error: null })
      const ent = (await this.d.archivo.de(ruta))[carpeta]
      if (ent && ent.fallas > 0)
        await this.d.archivo.cambiar(ruta, (x) =>
          x[carpeta] ? { ...x, [carpeta]: sinFallas(x[carpeta]) } : x,
        )
    } else if (r.cuenta !== false) await this.fallo(ruta, carpeta, r.motivo)
    return r
  }

  /**
   * Lo que su parte de fondo le manda a la pantalla (`$.pantalla`, D-373): le llega en `$.al('fondo', fn)`, sin
   * despertarlo ni mantenerlo despierto (vive con su pantalla). Si la pantalla falla al recibirlo, cuenta.
   */
  async delFondo(ruta: string, carpeta: string, dato: unknown): Promise<void> {
    await this.despertarCon(ruta, carpeta, { evento: 'fondo', dato }, { sinUso: true })
  }

  /** Una falla suelta (un error sin atrapar fuera de un evento): cuenta como las demás. */
  falloSuelto(ruta: string, carpeta: string, motivo: string): void {
    void this.fallo(ruta, carpeta, motivo)
  }

  /** Cuenta una falla; a la tercera seguida lo apaga solo, lo saca de la barra y avisa (diseño técnico › Fallas). */
  private fallo(ruta: string, carpeta: string, motivo: string): Promise<void> {
    const corto = motivo.split('\n')[0]?.slice(0, 300) ?? motivo
    this.d.registrar?.(`Plugins: ${carpeta} de ${ruta} falló: ${motivo.slice(0, 2000)}`)
    this.ponerPanel(ruta, carpeta, { error: corto })
    return this.enCola(ruta, async () => {
      const firma = this.leidos.get(clave(ruta, carpeta))?.firma ?? ''
      let seApago = false
      await this.d.archivo.cambiar(ruta, (antes) => {
        const e = antes[carpeta]
        if (!e) return antes
        const r = conFalla(e, `falló 3 veces seguidas: ${corto}`, firma)
        seApago = r.seApago
        return { ...antes, [carpeta]: r.entrada }
      })
      if (!seApago) return
      this.d.registrar?.(`Plugins: ${carpeta} de ${ruta} se apagó solo (3 fallas seguidas)`)
      this.d.anfitrion?.dormir(clave(ruta, carpeta))
      const vistas = await this.revisar(ruta)
      const v = vistas.find((x) => x.carpeta === carpeta)
      this.d.alAviso({
        ruta,
        carpeta,
        nombre: v?.nombre ?? carpeta,
        descripcion: v?.descripcion ?? null,
        tipo: 'apagado',
        nuevo: [],
        texto: corto,
      })
    })
  }

  private frenarCorridas(k: string): void {
    this.corriendo.get(k)?.abort()
    this.corriendo.delete(k)
  }

  /**
   * Lo que pide un plugin por `$` (diseño técnico › Despertar › 4), revisado con la ficha **aprobada**: una ruta se
   * resuelve con `realpath` y tiene que quedar dentro del proyecto y de `lee`, fuera de `.git/`; con acceso completo,
   * cualquiera. `correr` y `escribir`, solo con acceso completo. Lo que no pasa se rechaza y va al registro.
   */
  async atender(ruta: string, carpeta: string, crudo: unknown): Promise<unknown> {
    const k = clave(ruta, carpeta)
    const e = (await this.d.archivo.de(ruta))[carpeta]
    const aprobado = e?.prendido ? e.aprobado : null
    if (!aprobado) throw new Error('el plugin está apagado')
    const r = esquemaPedido.safeParse(crudo)
    if (!r.success) {
      const que = (crudo as { que?: unknown } | null)?.que
      throw this.rechazo(carpeta, `pedido mal formado${typeof que === 'string' ? ` (${que})` : ''}`)
    }
    const pedido = r.data
    const completo = aprobado.acceso === 'completo'
    switch (pedido.que) {
      case 'proyecto':
        return {
          nombre: basename(ruta),
          carpeta: ruta,
          acceso: aprobado.acceso,
          fondo: aprobado.fondo === true && completo,
        }
      case 'leer': {
        const archivo = await this.rutaPedida(ruta, pedido.ruta, aprobado.lee, completo, 'leer', carpeta)
        const s = await stat(archivo).catch(() => null)
        if (!s?.isFile()) throw new Error(`no existe el archivo ${pedido.ruta}`)
        if (s.size > MAX_LEER) throw new Error(`${pedido.ruta} pasa de 2 MB: no se lee`)
        return readFile(archivo, 'utf8')
      }
      case 'listar': {
        const dir = await this.rutaPedida(
          ruta,
          pedido.carpeta || '.',
          aprobado.lee,
          completo,
          'listar',
          carpeta,
        )
        const entradas = await readdir(dir, { withFileTypes: true }).catch(() => {
          throw new Error(`no existe la carpeta ${pedido.carpeta || '.'}`)
        })
        const base = await realpath(ruta)
        const relDir = relative(base, dir).split(sep).join('/')
        return entradas
          .filter((x) => {
            if (completo && !dentro(base, dir)) return true
            const rel = relDir ? `${relDir}/${x.name}` : x.name
            return x.isDirectory() ? puedeListar(aprobado.lee, rel) : puedeLeer(aprobado.lee, rel)
          })
          .map((x) => ({ nombre: x.name, tipo: x.isDirectory() ? 'carpeta' : 'archivo' }))
          .sort((a, b) => a.nombre.localeCompare(b.nombre))
      }
      case 'mostrar': {
        if (this.leidos.get(k)?.ficha?.vista === 'propia')
          throw this.rechazo(
            carpeta,
            'mostrar: con "vista": "propia" el plugin dibuja en su página (document.body); mostrar es para las piezas',
          )
        const botones = aprobado.botones.map((b) => b.id)
        const rev = revisarPiezas(pedido.piezas, botones)
        if (rev.malas.length > 0)
          this.d.registrar?.(
            `Plugins: ${carpeta} mostró piezas mal formadas: ${rev.malas.slice(0, 5).join('; ')}`,
          )
        if (rev.cortadas > 0)
          this.d.registrar?.(`Plugins: ${carpeta} mostró de más; se cortaron ${rev.cortadas} piezas`)
        const fecha = Date.now()
        this.ponerPanel(ruta, carpeta, { piezas: rev.piezas, fecha, cargando: false })
        await this.d.datos?.guardarPanel(ruta, carpeta, rev.piezas, fecha).catch(() => {})
        return null
      }
      case 'avisar': {
        if (!aprobado.avisa) throw this.rechazo(carpeta, 'avisar: su ficha no dice "avisa": true')
        if (!this.tope.puede(k)) {
          this.d.registrar?.(`Plugins: ${carpeta} — aviso de más (tope de 3 por minuto): ${pedido.texto}`)
          return null
        }
        const v = this.vistas.get(ruta)?.find((x) => x.carpeta === carpeta)
        this.d.alAviso({
          ruta,
          carpeta,
          nombre: v?.nombre ?? carpeta,
          descripcion: v?.descripcion ?? null,
          tipo: 'propio',
          nuevo: [],
          texto: pedido.texto,
          ...(pedido.estado ? { estado: pedido.estado } : {}),
        })
        return null
      }
      case 'guardar':
        if (!this.d.datos) throw new Error('no se puede guardar')
        await this.d.datos.guardar(ruta, carpeta, pedido.clave, pedido.valor)
        return null
      case 'recuperar':
        return this.d.datos ? this.d.datos.recuperar(ruta, carpeta, pedido.clave) : null
      case 'correr': {
        if (!completo || !this.d.correr)
          throw this.rechazo(carpeta, 'correr: solo con "acceso": "completo" en su ficha')
        const cwd = pedido.carpeta ? resolve(ruta, pedido.carpeta) : ruta
        const shell = pedido.shell ?? 'cmd'
        this.d.registrar?.(
          `Plugins: ${carpeta} de ${basename(ruta)} corre (${shell}, en ${cwd}): ${pedido.comando}`,
        )
        const control = this.corriendo.get(k) ?? new AbortController()
        this.corriendo.set(k, control)
        const res = await this.d.correr(pedido.comando, shell, cwd, control.signal)
        this.d.registrar?.(`Plugins: ${carpeta} — terminó con ${res.codigo}`)
        return res
      }
      case 'confirmar': {
        if (!this.d.confirmar) throw new Error('no se puede confirmar')
        const v = this.vistas.get(ruta)?.find((x) => x.carpeta === carpeta)
        return this.d.confirmar({
          ruta,
          carpeta,
          nombre: v?.nombre ?? carpeta,
          texto: pedido.texto,
          detalle: pedido.detalle ?? null,
          boton: pedido.boton ?? 'Confirmar',
          peligro: pedido.peligro ?? false,
        })
      }
      case 'abrir': {
        if (esDireccionWeb(pedido.ruta)) {
          if (!aprobado.navegador || !this.d.abrirEnlace)
            throw this.rechazo(
              carpeta,
              `abrir ${pedido.ruta}: una dirección web, solo con "navegador": true en su ficha`,
            )
          this.d.registrar?.(`Plugins: ${carpeta} de ${basename(ruta)} abre ${pedido.ruta.trim()}`)
          this.d.abrirEnlace(pedido.ruta.trim())
          return null
        }
        const rel = pedido.ruta.replaceAll('\\', '/').replace(/^\.\//, '')
        if (esRutaQueSale(rel))
          throw this.rechazo(carpeta, `abrir ${pedido.ruta}: abre algo del proyecto (relativo, sin «..»)`)
        if (!(await dentroDelProyecto(ruta, rel))) throw new Error(`no existe ${pedido.ruta} en el proyecto`)
        this.d.abrirArchivo?.(ruta, rel)
        return null
      }
      case 'portapapeles': {
        if (!aprobado.portapapeles || !this.d.portapapeles)
          throw this.rechazo(carpeta, 'portapapeles: solo con "portapapeles": true en su ficha')
        // Solo mientras el usuario ve su sección: escondido no lee lo que copia.
        if (!this.enPantalla.has(k)) throw new Error('portapapeles: solo mientras se ve su sección')
        return String((await this.d.portapapeles()) ?? '').slice(0, MAX_PORTAPAPELES)
      }
      case 'fondo':
        // El anfitrión lo atiende con su parte de fondo; si llega acá, el plugin no la tiene.
        throw this.rechazo(
          carpeta,
          'fondo: solo con "fondo": true y "acceso": "completo" en su ficha, y su `fondo.js` al lado',
        )
      case 'escribir': {
        if (!completo) throw this.rechazo(carpeta, 'escribir: solo con "acceso": "completo" en su ficha')
        const destino = resolve(ruta, pedido.ruta)
        this.d.registrar?.(`Plugins: ${carpeta} de ${basename(ruta)} escribe ${destino}`)
        await mkdir(dirname(destino), { recursive: true })
        await writeFile(destino, pedido.texto, 'utf8')
        return null
      }
    }
  }

  private rechazo(carpeta: string, motivo: string): Error {
    this.d.registrar?.(`Plugins: ${carpeta} — rechazado: ${motivo}`)
    return new Error(motivo)
  }

  /** Una ruta pedida, resuelta y revisada. Sin acceso completo: dentro del proyecto (también por enlaces), de `lee` y fuera de `.git/`. */
  private async rutaPedida(
    ruta: string,
    pedida: string,
    lee: readonly string[],
    completo: boolean,
    para: 'leer' | 'listar',
    carpeta: string,
  ): Promise<string> {
    if (completo) return resolve(ruta, pedida)
    if (isAbsolute(pedida) || /^[a-z]:/i.test(pedida))
      throw this.rechazo(carpeta, `${para} ${pedida}: fuera del proyecto`)
    const base = await realpath(ruta)
    const pedidaAbs = resolve(base, pedida)
    if (!dentro(base, pedidaAbs)) throw this.rechazo(carpeta, `${para} ${pedida}: fuera del proyecto`)
    let real: string
    try {
      real = await realpath(pedidaAbs)
    } catch {
      throw new Error(`no existe ${pedida}`)
    }
    if (!dentro(base, real)) throw this.rechazo(carpeta, `${para} ${pedida}: sale del proyecto por un enlace`)
    const rel = relative(base, real).split(sep).join('/')
    const ok = para === 'leer' ? puedeLeer(lee, rel) : puedeListar(lee, rel)
    if (!ok) throw this.rechazo(carpeta, `${para} ${pedida}: fuera de lo que su ficha dice que lee`)
    return real
  }
}

function dentro(base: string, ruta: string): boolean {
  const rel = relative(base, ruta)
  return (
    rel === '' ||
    !(rel.startsWith('..') || rel.includes(`..${sep}`) || isAbsolute(rel) || /^[a-z]:/i.test(rel))
  )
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
