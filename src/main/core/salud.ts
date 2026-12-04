// La salud de Iridium en el registro (T-184): si el cierre anterior no fue normal, cuánto procesador y memoria usa y
// qué tenía corriendo. Reglas puras; los archivos y las métricas de Electron, en `infra/salud.ts`.

/** La marca de la sesión abierta: se escribe al arrancar, se pone al día en cada latido y se borra al cerrar bien. */
export interface MarcaSesion {
  version: string
  /** ms del arranque. */
  desde: number
  /** ms del último latido. */
  latido: number
  /** Lo último que se vio: el uso y lo que estaba trabajando. */
  ultimo: string
}

/** Un proceso de Electron, como lo da `app.getAppMetrics()` (solo lo que se usa). */
export interface MetricaProceso {
  type: string
  /** % de un núcleo desde la medida anterior. */
  cpu: number
  /** KB en memoria. */
  memoriaKb: number
}

export interface UsoIridium {
  /** % de toda la PC, como lo muestra el Administrador de tareas, sumando los procesos de Electron. */
  cpu: number
  /** % de toda la PC del proceso principal (el que lee los proyectos, git y el motor). */
  cpuPrincipal: number
  memoriaMb: number
  procesos: number
}

/** `metricas` en % de un núcleo, como las da Electron; el resultado, en % de la PC entera (`nucleos`). */
export function resumirUso(metricas: readonly MetricaProceso[], nucleos: number): UsoIridium {
  const n = Math.max(1, nucleos)
  let cpu = 0
  let cpuPrincipal = 0
  let kb = 0
  for (const m of metricas) {
    cpu += m.cpu
    kb += m.memoriaKb
    if (m.type === 'Browser') cpuPrincipal += m.cpu
  }
  return {
    cpu: Math.round(cpu / n),
    cpuPrincipal: Math.round(cpuPrincipal / n),
    memoriaMb: Math.round(kb / 1024),
    procesos: metricas.length,
  }
}

const hora = (ms: number) => {
  const f = new Date(ms)
  const d = (n: number) => String(n).padStart(2, '0')
  return `${d(f.getDate())}/${d(f.getMonth() + 1)} ${d(f.getHours())}:${d(f.getMinutes())}:${d(f.getSeconds())}`
}

export function textoUso(u: UsoIridium, trabajando: readonly string[]): string {
  const ias = trabajando.length === 0 ? 'ninguna IA trabajando' : `trabajando: ${trabajando.join(', ')}`
  return `procesador ${u.cpu} % de la PC (principal ${u.cpuPrincipal} %), ${u.memoriaMb} MB en ${u.procesos} procesos; ${ias}`
}

/** La línea del registro cuando la marca del arranque anterior sigue ahí: Iridium se cerró sin pasar por su cierre. */
export function textoCierreAnterior(m: MarcaSesion): string {
  return (
    `El cierre anterior no fue normal: ${m.version} abierto desde ${hora(m.desde)}, ` +
    `vivo por última vez a las ${hora(m.latido)} (${m.ultimo})`
  )
}

/** Cuántos minutos seguidos de uso alto hacen falta para anotarlo, y cada cuánto se repite como mucho. */
export const UMBRAL_CPU = 40
export const MINUTOS_ALTO = 3
export const REPETIR_ALTO_MIN = 10

/**
 * Lleva la cuenta de los minutos de uso alto. Devuelve true cuando hay que anotarlo: al tercer minuto seguido por
 * encima del umbral, y después como mucho cada diez minutos mientras siga.
 */
export class VigiaUsoAlto {
  private seguidos = 0
  private ultimaVez = Number.NEGATIVE_INFINITY

  medir(cpu: number, minuto: number): boolean {
    if (cpu < UMBRAL_CPU) {
      this.seguidos = 0
      return false
    }
    this.seguidos++
    if (this.seguidos < MINUTOS_ALTO) return false
    if (minuto - this.ultimaVez < REPETIR_ALTO_MIN) return false
    this.ultimaVez = minuto
    return true
  }
}

/**
 * Una lectura que se pide de nuevo mientras corre no se apila: corre una vez más al terminar, con lo último. Con
 * `pausaMs`, esa vez más espera ese tiempo antes de empezar (y junta lo que llegue mientras): con varias IA escribiendo
 * sin parar, la lectura no corre una detrás de otra (T-187).
 */
export function sinApilar<T>(leer: () => Promise<T>, pausaMs = 0): () => Promise<T> {
  let enCurso: Promise<T> | null = null
  let otraVez: Promise<T> | null = null
  return () => {
    // En la pausa ya no corre ninguna, pero la que viene ya está pedida: va con esa.
    if (otraVez) return otraVez
    if (!enCurso) {
      enCurso = leer().finally(() => {
        enCurso = null
      })
      return enCurso
    }
    otraVez = enCurso
      .catch(() => undefined)
      .then(() => (pausaMs > 0 ? new Promise((r) => setTimeout(r, pausaMs)) : undefined))
      .then(() => {
        otraVez = null
        enCurso = leer().finally(() => {
          enCurso = null
        })
        return enCurso
      })
    return otraVez
  }
}
