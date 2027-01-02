// La actualización automática (frente Abrir, AB-I2, D-156 › 5 a 8; `modulos/abrir/diseno-tecnico.md` › Procesos
// centrales): cada minuto, y al terminar un turno de la IA, mira los proyectos que marcan `ejecutar · escritorio` y
// `armar` y arma solo, de a uno y sin IA, el que tiene commits que su app no tiene, está cerrada y nadie trabaja en él.
// La que se usa instalada (`armar · abierta`) se arma en una copia aparte con el último commit, sin esperar a la IA ni a
// lo que esté a medio cambiar (T-238); si ahí falla, ese commit se intenta en la carpeta del proyecto, como antes.
import { join, normalize } from 'node:path'
import type { ActualizacionProyecto } from '../../compartido/puente'
import {
  armaConLaAppAbierta,
  armadoSupuesto,
  esEspera,
  type PorQueNoArma,
  porQueNoArma,
  puedeArmarse,
  QUE_ESPERA,
  scriptQueArma,
  scriptQueEjecuta,
} from '../core/abrir'
import type { ScriptLeido } from '../core/visor/scripts'
import type { ArchivoArmados, ArmadoProyecto, UltimoArmado } from '../infra/armados'
import { rutaDelProyecto, rutaDeScript } from './visor'

/** Cada cuánto se mira (D-156 › 7): tres comandos de git cortos y un intento de abrir el `.exe` por proyecto. */
const CADA_MS = 60_000
/** Mientras arma, cada cuánto se mira si terminó (solo su marca de fin). */
const ARMANDO_CADA_MS = 3_000
/** Con Iridium abierta, un armado se corta a los 10 minutos (D-156 › 6). */
export const LIMITE_ARMADO_MS = 10 * 60_000
/** En la copia aparte, 30 (T-302): la primera vez arma todo de cero, y lo ya armado queda para la siguiente. */
export const LIMITE_EN_COPIA_MS = 30 * 60_000
/**
 * Entre dos miradas, lo más que cuenta para el límite: un salto más largo es la PC dormida (o Iridium cerrada), y el
 * armado no corrió en ese rato (paso 8).
 */
const SALTO_MAXIMO_MS = 60_000
/** Un proceso que arrancó más de esto después de anotado el armado es otro con el mismo número. */
const HOLGURA_INICIO_MS = 5_000
const SE_CORTO = 'El armado se cortó antes de terminar.'

export type ResultadoArmado = UltimoArmado['resultado']

/** Lo que hace falta para armar un proyecto: su `.exe`, el comando y dónde corre. */
export interface PlanArmado {
  exe: string
  comando: string
  cwd: string
  /** Sigue la receta de la actualización sola (`armar · abierta`, T-193): se arma aunque la app esté abierta. */
  conLaAppAbierta: boolean
  /** Lo que git ignora y hace falta para armar (`**Necesita:**`, T-302), relativo a la raíz: va a la copia aparte. */
  necesita: string[]
}

/** El `.exe` (del proyecto o instalado fuera, D-158) y el comando de armar de un proyecto, según las marcas de su `scripts.md`; null si no se arma solo. */
export function planDeArmado(
  ruta: string,
  scripts: readonly ScriptLeido[],
  env: NodeJS.ProcessEnv = process.env,
): PlanArmado | null {
  if (!puedeArmarse(scripts)) return null
  const exe = rutaDeScript(ruta, scriptQueEjecuta(scripts)?.script.valor ?? '', env)
  const armar = scriptQueArma(scripts)
  if (exe === null || !armar) return null
  const carpeta = armar.carpeta === null ? '' : rutaDelProyecto(armar.carpeta)
  if (carpeta === null) return null
  return {
    exe,
    comando: armar.valor.trim(),
    cwd: carpeta === '' ? ruta : join(ruta, ...carpeta.split('/')),
    conLaAppAbierta: armaConLaAppAbierta(scripts),
    necesita: armar.necesita.map((r) => rutaDelProyecto(r)).filter((r): r is string => !!r),
  }
}

