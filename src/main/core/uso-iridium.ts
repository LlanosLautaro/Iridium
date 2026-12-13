// Iridium sin usar (T-67, D-122 ajustada por Q-167): Actualizar solo reinicia cuando nadie usa Iridium, no la PC. Cuenta
// el teclado y el mouse dentro de su ventana (también la maqueta de Diseño) y el volver a ella; minimizada o detrás de
// otra ventana no recibe nada, así que el rato corre aunque se siga usando la PC para otra cosa.

/** Cuánto sigue contando como «el proyecto que usás» después de tocarlo (D-229 › 4), como VS Code (D-027). */
export const USADO_EN_IRIDIUM_MS = 10 * 60_000

export class UsoDeIridium {
  private ultimo: number
  /** El proyecto abierto en pantalla (null: Inicio, Ideas, Skills…). */
  private abierto: string | null = null
  /** Cuándo se tocó por última vez cada proyecto, con él abierto en pantalla. */
  private readonly usados = new Map<string, number>()

  constructor(ahora = Date.now()) {
    this.ultimo = ahora
  }

  /** Se tocó el teclado o el mouse en su ventana, o se volvió a ella: cuenta también para el proyecto abierto. */
  marcar(ahora = Date.now()): void {
    this.ultimo = ahora
    if (this.abierto) this.usados.set(this.abierto, ahora)
  }

  /** Cambió el proyecto abierto en pantalla (el `abierto` de las preferencias): abrirlo ya es usarlo. */
  abrir(ruta: string | null, ahora = Date.now()): void {
    this.abierto = ruta
    if (ruta) this.usados.set(ruta, ahora)
  }

  /**
   * Si el usuario tocó Iridium con ese proyecto abierto en los últimos 10 minutos: el avance solo no lo toma. Con `desde`
   * (el enjambre, T-258), solo cuenta si lo tocó desde entonces: lanzarlo es decir «tomá todo», y contestar sus
   * preguntas antes de lanzar ya no frena justo lo recién preparado.
   */
  usadoEnIridium(ruta: string, ahora = Date.now(), desde: number | null = null): boolean {
    const cuando = this.usados.get(ruta)
    return cuando !== undefined && ahora - cuando < USADO_EN_IRIDIUM_MS && (desde === null || cuando >= desde)
  }

  segundosSinUsar(ahora = Date.now()): number {
    return Math.max(0, Math.floor((ahora - this.ultimo) / 1000))
  }
}

/** Cuánto vale la marca de «abrir de fondo»: lo que tarda en cerrarse, poner la versión y volver a abrir, con margen. */
const DE_FONDO_MS = 5 * 60_000

/**
 * Si reiniciar con la versión nueva debe abrir minimizada y sin quitarle el foco a nada: se reinició sin estar Iridium
 * al frente (`marca`, cuándo) y hace poco. Una marca vieja (el reinicio no llegó a pasar) no cuenta.
 */
export function abrirDeFondo(marca: number | null, ahora = Date.now()): boolean {
  return marca !== null && ahora - marca >= 0 && ahora - marca < DE_FONDO_MS
}
