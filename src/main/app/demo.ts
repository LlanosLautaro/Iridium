// La demo de la primera vez (frente Demo, D-264, D-269): un guía que mira lo que ya pasa en Iridium y mueve el globo.
// No crea, no conversa ni contesta por la persona: adopta el proyecto que ella crea con Nuevo proyecto (le pone la
// marca en la ficha y el modelo barato), mira sus turnos y sus preguntas y avanza la máquina de pasos (`core/demo.ts`).
// DE-I1 es la demo en vivo; DE-I2 suma la versión grabada (sin IA, con la panadería de ejemplo), los cortes mientras
// la IA trabaja (la conexión, el uso, 4 minutos sin lo esperado) y retomar después de cerrar Iridium.
import { join, relative, resolve } from 'node:path'
import type { CorteDemo, EstadoDemo, ModoDemo } from '../../compartido/demo'
import {
  type AjusteIa,
  type EstadoMotor,
  MODELO_GRABADA,
  type PendientesProyecto,
} from '../../compartido/puente'
import { avanzarDemo, corteDeTurno, elegirModeloDemo, type HechoDemo, iaConCorte } from '../core/demo'
import type { FinDeTrabajo } from '../core/sonido'
import type { ArchivoDemo, DatosDemo } from '../infra/demo'
import { escribirMetadatos, leerTextoMetadatos } from '../infra/escritura'
import { escribirPaginaGrabada, escribirPreguntasGrabadas, type Numerar } from '../motor/grabado'

/** Cuánto se espera lo que tiene que dejar la IA antes de «Está tardando más de lo normal» (`ux.md` › Estados). */
export const TARDA_MS = 4 * 60_000

export interface DependenciasDemo {
  archivo: ArchivoDemo
  motor: () => EstadoMotor
  /** Pone el modelo y el esfuerzo de la demo solo para su proyecto (`ajustesIa`). */
  ajustar: (ruta: string, ajuste: AjusteIa) => Promise<void>
  pendientes: (ruta: string) => Promise<PendientesProyecto>
  /** Abre un archivo con su programa (`shell.openPath`); devuelve el error, o '' si abrió. */
  abrir: (archivo: string) => Promise<string>
  existe: (archivo: string) => Promise<boolean>
  alCambio: (e: EstadoDemo) => void
  registrar: (t: string) => void
  /** Detiene la IA del proyecto si trabaja (pasar a la grabada). */
  detener: (ruta: string) => Promise<void>
  /** El número que sigue de las preguntas del proyecto, del numerador de Iridium. */
  numerar?: Numerar
  /** Cuánto esperar antes de «tardando» (en las pruebas, menos). */
  tardaMs?: number
}

export class Demo {
  private datos: DatosDemo | null = null
  private cola: Promise<unknown> = Promise.resolve()
  /** El corte de ahora (no se guarda: al reabrir Iridium, la demo retoma sin él). */
  private corte: CorteDemo | null = null
  /** El reloj de «tardando», mientras la IA trabaja en los pasos 4 y 6. */
  private reloj: NodeJS.Timeout | null = null

  constructor(private readonly d: DependenciasDemo) {}

  private async leer(): Promise<DatosDemo> {
    if (this.datos) return this.datos
    let leidos = await this.d.archivo.leer()
    // Su proyecto se borró por fuera de Iridium (el Explorador): no hay qué retomar, la demo termina (DE-I3).
    const r = leidos.enCurso?.ruta
    if (r && !(await this.d.existe(join(r, '.proyecto.json')))) {
      this.d.registrar('Demo: su proyecto ya no está; termina')
      leidos = { ofrecida: true, enCurso: null, guias: leidos.guias ?? [] }
      await this.d.archivo.guardar(leidos)
    }
    if (this.datos) return this.datos
    // Al abrir Iridium con la IA a medio trabajar en el paso 4, ese turno ya no sigue: vuelve al 3 (se cita de nuevo la
    // ficha) y se miran las preguntas, por si llegaron antes de cerrar. En el 6, el globo ya pide Continuar.
    const e = leidos.enCurso
    this.datos = e?.paso === 4 ? { ...leidos, enCurso: { ...e, paso: 3 } } : leidos
    if (e?.paso === 4 && e.ruta) {
      const ruta = e.ruta
      setTimeout(() => void this.revisar(ruta).catch(() => {}), 0)
    }
    return this.datos
  }