export interface DependenciasArmados {
  /** Las carpetas de los proyectos. */
  proyectos(): Promise<string[]>
  /** Los scripts de `docs/scripts.md`; null si no hay. */
  scripts(ruta: string): Promise<ScriptLeido[] | null>
  git(ruta: string): Promise<{ commit: string; fecha: number; limpio: boolean } | null>
  /** Si entre esos commits solo cambió `docs/`: no hay nada que armar (T-435). Sin esto, siempre lo hay. */
  soloDocs?(ruta: string, desde: string, hasta: string): Promise<boolean>
  /** Una sesión de Iridium en marcha en el proyecto, o su conversación usada en VS Code hace poco. */
  iaTrabajando(ruta: string): Promise<boolean>
  /** Los proyectos con la actualización apagada (D-154). */
  apagados(): Promise<readonly string[]>
  archivo: ArchivoArmados
  /** La carpeta del log y la marca de fin del proyecto. */
  carpeta(ruta: string): string
  lanzar(carpeta: string, comando: string, cwd: string): Promise<number>
  /**
   * Deja el `commit` del proyecto en una copia aparte y devuelve dónde corre ahí el armado (`cwd` es dónde corre en el
   * proyecto; `necesita`, lo que git ignora y hay que llevar). Sin esto, todo se arma en la carpeta del proyecto.
   */
  copia?(ruta: string, commit: string, cwd: string, necesita: readonly string[]): Promise<string>
  fin(carpeta: string): Promise<'ok' | 'falla' | null>
  vivo(pid: number): boolean
  /** Cuándo arrancó ese proceso (ms), o null si no se sabe: para no confundir el armado con otro programa. */
  inicio?(pid: number): Promise<number | null>
  cortar(pid: number): Promise<void>
  abierta(exe: string): Promise<boolean>
  fechaExe(exe: string): Promise<number | null>
  ahora(): number
  /** La carpeta del código de Iridium: tiene su propio armado (D-122). */
  excluida: string | null
  alCambio(estados: Record<string, ActualizacionProyecto>): void
  /** Terminó un armado: el aviso al volver cuenta los que pasaron sin el usuario (T-86). */
  alTerminar?(ruta: string, ultimo: UltimoArmado): void
  registrar(texto: string): void
  limiteMs?: number
  /** El usuario tiene la PC para probar, o la espera (T-472): nada se arma solo. Lo que él pide a mano, sí. */
  usuarioPrueba?(): boolean
}

/** El commit con que falló el último armado (y no se vuelve a intentar), o null. El de la copia se intenta en el proyecto. */
function fallado(u: UltimoArmado | null): string | null {
  return u?.resultado === 'falla' && !u.reintentar && !u.enCopia ? u.commit : null
}

/** Si ese commit ya falló en la copia: va en la carpeta del proyecto (T-238). */
function falloEnCopia(u: UltimoArmado | null, commit: string | null): boolean {
  return u?.resultado === 'falla' && u.enCopia === true && u.commit === commit
}

function igual(a: string, b: string): boolean {
  return normalize(a).toLowerCase() === normalize(b).toLowerCase()
}

export class VigiaArmados {
  private reloj: ReturnType<typeof setTimeout> | null = null
  private mirando: Promise<void> | null = null
  private otraVez = false
  private estados: Record<string, ActualizacionProyecto> = {}
  /** Actualizar ahora y Armar ahora: se arman aunque no toque, en orden. */
  private pedidos: string[] = []
  private esperando = new Map<string, ((r: ResultadoArmado) => void)[]>()
  private cerrado = false
  /** Los armados (por su proceso) que se sabe que son nuestros: lanzados o comprobados en esta sesión. */
  private propios = new Set<number>()
  /** El tiempo que corrió cada armado con Iridium mirando: la última mirada y lo acumulado. */
  private corrido = new Map<number, { ultima: number; ms: number }>()
  /** Lo último anotado en el registro de lo que espera cada proyecto (T-238): se anota solo cuando cambia. */
  private esperas = new Map<string, PorQueNoArma | null>()

  /** Los que se arman ahora, desde que se empiezan a preparar. */
  private marchan = new Map<string, number>()

  constructor(private readonly d: DependenciasArmados) {}

