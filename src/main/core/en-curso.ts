// Lo que Iridium está leyendo o haciendo en este momento, por nombre (T-455): cuando la memoria sube mucho, el registro
// dice qué había en marcha, cuántas veces a la vez y desde cuándo. Solo cuenta: no guarda nada de lo leído.

export class EnCurso {
  private readonly vivos = new Map<string, number[]>()

  constructor(private readonly ahora: () => number = Date.now) {}

  /** Corre `f` y la cuenta como en marcha con ese nombre hasta que termina, bien o mal. */
  async llevar<T>(nombre: string, f: () => Promise<T> | T): Promise<T> {
    const desde = this.ahora()
    const lista = this.vivos.get(nombre) ?? []
    lista.push(desde)
    this.vivos.set(nombre, lista)
    try {
      return await f()
    } finally {
      lista.splice(lista.indexOf(desde), 1)
      if (lista.length === 0) this.vivos.delete(nombre)
    }
  }

  /** «preguntas de Alfa ×12 (38 s), documentos de Beta (2 s)»: lo más repetido primero; vacío si no hay nada. */
  texto(maximo = 8): string {
    const t = this.ahora()
    const filas = [...this.vivos].sort(
      (a, b) => b[1].length - a[1].length || Math.min(...a[1]) - Math.min(...b[1]),
    )
    const partes = filas.slice(0, maximo).map(([nombre, desde]) => {
      const s = Math.round((t - Math.min(...desde)) / 1000)
      return `${nombre}${desde.length > 1 ? ` ×${desde.length}` : ''} (${s} s)`
    })
    if (filas.length > maximo) partes.push(`y ${filas.length - maximo} más`)
    return partes.join(', ')
  }
}

/** Las cuentas de todo Iridium. */
export const enCurso = new EnCurso()
