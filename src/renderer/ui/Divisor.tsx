// El borde entre el área grande y la conversación (D-041), en un proyecto, en Proyectos e Ideas (D-060) y en Skills:
// se arrastra o se mueve con las flechas, hasta la mitad de la ventana, y cada vista recuerda su ancho (D-098). El
// mismo borde, del lado izquierdo, cambia el ancho de la lista de Skills (R-6); acostado, el alto de las consolas (I-10).
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import {
  ANCHO_CONVERSACION,
  anchoDe,
  anchoInicial,
  conAncho,
  type VistaConversacion,
} from '../../compartido/ancho-conversacion'
import { ALTO_CONSOLAS, ANCHO_COLUMNA_FRENTES, ANCHO_LISTA_SKILLS } from '../../compartido/puente'
import { usarEstado } from '../estado'

/** La vista principal necesita al menos esto (D-041): la conversación no la aplasta. */
const MINIMO_VISTA = 360
/** Arriba de las consolas queda al menos esto de la sección. */
const MINIMO_ARRIBA_CONSOLAS = 140

interface Limites {
  minimo: number
  inicial: number
  maximo: number
}

/**
 * Un borde que se arrastra o se mueve con las flechas (Shift, de a más); doble clic, el ancho de entrada. `lado` dice
 * dónde está lo que cambia de ancho: la conversación, a la derecha; una columna, a la izquierda; con `arriba`, el
 * borde está acostado y cambia el alto de lo que tiene abajo (las consolas). `mitad`: no pasa de la mitad de la zona
 * (la conversación, D-098).
 */