  /** Lo que se arma ahora: cuánto falta para que la PC sea del usuario (T-472). */
  enMarcha(): { ruta: string; desde: number }[] {
    return [...this.marchan].map(([ruta, desde]) => ({ ruta, desde }))
  }

  /** Mira ya y después cada minuto (cada pocos segundos mientras arma). */
  vigilar(): void {
    this.cerrado = false
    void this.mirar()
  }

  cerrar(): void {
    this.cerrado = true
    if (this.reloj) clearTimeout(this.reloj)
    this.reloj = null
  }

  ultimos(): Record<string, ActualizacionProyecto> {
    return this.estados
  }

  /** Terminó un turno de la IA en ese proyecto: suele haber un commit nuevo (D-156 › 7). */
  alTerminarTurno(ruta: string): void {
    if (this.estados[ruta]) void this.mirar()
  }

  /** Si ese proyecto se está armando ahora. */
  armando(ruta: string): boolean {
    return this.estados[ruta]?.armando != null
  }

  /** Cómo termina el armado en curso de ese proyecto (Ejecutar mientras se arma, AB-2). */
  esperar(ruta: string): Promise<ResultadoArmado> {
    return new Promise((listo) => this.esperando.set(ruta, [...(this.esperando.get(ruta) ?? []), listo]))
  }

  /**
   * Actualizar ahora (AB-4) y Armar ahora (AB-2): lo arma aunque esté apagada, al día o haya fallado con ese commit.
   * Si otro se está armando, espera su turno. Devuelve cómo termina.
   */
  armarYa(ruta: string): Promise<ResultadoArmado> {
    const fin = this.esperar(ruta)
    if (!this.pedidos.includes(ruta) && !this.armando(ruta)) this.pedidos.push(ruta)
    void this.mirar()
    return fin
  }

  /** Una vuelta: cierra el armado que terminó y, si nadie arma, empieza el que toca. */
  mirar(): Promise<void> {
    if (this.mirando) {
      this.otraVez = true
      return this.mirando
    }
    this.mirando = this.vuelta()
      .catch((e) =>
        this.d.registrar(`Abrir: no se pudo mirar los armados — ${e instanceof Error ? e.message : e}`),
      )
      .finally(() => {
        this.mirando = null
        if (this.otraVez) {
          this.otraVez = false
          void this.mirar()
        } else this.programar()
      })
    return this.mirando
  }

  private programar(): void {
    if (this.cerrado) return
    if (this.reloj) clearTimeout(this.reloj)
    const armando = Object.values(this.estados).some((e) => e.armando !== null)
    this.reloj = setTimeout(() => void this.mirar(), armando ? ARMANDO_CADA_MS : CADA_MS)
  }

