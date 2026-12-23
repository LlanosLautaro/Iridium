// En una interfaz propia de una app Electron (`mi-app://`, por ejemplo) no entra la extensión: los `matches` de un
// manifiesto no alcanzan esquemas propios. El ayudante mete el selector en un mundo aislado propio y le da este
// reemplazo de lo poco de `chrome.*` que usa, sobre el puente que deja `preload-marco.cjs`: los pedidos los atiende el
// proceso principal de la app, que habla con Iridium (modulos/revision/diseno-tecnico.md › Ayudante de Electron).
// Tiene que evaluarse antes que el selector: `inyectado.ts` lo importa primero.

interface Puente {
  pedir(p: unknown): Promise<unknown>
  leer(clave: string): Promise<unknown>
  guardar(datos: Record<string, unknown>): Promise<void>
  borrar(clave: string): Promise<void>
  fuente(archivo: string): Promise<Uint8Array<ArrayBuffer> | null>
}

const g = globalThis as unknown as {
  iridiumPuente: Puente
  /**
   * `teclaAparte`: F8 lo atiende el proceso principal (la vista de un plugin de Iridium, D-387) y la página no puede
   * prender el modo comentar con una tecla inventada.
   */
  iridiumOpciones?: { version?: string; proyectoFijo?: string; teclaAparte?: boolean }
  iridiumFuente?: (archivo: string) => Promise<BufferSource>
  iridiumApagar?: () => void
  iridiumPrender?: () => void
  iridiumAlternar?: () => void
  /** En un plugin de Iridium: las listas de quien escucha antes que la página (`mundo-comentar.ts`). */
  iridiumPrimero?: Record<string, ((e: Event) => void)[]>
}
const puente = g.iridiumPuente
// Los oyentes del selector en la ventana van a las listas que ya escuchaban antes que la página. Este `window` es el del
// mundo aislado: el de la página no cambia.
const primero = g.iridiumPrimero
if (primero) {
  const sumar = window.addEventListener.bind(window) as (...a: unknown[]) => void
  window.addEventListener = ((tipo: string, f: (e: Event) => void, o?: unknown) => {
    const lista = Object.hasOwn(primero, tipo) ? primero[tipo] : undefined
    if (lista) lista.push(f)
    else sumar(tipo, f, o)
  }) as typeof window.addEventListener
}
const oyentes: ((mensaje: unknown) => unknown)[] = []
let apagada = false

const reemplazo = {
  runtime: {
    sendMessage: (mensaje: unknown) => puente.pedir(mensaje),
    getURL: (ruta: string) => ruta,
    getManifest: () => ({ version: g.iridiumOpciones?.version ?? '' }),
    onMessage: { addListener: (f: (mensaje: unknown) => unknown) => void oyentes.push(f) },
  },
  storage: {
    local: {
      get: async (clave: string) => ({ [clave]: await puente.leer(clave) }),
      set: (datos: Record<string, unknown>) => puente.guardar(datos),
      remove: (clave: string) => puente.borrar(clave),
    },
  },
}
Object.defineProperty(globalThis, 'chrome', { value: reemplazo, configurable: true, writable: true })

g.iridiumFuente = async (archivo) => {
  const datos = await puente.fuente(archivo)
  if (!datos) throw new Error('sin la letra')
  return datos
}

// Apagada desde la app: F8 deja de hacer algo (este oyente va antes que el del selector) y se sale del modo comentar.
window.addEventListener(
  'keydown',
  (e) => {
    if ((apagada || g.iridiumOpciones?.teclaAparte) && e.key === 'F8') e.stopImmediatePropagation()
  },
  true,
)
g.iridiumApagar = () => {
  apagada = true
  for (const f of oyentes) f({ tipo: 'salir' })
}
g.iridiumPrender = () => {
  apagada = false
}
g.iridiumAlternar = () => {
  for (const f of oyentes) f({ tipo: 'alternar' })
}