  /** Una cosa por vez: dos avisos seguidos del disco no avanzan dos veces el mismo paso. */
  private enCola<T>(f: () => Promise<T>): Promise<T> {
    const r = this.cola.then(f)
    this.cola = r.catch(() => {})
    return r
  }

  async estado(): Promise<EstadoDemo> {
    const d = await this.leer()
    const { modelo, modelos } = elegirModeloDemo(this.d.motor())
    return {
      ofrecida: d.ofrecida,
      enCurso: d.enCurso,
      corte: this.corte,
      modelo,
      modelos,
      guias: d.guias ?? [],
    }
  }

  /** Una guía de cada sección se vio hasta el final (T-216): su fila en Ajustes › Guías dice «vista». */
  guiaVista(id: string): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      const guias = d.guias ?? []
      if (guias.includes(id)) return
      await this.guardar({ ...d, guias: [...guias, id] })
    })
  }

  private async guardar(nuevo: DatosDemo): Promise<void> {
    // Lo que no dice qué guías se vieron (terminar, empezar…) las deja como estaban.
    const d = { ...nuevo, guias: nuevo.guias ?? this.datos?.guias ?? [] }
    // Fuera de los pasos con IA, o en la grabada, no hay reloj ni corte.
    const paso = d.enCurso?.paso ?? 0
    if (!d.enCurso || d.enCurso.modo === 'grabada' || (paso !== 4 && paso !== 6)) {
      this.pararReloj()
      this.corte = null
    } else if (paso !== this.datos?.enCurso?.paso) this.pararReloj()
    this.datos = d
    await this.d.archivo.guardar(d)
    this.d.alCambio(await this.estado())
  }

  private pararReloj(): void {
    if (this.reloj) clearTimeout(this.reloj)
    this.reloj = null
  }

  /** Empieza (o vuelve a empezar) los 4 minutos; al cumplirse sin lo esperado, el corte «tardando». */
  private correrReloj(): void {
    this.pararReloj()
    this.reloj = setTimeout(() => {
      this.reloj = null
      void this.enCola(async () => {
        const e = (await this.leer()).enCurso
        if (!e || !iaConCorte(e) || this.corte) return
        this.d.registrar(`Demo: tarda más de lo normal en el paso ${e.paso}`)
        this.corte = { tipo: 'tardando' }
        this.d.alCambio(await this.estado())
      })
    }, this.d.tardaMs ?? TARDA_MS)
  }

  /** La ruta del proyecto de la demo en curso, o null. */
  async ruta(): Promise<string | null> {
    return (await this.leer()).enCurso?.ruta ?? null
  }

  /**
   * Ver la demo: guarda el paso 1 sin carpeta (D-269 › 1); el proyecto lo crea la persona. La versión grabada no
   * necesita una IA: su proyecto va con el modelo `grabada:demo`.
   */
  empezar(modelo: string | null, modo: ModoDemo = 'vivo'): Promise<EstadoDemo> {
    return this.enCola(async () => {
      const { modelos, modelo: recomendado } = elegirModeloDemo(this.d.motor())
      const elegido =
        modo === 'grabada'
          ? { id: MODELO_GRABADA, esfuerzo: null }
          : (modelos.find((m) => m.id === modelo) ?? recomendado)
      if (!elegido) throw new Error('No hay una IA con sesión para la demo.')
      // Empezar de nuevo (DE-I3): el proyecto de la demo anterior queda como uno más, como con Quedármelo.
      const antes = (await this.leer()).enCurso
      if (antes?.ruta && antes.modo === 'grabada')
        await this.d.ajustar(antes.ruta, { modelo: null, esfuerzo: null })
      this.d.registrar(`Demo: ${antes ? 'empieza de nuevo' : 'empieza'} con ${elegido.id}`)
      this.corte = null
      await this.guardar({
        ofrecida: true,
        enCurso: {
          paso: 1,
          modo,
          ruta: null,
          modelo: elegido.id,
          esfuerzo: elegido.esfuerzo,
          desde: Date.now(),
          preguntas: [],
          prueba: null,
        },
      })
      return this.estado()
    })
  }

  /** Ahora no: el cartel no vuelve solo en esta PC (D-261). */
  ahoraNo(): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      await this.guardar({ ...d, ofrecida: true })
    })
  }

  /**
   * Terminar o saltar con Quedármelo: el proyecto queda como uno más, con su marca. Si iba con la versión grabada,
   * vuelve al modelo de siempre: con ella no se puede seguir trabajando.
   */
  terminar(): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      const e = d.enCurso
      if (e) this.d.registrar(`Demo: termina en el paso ${e.paso}`)
      if (e?.ruta && e.modo === 'grabada') await this.d.ajustar(e.ruta, { modelo: null, esfuerzo: null })
      await this.guardar({ ofrecida: true, enCurso: null })
    })
  }

  /**
   * Se borró un proyecto (Eliminar en el menú de su tarjeta, o Borrar en el cuadro final): si era el de la demo en
   * curso, la demo termina; no hay con qué seguir (DE-I3).
   */
  eliminado(ruta: string): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      if (!d.enCurso?.ruta || d.enCurso.ruta !== ruta) return
      this.d.registrar(`Demo: se borró su proyecto en el paso ${d.enCurso.paso}`)
      await this.guardar({ ofrecida: true, enCurso: null })
    })
  }

  /**
   * Un turno del proyecto de la demo terminó (`alTerminar` de las conversaciones). Con error mientras la IA trabaja
   * (pasos 4 y 6, en vivo), el corte: el uso agotado o la conexión. Uno que termina bien sin lo esperado deja correr el
   * reloj; uno detenido no corta nada.
   */
  async terminoTurno(ruta: string, fin: FinDeTrabajo): Promise<void> {
    if ((await this.ruta()) !== ruta) return
    await this.enCola(async () => {
      const e = (await this.leer()).enCurso
      if (!e) return
      const corte = corteDeTurno(e, fin)
      if (!corte) return
      this.pararReloj()
      this.corte = corte
      this.d.registrar(`Demo: corte (${corte.tipo}) en el paso ${e.paso}`)
      this.d.alCambio(await this.estado())
    })
  }

  /** Reintentar después de un corte: en el paso 4 vuelve al 3, que cita de nuevo la ficha; en el 6, Continuar. */
  reintentar(): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      const e = d.enCurso
      this.corte = null
      if (!e) return
      if (e.paso === 4) await this.guardar({ ...d, enCurso: { ...e, paso: 3 } })
      else this.d.alCambio(await this.estado())
    })
  }

  /** Esperar otros 4 minutos. */
  esperar(): Promise<void> {
    return this.enCola(async () => {
      if (this.corte?.tipo !== 'tardando') return
      this.corte = null
      this.correrReloj()
      this.d.alCambio(await this.estado())
    })
  }

  /**
   * Seguir con la versión grabada (desde un corte o «tardando»): detiene la IA, deja el proyecto con la grabada y
   * escribe lo que la IA habría dejado hasta ese paso, con la panadería de ejemplo: en el 4, la propuesta y las dos
   * preguntas; en el 6, la página según lo contestado y la prueba. No se vuelve a la IA real en la misma demo.
   */
  grabada(): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      const e = d.enCurso
      if (!e) return
      this.pararReloj()
      this.corte = null
      this.d.registrar(`Demo: sigue con la versión grabada desde el paso ${e.paso}`)
      if (e.ruta) {
        await this.d.detener(e.ruta).catch(() => {})
        await this.d.ajustar(e.ruta, { modelo: MODELO_GRABADA, esfuerzo: null })
        if (e.paso === 4) await escribirPreguntasGrabadas(e.ruta, this.d.numerar)
        if (e.paso === 6) await escribirPaginaGrabada(e.ruta, this.d.numerar, e.preguntas)
      }
      await this.guardar({ ...d, enCurso: { ...e, modo: 'grabada', modelo: MODELO_GRABADA, esfuerzo: null } })
      const ruta = e.ruta
      if (ruta) setTimeout(() => void this.revisar(ruta).catch(() => {}), 0)
    })
  }

  /** Lo que pasó, a la máquina de pasos; si cambió el paso, se guarda y se avisa. */
  private hecho(h: HechoDemo): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      if (!d.enCurso) return
      const nuevo = avanzarDemo(d.enCurso, h)
      if (nuevo === d.enCurso) return
      if (nuevo.paso !== d.enCurso.paso) this.d.registrar(`Demo: paso ${nuevo.paso}`)
      await this.guardar({ ...d, enCurso: nuevo })
    })
  }

  vio(marca: 'nuevo-proyecto'): Promise<void> {
    return this.hecho({ tipo: 'vio', marca })
  }

  siguiente(): Promise<void> {
    return this.hecho({ tipo: 'siguiente' })
  }

  /**
   * Un proyecto recién creado con Nuevo proyecto: si la demo lo espera, lo adopta (la marca en la ficha y el modelo de
   * la demo solo para él). Con el primer proyecto de la PC, el cartel ya no vuelve solo (D-261).
   */
  creado(ruta: string): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      const e = d.enCurso
      if (!e || e.ruta !== null || e.paso > 2) {
        if (!d.ofrecida) await this.guardar({ ...d, ofrecida: true })
        return
      }
      await marcarFicha(ruta)
      if (e.modelo) await this.d.ajustar(ruta, { modelo: e.modelo, esfuerzo: e.esfuerzo })
      this.d.registrar('Demo: adopta el proyecto nuevo (paso 3)')
      await this.guardar({ ofrecida: true, enCurso: { ...e, ruta, paso: 3 } })
    })
  }

  /** Empezó un turno en un proyecto (llega con cada cambio mientras trabaja). En vivo, en los pasos 4 y 6, el reloj. */
  async turno(ruta: string): Promise<void> {
    if ((await this.ruta()) !== ruta) return
    await this.hecho({ tipo: 'turno', ruta })
    const e = (await this.leer()).enCurso
    if (e && iaConCorte(e) && !this.reloj && !this.corte) this.correrReloj()
  }

  /** Cambiaron los documentos de un proyecto, o se contestó una pregunta: se releen sus preguntas abiertas. */
  async revisar(ruta: string): Promise<void> {
    const propia = await this.ruta()
    if (!propia || propia !== ruta) return
    const paso = (await this.leer()).enCurso?.paso ?? 0
    if (paso < 3 || paso > 7) return
    const p = await this.d.pendientes(ruta)
    if (p.tipo !== 'ok') return
    await this.hecho({
      tipo: 'preguntas',
      ruta,
      lista: p.pendientes.map((q) => ({
        codigo: q.codigo,
        tipo: q.tipo,
        respondida: q.estado === 'respondida',
      })),
    })
  }

  /**
   * Abrir la página (paso 7): el `index.html` del proyecto de la demo, y nada más (la ventana no le pasa rutas). Devuelve
   * el motivo si no se pudo.
   */
  async abrirPagina(): Promise<string | null> {
    const ruta = await this.ruta()
    if (!ruta) return 'No hay una demo en curso.'
    const pagina = resolve(join(ruta, 'index.html'))
    if (relative(ruta, pagina).startsWith('..')) return 'La página no está en el proyecto.'
    if (!(await this.d.existe(pagina))) return 'Todavía no está la página: espera a que la IA la arme.'
    const error = await this.d.abrir(pagina)
    return error || null
  }
}

/** La marca de la demo en la ficha (`"demo": true`, D-264): conserva todo lo demás tal cual. */
async function marcarFicha(ruta: string): Promise<void> {
  const texto = await leerTextoMetadatos(ruta)
  if (texto === null) return
  const ficha = JSON.parse(texto.replace(/^﻿/, '')) as Record<string, unknown>
  if (ficha.demo === true) return
  await escribirMetadatos(ruta, `${JSON.stringify({ ...ficha, demo: true }, null, 2)}\n`)
}