  private async vuelta(): Promise<void> {
    const apagados = await this.d.apagados()
    const planes = new Map<string, PlanArmado>()
    for (const ruta of await this.d.proyectos()) {
      if (this.d.excluida && igual(ruta, this.d.excluida)) continue
      const scripts = await this.d.scripts(ruta)
      const plan = scripts ? planDeArmado(ruta, scripts) : null
      if (plan) planes.set(ruta, plan)
    }
    this.pedidos = this.pedidos.filter((r) => planes.has(r))
    for (const r of this.marchan.keys()) if (!planes.has(r)) this.marchan.delete(r)

    const commits = new Map<string, string | null>()
    let alguno = false
    for (const [ruta, plan] of planes) {
      let anotado = await this.d.archivo.de(ruta)
      if (anotado.enCurso) anotado = await this.revisarEnCurso(ruta, plan, anotado)
      if (anotado.enCurso) {
        alguno = true
        this.marchan.set(ruta, this.marchan.get(ruta) ?? anotado.enCurso.desde)
      } else if (anotado.ultimo?.resultado === 'lista' && !(await this.d.abierta(plan.exe)))
        // La cerraron: la app puso la versión nueva al cerrarse (la receta, T-193).
        await this.d.archivo.cambiar(ruta, { ultimo: { ...anotado.ultimo, resultado: 'ok' } })
    }

    // De a uno (D-156 › 5): primero lo pedido a mano, después lo que toca solo.
    const situaciones = new Map<string, Parameters<typeof porQueNoArma>[0]>()
    for (const [ruta, plan] of planes) {
      const git = await this.d.git(ruta)
      let anotado = await this.d.archivo.de(ruta)
      if (anotado.commit === null && anotado.ultimo === null && git) {
        const supuesto = armadoSupuesto(git.commit, git.fecha, await this.d.fechaExe(plan.exe))
        if (supuesto) anotado = await this.d.archivo.cambiar(ruta, { commit: supuesto })
      }
      const commit = git ? await this.commitQueCuenta(ruta, git.commit, anotado) : null
      commits.set(ruta, commit)
      if (alguno || anotado.enCurso) continue
      situaciones.set(ruta, {
        enCopia: plan.conLaAppAbierta && !!this.d.copia && !falloEnCopia(anotado.ultimo, commit),
        commit,
        armado: anotado.commit,
        limpio: git?.limpio ?? false,
        prendida: !apagados.some((a) => igual(a, ruta)),
        fallo: fallado(anotado.ultimo),
        // Lo más lento al final: solo si lo demás deja armar.
        iaTrabajando: false,
        abierta: false,
        armaAbierta: plan.conLaAppAbierta,
      })
    }
    if (!alguno) {
      const pedido = this.pedidos.find((r) => situaciones.has(r))
      const elegido = pedido ?? (await this.elegir(situaciones, planes))
      // Se mira justo antes de empezar: elegir tarda, y la pudo pedir en el medio.
      if (elegido && !pedido && this.d.usuarioPrueba?.()) this.anotarEspera(elegido, 'usuario')
      else if (elegido) {
        const plan = planes.get(elegido)
        // Lo pedido a mano (Ejecutar, Actualizar ahora) se arma en el proyecto, con lo que tenga.
        const enCopia = !pedido && situaciones.get(elegido)?.enCopia === true
        if (plan) await this.lanzar(elegido, plan, commits.get(elegido) ?? null, enCopia)
        this.pedidos = this.pedidos.filter((r) => r !== elegido)
      }
    }
    await this.publicar(planes, commits, apagados)
  }

  /**
   * El commit a comparar con el armado: el último o, si desde el que se armó (o el que falló) solo cambió `docs/`, ese
   * mismo. Guardar una idea no vuelve a armar una app.
   */
  private async commitQueCuenta(ruta: string, commit: string, a: ArmadoProyecto): Promise<string> {
    for (const antes of [fallado(a.ultimo), a.commit])
      if (antes && antes !== commit && (await this.d.soloDocs?.(ruta, antes, commit))) return antes
    return commit
  }

  private async elegir(
    situaciones: Map<string, Parameters<typeof porQueNoArma>[0]>,
    planes: Map<string, PlanArmado>,
  ): Promise<string | null> {
    let elegido: string | null = null
    for (const [ruta, s] of situaciones) {
      const plan = planes.get(ruta)
      if (!plan) continue
      let espera = porQueNoArma(s)
      if (espera === null && elegido === null) {
        espera = porQueNoArma({
          ...s,
          // En la copia no importa si la IA trabaja (T-238).
          iaTrabajando: s.enCopia ? false : await this.d.iaTrabajando(ruta),
          // La que se arma abierta no necesita mirarlo (T-193).
          abierta: plan.conLaAppAbierta ? false : await this.d.abierta(plan.exe),
        })
        if (espera === null) elegido = ruta
      }
      if (espera !== null || elegido === ruta) this.anotarEspera(ruta, espera)
    }
    return elegido
  }

  /** En el registro, qué frena el armado de un proyecto con commits sin armar, cuando cambia (T-238). */
  private anotarEspera(ruta: string, espera: PorQueNoArma | null): void {
    const antes = this.esperas.get(ruta)
    this.esperas.set(ruta, espera)
    if (antes === espera || espera === 'al-dia' || espera === 'sin-git') return
    if (espera === null) {
      if (antes) this.d.registrar(`Abrir: ${ruta} ya no espera (${QUE_ESPERA[antes]})`)
      return
    }
    this.d.registrar(`Abrir: ${ruta} tiene commits sin armar y ${QUE_ESPERA[espera]}`)
  }

