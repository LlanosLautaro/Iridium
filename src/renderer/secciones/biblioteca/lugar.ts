// El lugar de una lista que se pone al día sola (E-87, PL-I29): lo que se estaba mirando queda a la misma altura cuando
// entra un cambio. Cada renglón lleva `data-ancla` con su nombre.
import { useLayoutEffect, useRef, useState } from 'react'

interface Foto {
  /** Los renglones que sirven de guía, el mejor primero, con su altura. */
  guias: { ancla: string; alto: number }[]
}

function sacarFoto(cuerpo: HTMLElement | null): Foto | null {
  if (!cuerpo) return null
  const caja = cuerpo.getBoundingClientRect()
  const anclas = [...cuerpo.querySelectorAll<HTMLElement>('[data-ancla]')].map((x) => {
    const r = x.getBoundingClientRect()
    return { x, ancla: x.dataset.ancla ?? '', alto: r.top, seVe: r.bottom > caja.top && r.top < caja.bottom }
  })
  // Lo que se está usando: donde está el foco, o lo que se abrió para leer.
  const enUso = anclas.filter(
    (a) => a.seVe && (a.x.contains(document.activeElement) || a.x.querySelector('.bi-que-cambio')),
  )
  // Arriba de todo y sin nada abierto no hay lugar que cuidar: lo nuevo se ve entrar.
  if (cuerpo.scrollTop === 0 && !enUso.length) return null
  return { guias: [...enUso, ...anclas.filter((a) => a.seVe)].map(({ ancla, alto }) => ({ ancla, alto })) }
}

function reponer(cuerpo: HTMLElement | null, foto: Foto): void {
  if (!cuerpo) return
  for (const g of foto.guias) {
    const x = cuerpo.querySelector<HTMLElement>(`[data-ancla="${CSS.escape(g.ancla)}"]`)
    if (!x) continue
    const corrido = x.getBoundingClientRect().top - g.alto
    const quiere = cuerpo.scrollTop + corrido
    // Una lista corta no tiene a dónde correrse: se le suma lugar abajo.
    const relleno = cuerpo.querySelector<HTMLElement>('.bi-relleno')
    if (relleno) {
      const alto =
        relleno.getBoundingClientRect().bottom - cuerpo.getBoundingClientRect().top + cuerpo.scrollTop
      const abajo = Number.parseFloat(getComputedStyle(cuerpo).paddingBottom) || 0
      const falta = quiere + cuerpo.clientHeight - (alto + abajo)
      if (falta > 0) relleno.style.height = `${relleno.offsetHeight + Math.ceil(falta)}px`
    }
    cuerpo.scrollTop = quiere
    return
  }
}

/**
 * Al tocar un «Mostrar más» que se va: el foco queda en lo último que ya se veía, justo antes de lo nuevo. Si el botón
 * sigue ahí, no se mueve.
 */
export function seguirDespuesDe(boton: HTMLElement): void {
  const antes = boton.closest('.bi-mas')?.previousElementSibling ?? boton.parentElement
  const ultimo = [...(antes?.querySelectorAll<HTMLElement>('[data-ancla]') ?? [])].at(-1) ?? antes
  setTimeout(() => {
    if (boton.isConnected || !(ultimo instanceof HTMLElement)) return
    ultimo.tabIndex = -1
    ultimo.focus({ preventScroll: true })
  })
}

/** La referencia para el `.bi-cuerpo` (con un `.bi-relleno` al final). `dato`: lo que muestra; al cambiar, cuida el lugar. */
export function useLugar(dato: unknown) {
  const cuerpo = useRef<HTMLDivElement>(null)
  const foto = useRef<Foto | null>(null)
  const previo = useRef(dato)
  // Antes de que React toque la página: después ya no se sabe dónde estaba cada cosa.
  if (previo.current !== dato) {
    previo.current = dato
    foto.current = sacarFoto(cuerpo.current)
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: después de cada dato nuevo.
  useLayoutEffect(() => {
    if (foto.current) reponer(cuerpo.current, foto.current)
    foto.current = null
  }, [dato])
  return cuerpo
}

/**
 * Los primeros de una lista a la que se le suman por arriba, y «Mostrar más». Uno que ya se veía no se va porque entró
 * otro: podría ser el que se está leyendo.
 */
export function useTanda<T extends { id: string }>(lista: readonly T[], cuantos: number) {
  const [hasta, setHasta] = useState(lista[cuantos - 1]?.id ?? null)
  // Cuando eran pocos no había un último: es el que quede en su lugar.
  const conHasta = hasta ?? lista[cuantos - 1]?.id ?? null
  if (hasta === null && conHasta !== null) setHasta(conHasta)
  const n = Math.max(cuantos, lista.findIndex((x) => x.id === conHasta) + 1)
  return {
    visibles: lista.slice(0, n),
    quedan: Math.max(0, lista.length - n),
    mas: (otros: number) => setHasta(lista[Math.min(n + otros, lista.length) - 1]?.id ?? null),
  }
}
