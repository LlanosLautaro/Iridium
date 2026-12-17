// La cabecera de una sección (04-ux.md › W-9, A-8), con la Cabecera de sección (PZ-9) de las piezas: la misma en todas.
// Título y cuenta a la izquierda, la ruta en gris, una o dos acciones a la derecha y, debajo, los Filtros (PZ-6) con su
// cuenta. Vacía, debajo, una línea de para qué es la sección con su acción principal.
import { type ReactNode, useCallback, useEffect, useRef, useState, type WheelEvent } from 'react'

export type Filtro = {
  clave: string
  nombre: string
  n?: number
  titulo?: string
  /** La marca de la guía de la sección (`data-demo`, T-216). */
  demo?: string
}

/** Los filtros de una sección (PZ-6): el elegido, subrayado (W-9). */
export function Filtros({
  filtros,
  elegido,
  elegir,
  etiqueta,
  enLinea = false,
  demo,
}: {
  filtros: readonly Filtro[]
  elegido: string
  elegir: (clave: string) => void
  /** Para el lector de pantalla: «Filtrar por frente». */
  etiqueta: string
  /** Muchos filtros (la Bandeja con varios frentes, T-266): en un renglón que se desplaza de costado, con el elegido a la vista. */
  enLinea?: boolean
  /** La marca de la guía de la sección (`data-demo`, T-216). */
  demo?: string
}) {
  const grupo = useRef<HTMLFieldSetElement>(null)
  // El lado con más filtros escondidos se desvanece: un filtro cortado no parece un error.
  const [mas, setMas] = useState({ izq: false, der: false })
  const medir = useCallback(() => {
    const el = grupo.current
    if (!el) return
    const izq = el.scrollLeft > 1
    const der = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setMas((m) => (m.izq === izq && m.der === der ? m : { izq, der }))
  }, [])
  const posicion = filtros.findIndex((f) => f.clave === elegido)
  // El elegido, a la vista: al abrir y al cambiar (también si lo cambia otro, como volver a Todos).
  useEffect(() => {
    if (!enLinea) return
    grupo.current?.children[posicion]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    medir()
  }, [enLinea, posicion, medir])
  useEffect(() => {
    if (!enLinea || !grupo.current) return
    const obs = new ResizeObserver(medir)
    obs.observe(grupo.current)
    return () => obs.disconnect()
  }, [enLinea, medir])
  // Sin barra a la vista: la rueda del mouse los corre de costado, como las pestañas de las consolas.
  const rueda = (e: WheelEvent<HTMLFieldSetElement>) => {
    const el = grupo.current
    if (!el || e.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
    el.scrollLeft += e.deltaY
  }
  return (
    <fieldset
      ref={grupo}
      className={
        enLinea
          ? `grupo-filtros en-linea${mas.izq ? ' mas-izq' : ''}${mas.der ? ' mas-der' : ''}`
          : 'grupo-filtros'
      }
      aria-label={etiqueta}
      data-demo={demo}
      onWheel={enLinea ? rueda : undefined}
      onScroll={enLinea ? medir : undefined}
    >
      {filtros.map((f) => (
        <button
          key={f.clave}
          type="button"
          className={f.clave === elegido ? 'filtro elegido' : 'filtro'}
          aria-pressed={f.clave === elegido}
          title={f.titulo}
          data-demo={f.demo}
          onClick={() => elegir(f.clave)}
        >
          {f.nombre}
          {f.n !== undefined && (
            <>
              {' '}
              <span className="cuenta">{f.n}</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  )
}

export function Cabecera({
  titulo,
  cuenta,
  sub,
  icono,
  acciones,
  filtros,
  vacia,
  nivel = 2,
}: {
  titulo: string
  /** Un número en mono gris, o la pieza Cuenta de la bandeja. */
  cuenta?: ReactNode
  /** Un dato que acompaña al título, en gris (el hito, la carpeta de proyectos). */
  sub?: ReactNode
  icono?: ReactNode
  acciones?: ReactNode
  /** La segunda fila: los filtros (y, a la derecha, un menú como «Frente ▾»). */
  filtros?: ReactNode
  /** Sin contenido: para qué es la sección y su acción principal. */
  vacia?: ReactNode
  /** h1 en el inicio, h2 dentro de un proyecto (debajo de su nombre). */
  nivel?: 1 | 2
}) {
  // La pieza escribe el título como h1; dentro de un proyecto (debajo de su nombre) se lee como de segundo nivel.
  return (
    <>
      <header className="cabecera">
        <div className="fila-cab">
          {icono}
          <h1 title={titulo} aria-level={nivel === 1 ? undefined : 2}>
            {titulo}
            {typeof cuenta === 'number' ? <span className="cuenta">{cuenta}</span> : cuenta}
          </h1>
          {sub && <span className="ruta">{sub}</span>}
          {acciones && <span className="acciones-cab">{acciones}</span>}
        </div>
        {filtros && <div className="filtros">{filtros}</div>}
      </header>
      {vacia && <p className="cab-vacia">{vacia}</p>}
    </>
  )
}