  private async lanzar(
    ruta: string,
    plan: PlanArmado,
    commit: string | null,
    enCopia = false,
  ): Promise<void> {
    this.marchan.set(ruta, this.d.ahora())
    const carpeta = this.d.carpeta(ruta)
    const enLaCopia = enCopia && commit !== null && this.d.copia ? this.d.copia.bind(this.d) : null
    try {
      const cwd = enLaCopia && commit ? await enLaCopia(ruta, commit, plan.cwd, plan.necesita) : plan.cwd
      const pid = await this.d.lanzar(carpeta, plan.comando, cwd)
      const desde = this.d.ahora()
      this.propios.add(pid)
      this.corrido.set(pid, { ultima: desde, ms: 0 })
      await this.d.archivo.cambiar(ruta, {
        enCurso: { pid, desde, commit, ...(enLaCopia ? { enCopia: true } : {}) },
      })
      this.d.registrar(
        `Abrir: arma ${ruta} (${commit?.slice(0, 7) ?? 'sin commit'})${enLaCopia ? ' en una copia aparte' : ''}`,
      )
    } catch (e) {
      const motivo = e instanceof Error ? e.message : String(e)
      await this.terminar(
        ruta,
        commit,
        'falla',
        enLaCopia
          ? `No se pudo preparar la copia aparte: ${motivo}. Se arma en la carpeta del proyecto.`
          : `No se pudo empezar a armar: ${motivo}`,
        undefined,
        enLaCopia !== null,
      )
    }
  }

  private async revisarEnCurso(ruta: string, plan: PlanArmado, a: ArmadoProyecto): Promise<ArmadoProyecto> {
    const en = a.enCurso
    if (!en) return a
    const fin = await this.d.fin(this.d.carpeta(ruta))
    if (fin === 'ok') {
      // Con la app abierta, la que sigue la receta dejó la versión nueva lista: entra al cerrarla (T-193).
      if (plan.conLaAppAbierta && (await this.d.abierta(plan.exe)))
        return this.terminar(ruta, en.commit, 'lista')
      return this.terminar(ruta, en.commit, 'ok')
    }
    if (fin === 'falla') {
      // No pudo reemplazar el `.exe` porque la abriste por fuera: se reintenta al cerrarla (D-156 › 8). La que sigue la
      // receta no lo toca abierta: si falla, es una falla (T-193).
      if (!plan.conLaAppAbierta && (await this.d.abierta(plan.exe)))
        return this.terminar(ruta, en.commit, 'ocupada', 'La app estaba abierta.')
      if (en.enCopia)
        return this.terminar(
          ruta,
          en.commit,
          'falla',
          'En la copia aparte el script de armar terminó con error: se arma en la carpeta del proyecto.',
          undefined,
          true,
        )
      return this.terminar(ruta, en.commit, 'falla', 'El script de armar terminó con error.')
    }
    if (!this.d.vivo(en.pid) || !(await this.esElArmado(en.pid, en.desde))) {
      // Se cortó sin culpa del script (la PC se apagó a mitad): se intenta otra vez, una sola con ese commit.
      const yaSeCorto = a.ultimo?.reintentar === true && a.ultimo.commit === en.commit
      return yaSeCorto
        ? this.terminar(ruta, en.commit, 'falla', SE_CORTO, undefined, en.enCopia)
        : this.terminar(ruta, en.commit, 'falla', `${SE_CORTO} Se vuelve a intentar.`, true, en.enCopia)
    }
    const limite = this.d.limiteMs ?? (en.enCopia ? LIMITE_EN_COPIA_MS : LIMITE_ARMADO_MS)
    if (this.corrio(en.pid) > limite) {
      await this.d.cortar(en.pid)
      return this.terminar(
        ruta,
        en.commit,
        'falla',
        `Tardó más de ${en.enCopia ? 30 : 10} minutos y se cortó.`,
        undefined,
        en.enCopia,
      )
    }
    return a
  }

