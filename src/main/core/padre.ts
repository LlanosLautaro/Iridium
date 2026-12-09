// Una app abierta por una prueba o una herramienta se cierra sola si quien la abrió ya no está (D-322). Sin esto, una
// prueba cortada a la mitad (se venció el tiempo de la terminal, se cerró la conversación) dejaba el Iridium de prueba
// abierto, escondido y gastando procesador hasta que alguien lo encontraba.

/**
 * Los procesos que hay que vigilar; ninguno si esta app no es de una prueba. Lanzada por Playwright, que es como la
 * abren las pruebas y las herramientas de `tools/`, el que la lanzó (en Windows, un `cmd` intermedio); y el que diga
 * `IRIDIUM_PADRE` (un número: la tanda de pruebas pone el suyo, por si el intermedio sigue vivo sin ella; `no` apaga
 * todo). La app de uso diario nunca: quien la abre (el acceso directo, el instalador) se va enseguida.
 */
export function padresQueVigilar(
  variable: string | undefined,
  lanzadaPorPruebas: boolean,
  ppid: number,
): number[] {
  const dicho = variable?.trim()
  if (dicho === 'no') return []
  const valido = (n: number) => Number.isInteger(n) && n > 0
  const padres = new Set<number>()
  if (lanzadaPorPruebas && valido(ppid)) padres.add(ppid)
  if (dicho && valido(Number(dicho))) padres.add(Number(dicho))
  return [...padres]
}

/**
 * Mira cada tanto si los procesos siguen; la primera vez que falta alguno, avisa una sola vez con cuál y deja de
 * mirar. Devuelve cómo dejar de mirar.
 */
export function vigilarPadres(
  pids: number[],
  vive: (pid: number) => boolean,
  alMorir: (pid: number) => void,
  cadaMs = 2000,
): () => void {
  if (pids.length === 0) return () => {}
  const reloj = setInterval(() => {
    const falta = pids.find((pid) => !vive(pid))
    if (falta === undefined) return
    clearInterval(reloj)
    alMorir(falta)
  }, cadaMs)
  // No sostiene abierto un proceso que ya terminó todo lo demás.
  reloj.unref?.()
  return () => clearInterval(reloj)
}

/** Si un proceso existe: mandarle la señal 0 no le hace nada y falla si no está. Sin permiso para tocarlo, existe. */
export function procesoVive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM'
  }
}
