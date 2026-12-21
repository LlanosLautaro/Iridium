// Las secciones de Diseño › Pantallas (T-293): la lista a la izquierda con la cuenta de cada una (tocar una la
// despliega y salta ahí), el título de cada grupo pliega y despliega, y la elegida es la que se está mirando. Lo plegado
// se recuerda por proyecto mientras Iridium está abierto (no va a disco: es de un rato). Con una sola sección no hay
// lista: no ayuda a nada.
import { useCallback, useEffect, useRef, useState } from 'react'

/** Lo plegado de cada proyecto, mientras Iridium está abierto. */
const recordadas = new Map<string, ReadonlySet<string>>()

/** Las secciones plegadas de un proyecto. */
export function usePlegadas(ruta: string) {
  const [plegadas, setPlegadas] = useState<ReadonlySet<string>>(() => recordadas.get(ruta) ?? new Set())
  useEffect(() => setPlegadas(recordadas.get(ruta) ?? new Set()), [ruta])
  const guardar = useCallback(
    (nuevas: ReadonlySet<string>) => {
      recordadas.set(ruta, nuevas)
      setPlegadas(nuevas)
    },
    [ruta],
  )
  const alternar = useCallback(
    (seccion: string) => {
      const n = new Set(plegadas)
      if (n.has(seccion)) n.delete(seccion)
      else n.add(seccion)
      guardar(n)
    },
    [plegadas, guardar],
  )
  const desplegar = useCallback(
    (seccion: string) => {
      if (!plegadas.has(seccion)) return
      const n = new Set(plegadas)
      n.delete(seccion)
      guardar(n)
    },
    [plegadas, guardar],
  )
  return { plegadas, alternar, desplegar }
}

/** La sección que se está mirando: la última, en el orden del lienzo, cuyo título ya pasó la parte de arriba. */
export function useSeccionALaVista(
  lienzo: HTMLElement | null,
  grupos: ReadonlyMap<string, HTMLElement>,
  /** Las secciones en orden, separadas por «|», y lo plegado después de «#»: cambia cuando se mueven los títulos. */
  clave: string,
) {
  const [aLaVista, setALaVista] = useState<string | null>(null)
  useEffect(() => {
    if (!lienzo) return
    const orden = (clave.split('#')[0] ?? '').split('|')
    const medir = () => {
      const arriba = lienzo.getBoundingClientRect().top + 24
      let actual: string | null = orden[0] ?? null
      for (const seccion of orden) {
        const el = grupos.get(seccion)
        if (el && el.getBoundingClientRect().top <= arriba) actual = seccion
      }
      setALaVista(actual)
    }
    medir()
    lienzo.addEventListener('scroll', medir, { passive: true })
    return () => lienzo.removeEventListener('scroll', medir)
  }, [lienzo, grupos, clave])
  return aLaVista
}

interface Props {
  grupos: { seccion: string; cuenta: number }[]
  plegadas: ReadonlySet<string>
  aLaVista: string | null
  ir: (seccion: string) => void
}

/** La lista de secciones, a la izquierda del lienzo. */
export function ListaSecciones({ grupos, plegadas, aLaVista, ir }: Props) {
  const lista = useRef<HTMLElement>(null)
  // La elegida queda a la vista en la lista aunque haya muchas.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se mueve cuando cambia la elegida.
  useEffect(() => {
    lista.current?.querySelector('.pestana.elegida')?.scrollIntoView({ block: 'nearest' })
  }, [aLaVista])
  return (
    <nav ref={lista} className="di-secciones pestanas vertical" aria-label="Secciones de Pantallas">
      {grupos.map((g) => (
        <button
          key={g.seccion}
          type="button"
          className={g.seccion === aLaVista ? 'pestana elegida' : 'pestana'}
          aria-current={g.seccion === aLaVista ? 'true' : undefined}
          title={plegadas.has(g.seccion) ? `${g.seccion} (plegada: la despliega)` : g.seccion}
          onClick={() => ir(g.seccion)}
        >
          <span className="di-seccion-n">{g.seccion}</span>
          <span className="n">{g.cuenta}</span>
        </button>
      ))}
    </nav>
  )
}