  /**
   * Si ese proceso es el armado y no otro programa con el mismo número (después de reiniciar la PC): uno lanzado en
   * esta sesión lo es; uno anotado de antes, si arrancó antes de anotarlo. Sin saberlo, se lo da por bueno.
   */
  private async esElArmado(pid: number, desde: number): Promise<boolean> {
    if (this.propios.has(pid) || !this.d.inicio) return true
    const inicio = await this.d.inicio(pid)
    if (inicio !== null && inicio > desde + HOLGURA_INICIO_MS) return false
    this.propios.add(pid)
    return true
  }

  /** Cuánto corrió el armado con Iridium mirando: lo de la PC dormida o Iridium cerrada no cuenta. */
  private corrio(pid: number): number {
    const ahora = this.d.ahora()
    const c = this.corrido.get(pid) ?? { ultima: ahora, ms: 0 }
    c.ms += Math.min(Math.max(ahora - c.ultima, 0), SALTO_MAXIMO_MS)
    c.ultima = ahora
    this.corrido.set(pid, c)
    return c.ms
  }

  private async terminar(
    ruta: string,
    commit: string | null,
    resultado: ResultadoArmado,
    motivo?: string,
    reintentar?: true,
    enCopia?: boolean,
  ): Promise<ArmadoProyecto> {
    const ultimo: UltimoArmado = {
      cuando: this.d.ahora(),
      commit,
      resultado,
      ...(motivo ? { motivo } : {}),
      ...(reintentar ? { reintentar } : {}),
      ...(enCopia ? { enCopia } : {}),
    }
    const en = (await this.d.archivo.de(ruta)).enCurso
    if (en) {
      this.corrido.delete(en.pid)
      this.propios.delete(en.pid)
    }
    const cambio: Partial<ArmadoProyecto> = { enCurso: null, ultimo }
    if (resultado === 'ok' || resultado === 'lista') cambio.commit = commit
    const nuevo = await this.d.archivo.cambiar(ruta, cambio)
    this.marchan.delete(ruta)
    this.d.registrar(`Abrir: ${ruta} terminó de armar: ${resultado}${motivo ? ` — ${motivo}` : ''}`)
    this.d.alTerminar?.(ruta, ultimo)
    const esperan = this.esperando.get(ruta) ?? []
    this.esperando.delete(ruta)
    for (const listo of esperan) listo(resultado)
    // Terminó uno: el siguiente no espera al próximo minuto.
    this.otraVez = true
    return nuevo
  }

  private async publicar(
    planes: Map<string, PlanArmado>,
    commits: Map<string, string | null>,
    apagados: readonly string[],
  ): Promise<void> {
    const estados: Record<string, ActualizacionProyecto> = {}
    for (const [ruta, plan] of planes) {
      const a = await this.d.archivo.de(ruta)
      const commit = commits.get(ruta) ?? null
      const fallo =
        a.enCurso === null &&
        a.ultimo?.resultado === 'falla' &&
        !a.ultimo.reintentar &&
        !a.ultimo.enCopia &&
        a.ultimo.commit === commit
      const espera = this.esperas.get(ruta)
      estados[ruta] = {
        prendida: !apagados.some((x) => igual(x, ruta)),
        armando: a.enCurso?.desde ?? null,
        ultimo: a.ultimo
          ? { cuando: a.ultimo.cuando, resultado: a.ultimo.resultado, motivo: a.ultimo.motivo ?? null }
          : null,
        fallo,
        conLaAppAbierta: plan.conLaAppAbierta,
        lista: a.enCurso === null && a.ultimo?.resultado === 'lista',
        espera:
          a.enCurso === null && !fallo && commit !== null && a.commit !== commit && esEspera(espera)
            ? espera
            : null,
      }
    }
    // Lo pedido a un proyecto que ya no se arma solo (se borró la marca) no queda esperando.
    for (const [ruta, esperan] of this.esperando)
      if (!planes.has(ruta)) {
        this.esperando.delete(ruta)
        for (const listo of esperan) listo('falla')
      }
    if (JSON.stringify(estados) === JSON.stringify(this.estados)) return
    this.estados = estados
    this.d.alCambio(estados)
  }
}
