// Ajustes › Apariencia › Mascota (frente Mascotas, MS-W2, MS-8; maqueta diseno/pantallas/mascotas-ajustes.html): una
// sola elección entre Ninguna (como viene), las de Iridium y las propias, con la Opción de mascota (PZ-21). Al pasar el
// mouse o con el foco, cada una recorre sus diez animaciones y dice cuál muestra; con «menos movimiento», las mismas
// poses, quietas. Elegir la guarda en `config.json` y el chat la usa en el acto.
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import {
  ANIMACIONES,
  type Animacion,
  DATOS_ANIMACION,
  type MascotaElegida,
  type MascotaVista,
} from '../../../compartido/mascotas'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Mascota } from '../../ui/Mascota'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'

/** Cada cuánto cambia de animación al pasar el mouse. */
const PASO_MS = 1500

const mismaElegida = (a: MascotaElegida, b: MascotaElegida) =>
  a === b || (a !== null && b !== null && a.de === b.de && a.id === b.id)

function OpcionMascota({
  mascota,
  elegida,
  enfocable,
  alElegir,
}: {
  mascota: MascotaVista
  elegida: boolean
  enfocable: boolean
  alElegir(): void
}) {
  const [recorre, setRecorre] = useState<Animacion | null>(null)
  const reloj = useRef<number | null>(null)
  const parar = () => {
    if (reloj.current !== null) window.clearInterval(reloj.current)
    reloj.current = null
    setRecorre(null)
  }
  const empezar = () => {
    if (reloj.current !== null) return
    let i = 0
    setRecorre(ANIMACIONES[0])
    reloj.current = window.setInterval(() => {
      i = (i + 1) % ANIMACIONES.length
      setRecorre(ANIMACIONES[i] ?? 'dormida')
    }, PASO_MS)
  }
  useEffect(
    () => () => {
      if (reloj.current !== null) window.clearInterval(reloj.current)
    },
    [],
  )
  const propia = mascota.de === 'propia'
  return (
    // biome-ignore lint/a11y/useSemanticElements: un radio dibujado como tarjeta (PZ-21), como en la maqueta.
    <button
      type="button"
      className="opcion-mascota"
      role="radio"
      aria-checked={elegida}
      tabIndex={enfocable ? 0 : -1}
      title={mascota.nombre}
      data-mascota={mascota.id}
      onClick={alElegir}
      onMouseEnter={empezar}
      onMouseLeave={parar}
      onFocus={empezar}
      onBlur={parar}
    >
      <Mascota mascota={mascota} animacion={recorre ?? 'dormida'} />
      <span className="nombre">{mascota.nombre}</span>
      <span className="anim">{recorre ? DATOS_ANIMACION[recorre].nombre : propia ? 'tuya' : ''}</span>
    </button>
  )
}

export function AjusteMascota({ cambiar }: PropsSeccion) {
  const elegida = usarEstado((s) => s.preferencias.mascota)
  const lista = usarEstado((s) => s.mascotas)
  const grupo = useRef<HTMLDivElement>(null)
  const todas: MascotaVista[] = lista
    ? [...lista.iridium, ...lista.propias.filter((m) => m.sePuedeMostrar)]
    : []
  const opciones: MascotaElegida[] = [null, ...todas.map((m) => ({ de: m.de, id: m.id }))]
  const marcada = Math.max(
    0,
    opciones.findIndex((o) => mismaElegida(o, elegida)),
  )
  const elegir = (o: MascotaElegida) => {
    if (!mismaElegida(o, elegida)) void cambiar({ mascota: o })
  }

  // Una sola elección (radiogroup): las flechas pasan de una a otra y la eligen, como en un grupo de radios.
  const alTeclear = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0
    if (paso === 0) return
    e.preventDefault()
    const i = (marcada + paso + opciones.length) % opciones.length
    elegir(opciones[i] ?? null)
    const botones = grupo.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
    botones?.[i]?.focus()
  }

  return (
    <Ajuste
      titulo="Mascota"
      detalle="Te acompaña en el chat mientras la IA trabaja y cambia según lo que hace. Moverla no gasta uso."
      id="ajuste-mascota"
    >
      <div
        ref={grupo}
        className="mascotas"
        role="radiogroup"
        aria-labelledby="ajuste-mascota"
        tabIndex={-1}
        onKeyDown={alTeclear}
      >
        {/* biome-ignore lint/a11y/useSemanticElements: un radio dibujado como tarjeta (PZ-21), como en la maqueta. */}
        <button
          type="button"
          className="opcion-mascota"
          role="radio"
          aria-checked={elegida === null}
          tabIndex={marcada === 0 ? 0 : -1}
          data-mascota="ninguna"
          onClick={() => elegir(null)}
        >
          <span className="hueco">
            <Icono nombre="x" />
          </span>
          <span className="nombre">Ninguna</span>
          <span className="anim" />
        </button>
        {todas.map((m, i) => (
          <OpcionMascota
            key={`${m.de}:${m.id}`}
            mascota={m}
            elegida={mismaElegida(elegida, { de: m.de, id: m.id })}
            enfocable={marcada === i + 1}
            alElegir={() => elegir({ de: m.de, id: m.id })}
          />
        ))}
      </div>
      <span className="expl">
        Al pasar el mouse por una, recorre sus animaciones. Con «menos movimiento» de Windows prendido, cambia
        de pose sin moverse.
      </span>
    </Ajuste>
  )
}