function Borde({
  ancho,
  cambiar,
  lado,
  limites,
  clase,
  nombre,
  mitad = false,
}: {
  ancho: number
  cambiar: (px: number, guardar: boolean) => void
  lado: 'derecha' | 'izquierda' | 'arriba'
  limites: Limites
  clase: string
  nombre: string
  mitad?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const acostado = lado === 'arriba'
  const maximo = () => {
    if (acostado) {
      // El borde va adentro del panel: la zona es lo que contiene al panel.
      const zona =
        ref.current?.parentElement?.parentElement?.getBoundingClientRect().height ?? window.innerHeight
      return Math.min(limites.maximo, Math.max(limites.minimo, Math.floor(zona - MINIMO_ARRIBA_CONSOLAS)))
    }
    const zona = ref.current?.parentElement?.getBoundingClientRect().width ?? window.innerWidth
    const tope = mitad ? Math.floor(zona / 2) : zona - MINIMO_VISTA - 5
    return Math.min(limites.maximo, Math.max(limites.minimo, tope))
  }
  const limitar = (px: number) => Math.round(Math.min(maximo(), Math.max(limites.minimo, px)))
  const crece = acostado ? 'ArrowUp' : lado === 'derecha' ? 'ArrowLeft' : 'ArrowRight'
  const achica = acostado ? 'ArrowDown' : lado === 'derecha' ? 'ArrowRight' : 'ArrowLeft'
  const alTeclado = (e: KeyboardEvent) => {
    const paso = e.shiftKey ? 60 : 20
    if (e.key === crece) cambiar(limitar(ancho + paso), true)
    else if (e.key === achica) cambiar(limitar(ancho - paso), true)
    else return
    e.preventDefault()
  }
  const alApretar = (e: PointerEvent<HTMLDivElement>) => {
    const t = e.currentTarget
    const zona = t.parentElement?.getBoundingClientRect()
    const derecha = zona?.right ?? window.innerWidth
    const izquierda = zona?.left ?? 0
    const abajo = zona?.bottom ?? window.innerHeight
    t.setPointerCapture(e.pointerId)
    t.classList.add('arrastra')
    let ultimo = ancho
    const mover = (ev: globalThis.PointerEvent) => {
      ultimo = limitar(
        acostado
          ? abajo - ev.clientY
          : lado === 'derecha'
            ? derecha - ev.clientX - 2
            : ev.clientX - izquierda,
      )
      cambiar(ultimo, false)
    }
    const soltar = () => {
      t.classList.remove('arrastra')
      t.removeEventListener('pointermove', mover)
      cambiar(ultimo, true)
    }
    t.addEventListener('pointermove', mover)
    t.addEventListener('pointerup', soltar, { once: true })
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: un separador que se arrastra no tiene elemento propio.
    <div
      ref={ref}
      className={clase}
      role="separator"
      tabIndex={0}
      title={`Arrastra para cambiar el ${acostado ? 'alto' : 'ancho'} de ${nombre} (doble clic: el de entrada)`}
      aria-orientation={acostado ? 'horizontal' : 'vertical'}
      aria-label={`${acostado ? 'Alto' : 'Ancho'} de ${nombre} (flechas para cambiarlo)`}
      aria-valuemin={limites.minimo}
      aria-valuemax={limites.maximo}
      aria-valuenow={ancho}
      onKeyDown={alTeclado}
      onPointerDown={alApretar}
      onDoubleClick={() => cambiar(limitar(limites.inicial), true)}
    />
  )
}

/** El ancho de la ventana, al día cuando cambia. */
function useVentana(): number {
  const [ventana, setVentana] = useState(window.innerWidth)
  useEffect(() => {
    const cambio = () => setVentana(window.innerWidth)
    window.addEventListener('resize', cambio)
    return () => window.removeEventListener('resize', cambio)
  }, [])
  return ventana
}

/** El ancho de la conversación de una vista (D-098); null = no hay conversación a la vista. */
export function useAnchoConversacion(vista: VistaConversacion | null): number {
  const ventana = useVentana()
  return usarEstado((s) => (vista ? anchoDe(s.preferencias.anchoConversacion, vista, ventana) : 0))
}

/** El borde de la conversación de una vista: lo que se arrastra queda para esa vista. */
export function Divisor({ vista, ancho }: { vista: VistaConversacion; ancho: number }) {
  const ventana = useVentana()
  return (
    <Borde
      ancho={ancho}
      cambiar={(px, guardar) => cambiarAncho(vista, px, guardar)}
      lado="derecha"
      limites={{ ...ANCHO_CONVERSACION, inicial: anchoInicial(ventana) }}
      clase="divisor"
      nombre="la conversación"
      mitad
    />
  )
}

/** El borde derecho de la lista de Skills (R-6): queda sobre la línea de la columna, sin ocupar lugar. */
export function DivisorListaSkills({ ancho }: { ancho: number }) {
  return (
    <Borde
      ancho={ancho}
      cambiar={cambiarAnchoListaSkills}
      lado="izquierda"
      limites={ANCHO_LISTA_SKILLS}
      clase="divisor-columna"
      nombre="la lista de skills"
    />
  )
}

/** El borde derecho de la columna de los frentes en Frentes (R-162), igual que el de la lista de Skills. */
export function DivisorColumnaFrentes({ ancho }: { ancho: number }) {
  return (
    <Borde
      ancho={ancho}
      cambiar={cambiarAnchoColumnaFrentes}
      lado="izquierda"
      limites={ANCHO_COLUMNA_FRENTES}
      clase="divisor-columna divisor-frentes"
      nombre="la columna de los frentes"
    />
  )
}

function cambiarAnchoColumnaFrentes(px: number, guardar: boolean): void {
  const s = usarEstado.getState()
  if (guardar) s.guardarPreferencias({ anchoColumnaFrentes: px })
  else s.ponerPreferencias({ ...s.preferencias, anchoColumnaFrentes: px })
}

/** El ancho de la conversación de una vista: mientras se arrastra solo se ve; al soltar, se guarda. */
function cambiarAncho(vista: VistaConversacion, px: number, guardar: boolean): void {
  const s = usarEstado.getState()
  const anchoConversacion = conAncho(s.preferencias.anchoConversacion, vista, px)
  if (guardar) s.guardarPreferencias({ anchoConversacion })
  else s.ponerPreferencias({ ...s.preferencias, anchoConversacion })
}

/** El borde de arriba de las consolas (I-10): el alto se recuerda, el mismo en todos lados. */
export function BordeConsolas({ alto }: { alto: number }) {
  return (
    <Borde
      ancho={alto}
      cambiar={cambiarAltoConsolas}
      lado="arriba"
      limites={ALTO_CONSOLAS}
      clase="borde-consolas"
      nombre="las consolas"
    />
  )
}

function cambiarAltoConsolas(px: number, guardar: boolean): void {
  const s = usarEstado.getState()
  if (guardar) s.guardarPreferencias({ altoConsolas: px })
  else s.ponerPreferencias({ ...s.preferencias, altoConsolas: px })
}

function cambiarAnchoListaSkills(px: number, guardar: boolean): void {
  const s = usarEstado.getState()
  if (guardar) s.guardarPreferencias({ anchoListaSkills: px })
  else s.ponerPreferencias({ ...s.preferencias, anchoListaSkills: px })
}
