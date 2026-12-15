// La mascota (frente Mascotas, D-352): siempre como imagen desde `mascota://`, que le pone los colores del tema y la
// deja quieta con «menos movimiento». Cambiar de animación es cambiar el final de la dirección (`#leyendo`): la misma
// imagen, sin volver a pedirla (S-15). Es decorativa: lo que hace la IA lo dice el texto de al lado.
import { useEffect, useState } from 'react'
import {
  type Animacion,
  animacionDeReemplazo,
  direccionMascota,
  type MascotaElegida,
  type MascotaVista,
  mascotaParaMostrar,
} from '../../compartido/mascotas'
import { usarEstado } from '../estado'

const MENOS_MOVIMIENTO = '(prefers-reduced-motion: reduce)'

/** Si Windows pide menos movimiento; se pone al día cuando cambia. */
export function useMenosMovimiento(): boolean {
  const [quieta, setQuieta] = useState(() => window.matchMedia(MENOS_MOVIMIENTO).matches)
  useEffect(() => {
    const m = window.matchMedia(MENOS_MOVIMIENTO)
    const cambio = () => setQuieta(m.matches)
    m.addEventListener('change', cambio)
    return () => m.removeEventListener('change', cambio)
  }, [])
  return quieta
}

/** Una huella corta del tema: al cambiar el acento o el tema propio, la imagen se pide de nuevo con los colores nuevos. */
export function useHuellaTema(): string {
  const acento = usarEstado((s) => s.preferencias.acento)
  const prendido = usarEstado((s) => s.preferencias.temaPropio)
  const css = usarEstado((s) => s.tema?.css ?? '')
  let h = 0
  if (prendido) for (let i = 0; i < css.length; i++) h = (h * 31 + css.charCodeAt(i)) | 0
  return `${acento}${prendido ? `-${(h >>> 0).toString(36)}` : ''}`
}

/** La mascota elegida en Ajustes, si se puede mostrar; si no, null (va la ruedita de siempre). */
export function useMascotaElegida(): MascotaVista | null {
  const elegida: MascotaElegida = usarEstado((s) => s.preferencias.mascota)
  const lista = usarEstado((s) => s.mascotas)
  return mascotaParaMostrar(elegida, lista)
}

export function Mascota({ mascota, animacion }: { mascota: MascotaVista; animacion: Animacion }) {
  const huella = useHuellaTema()
  const quieta = useMenosMovimiento()
  // Si al dibujo le falta esa animación, se ve Pensando (o Dormida, si falta también).
  const anim = mascota.faltan.includes(animacion) ? animacionDeReemplazo(mascota.faltan) : animacion
  return (
    <img
      className="mascota"
      src={direccionMascota(mascota, { animacion: anim, huella, quieta, version: mascota.version })}
      alt=""
      aria-hidden="true"
      draggable={false}
      data-animacion={anim}
    />
  )
}
