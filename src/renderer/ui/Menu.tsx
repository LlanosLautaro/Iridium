// Un menú que se despliega desde un botón (Docs: «En esta página»; la conversación: las anteriores, el modelo, el
// esfuerzo y el contexto; la barra de abajo: el uso). La lista es el Menú (PZ-8), o el menú en lista con `enLista`.
// Se cierra al elegir, al tocar afuera, con Esc o cuando el foco sale con Tab. Con el teclado (Defecto 18): al abrir,
// el foco va a la opción elegida (o a la primera); las flechas, Inicio y Fin recorren las opciones.
import {
  type ReactNode,
  type KeyboardEvent as TeclaReact,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

const OPCIONES = 'button:not(:disabled), a[href]'

/** Las opciones del menú abierto, en orden. */
function opcionesDe(lista: HTMLElement | null): HTMLElement[] {
  return lista ? [...lista.querySelectorAll<HTMLElement>(OPCIONES)] : []
}

/** ¿La lista, abierta hacia la derecha, se sale de lo que se ve? Lo que manda es la caja que se desplaza (o la ventana). */
function seCorta(lista: HTMLElement): boolean {
  // El ancho de verdad y no el del rectángulo: al aparecer, la animación la muestra un poco más chica.
  const fin = lista.getBoundingClientRect().left + lista.offsetWidth
  for (let caja = lista.parentElement; caja; caja = caja.parentElement) {
    if (getComputedStyle(caja).overflowX === 'visible') continue
    return fin > caja.getBoundingClientRect().left + caja.clientLeft + caja.clientWidth
  }
  return fin > document.documentElement.clientWidth
}

export function Menu({
  boton,
  titulo,
  clase,
  claseBoton = 'boton sin-fondo chico',
  enLista = false,
  claseLista,
  deshabilitado,
  alAbrir,
  enfocar,
  children,
}: {
  boton: ReactNode
  titulo: string
  /** Clases del contenedor (`con-menu`, más las que se pasen), para ubicar la lista. */
  clase?: string
  /** Las clases del botón que lo abre: la pieza Botón (`boton sin-fondo chico`, si no se dice otra). */
  claseBoton?: string
  /** El menú en lista (PZ-8): cada opción con título y detalle, como las conversaciones. */
  enLista?: boolean
  /** Más clases de la lista: `arriba`, para abrirla hacia arriba (el + del compositor, PZ-8). */
  claseLista?: string
  deshabilitado?: boolean
  alAbrir?: () => void
  /** Al aparecer, si dice que sí, el foco va a su botón: el menú se volvió a armar después de elegir (el selector de En paralelo). */
  enfocar?: () => boolean
  children: (cerrar: () => void) => ReactNode
}) {
  const [abierto, setAbierto] = useState(false)
  const [aLaIzquierda, setALaIzquierda] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const refBoton = useRef<HTMLButtonElement>(null)
  const lista = useRef<HTMLDivElement>(null)

  /** Cierra; si el foco estaba adentro, vuelve al botón (si no, quedaría en el aire). */
  const cerrar = () => {
    if (ref.current?.contains(document.activeElement)) refBoton.current?.focus()
    setAbierto(false)
  }

  useEffect(() => {
    if (!abierto) return
    const afuera = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setAbierto(false)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // También con el foco afuera (un clic en el borde del menú): ese Esc es del menú, no de lo que está detrás.
      e.preventDefault()
      cerrar()
    }
    document.addEventListener('pointerdown', afuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', afuera)
      document.removeEventListener('keydown', tecla)
    }
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al aparecer.
  useEffect(() => {
    if (enfocar?.()) refBoton.current?.focus()
  }, [])

  // Sin lugar a la derecha (la ficha de un enlace con la ventana angosta), se abre hacia la izquierda: cortada, además
  // hacía correr de costado toda la lista (T-316). Las que se abren hacia arriba ya dicen de qué lado van.
  useLayoutEffect(() => {
    if (!abierto) setALaIzquierda(false)
    else if (lista.current && !claseLista) setALaIzquierda(seCorta(lista.current))
  }, [abierto, claseLista])

  // Al abrir, el foco en la opción elegida o en la primera. Las listas que llegan después (las anteriores) se
  // alcanzan con las flechas.
  useEffect(() => {
    if (!abierto) return
    const ops = opcionesDe(lista.current)
    const elegida = ops.find(
      (o) => o.getAttribute('aria-checked') === 'true' || o.getAttribute('aria-current') === 'true',
    )
    ;(elegida ?? ops[0])?.focus()
  }, [abierto])

  const recorrer = (e: TeclaReact) => {
    const ops = opcionesDe(lista.current)
    if (ops.length === 0) return
    const i = ops.indexOf(document.activeElement as HTMLElement)
    const ir: Record<string, number> = {
      ArrowDown: i < 0 ? 0 : (i + 1) % ops.length,
      ArrowUp: i < 0 ? ops.length - 1 : (i - 1 + ops.length) % ops.length,
      Home: 0,
      End: ops.length - 1,
    }
    if (!(e.key in ir)) return
    e.preventDefault()
    ops[ir[e.key] ?? 0]?.focus()
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: solo mira a dónde va el foco y Esc, para cerrar el menú.
    <div
      ref={ref}
      className={clase ? `con-menu ${clase}` : 'con-menu'}
      onBlur={(e) => {
        // Tab fuera del menú lo cierra; un clic adentro en algo que no toma el foco, no.
        if (abierto && e.relatedTarget && !ref.current?.contains(e.relatedTarget)) setAbierto(false)
      }}
      onKeyDown={(e) => {
        // Esc cierra el menú y nada más: no la ficha o la ventana en la que está.
        if (!abierto || e.key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
        cerrar()
      }}
    >
      <button
        ref={refBoton}
        type="button"
        className={claseBoton}
        aria-haspopup="menu"
        aria-expanded={abierto}
        title={titulo}
        disabled={deshabilitado}
        onClick={() => {
          if (!abierto) alAbrir?.()
          setAbierto(!abierto)
        }}
        onKeyDown={(e) => {
          if (abierto || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
          e.preventDefault()
          alAbrir?.()
          setAbierto(true)
        }}
      >
        {boton}
      </button>
      {abierto && (
        <div
          ref={lista}
          className={['menu abierto', enLista && 'lista-menu', claseLista, aLaIzquierda && 'a-la-izquierda']
            .filter(Boolean)
            .join(' ')}
          role="menu"
          onKeyDown={recorrer}
        >
          {children(cerrar)}
        </div>
      )}
    </div>
  )
}
