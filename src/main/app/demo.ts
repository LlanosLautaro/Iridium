// La demo de la primera vez (frente Demo, D-264, D-269): un guía que mira lo que ya pasa en Iridium y mueve el globo.
// No crea, no conversa ni contesta por la persona: adopta el proyecto que ella crea con Nuevo proyecto (le pone la
// marca en la ficha y el modelo barato), mira sus turnos y sus preguntas y avanza la máquina de pasos (`core/demo.ts`).
// DE-I1 es la demo en vivo; la grabada, los cortes y retomar llegan con DE-I2.
import { join, relative, resolve } from 'node:path'
import type { EstadoDemo } from '../../compartido/demo'
import type { AjusteIa, EstadoMotor, PendientesProyecto } from '../../compartido/puente'
import { avanzarDemo, elegirModeloDemo, type HechoDemo } from '../core/demo'
import type { ArchivoDemo, DatosDemo } from '../infra/demo'
import { escribirMetadatos, leerTextoMetadatos } from '../infra/escritura'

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
}

export class Demo {
  private datos: DatosDemo | null = null
  private cola: Promise<unknown> = Promise.resolve()

  constructor(private readonly d: DependenciasDemo) {}

  private async leer(): Promise<DatosDemo> {
    this.datos ??= await this.d.archivo.leer()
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
    return { ofrecida: d.ofrecida, enCurso: d.enCurso, modelo, modelos }
  }

  private async guardar(d: DatosDemo): Promise<void> {
    this.datos = d
    await this.d.archivo.guardar(d)
    this.d.alCambio(await this.estado())
  }

  /** La ruta del proyecto de la demo en curso, o null. */
  async ruta(): Promise<string | null> {
    return (await this.leer()).enCurso?.ruta ?? null
  }

  /** Ver la demo: guarda el paso 1 sin carpeta (D-269 › 1); el proyecto lo crea la persona. */
  empezar(modelo: string | null): Promise<EstadoDemo> {
    return this.enCola(async () => {
      const { modelos, modelo: recomendado } = elegirModeloDemo(this.d.motor())
      const elegido = modelos.find((m) => m.id === modelo) ?? recomendado
      if (!elegido) throw new Error('No hay una IA con sesión para la demo.')
      this.d.registrar(`Demo: empieza con ${elegido.id}`)
      await this.guardar({
        ofrecida: true,
        enCurso: {
          paso: 1,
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

  /** Terminar o saltar con Quedármelo: el proyecto queda como uno más, con su marca. */
  terminar(): Promise<void> {
    return this.enCola(async () => {
      const d = await this.leer()
      if (d.enCurso) this.d.registrar(`Demo: termina en el paso ${d.enCurso.paso}`)
      await this.guardar({ ofrecida: true, enCurso: null })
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

  /** Empezó un turno en un proyecto. */
  async turno(ruta: string): Promise<void> {
    if ((await this.ruta()) !== ruta) return
    await this.hecho({ tipo: 'turno', ruta })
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
