// Una cosa que se mira, con su nombre al pie (T-401, PR-I10; pieza «Junto a su casilla» en `piezas.css`): la imagen, o lo
// que pasa si no se puede mostrar. La usan lo de toda la pregunta (`Citado.tsx`) y lo de cada casilla (`Junto.tsx`).
import { useState } from 'react'
import type { CitadoAVista } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'
import { SE_AGRANDA } from '../../ui/seAgranda'

type Captura = CitadoAVista['capturas'][number]

/** Lo que no se puede mostrar, en el lugar de la miniatura: qué pasa, cómo se llama y dónde tendría que estar. */
export function FaltaCosa({
  nombre,
  ruta,
  danada = false,
  que = 'No está en esta PC.',
}: {
  nombre: string
  ruta: string
  danada?: boolean
  que?: string
}) {
  return (
    <figure className="cosa-pz">
      <div className="mini-pz falta">
        <Icono nombre="error" />
        {danada ? 'El archivo está dañado: no se pudo abrir.' : que}
      </div>
      <figcaption className="nombre-pz">
        {nombre && `${nombre} · `}
        <code data-copiar={ruta}>{ruta.replace(/^docs\//, '')}</code>
      </figcaption>
    </figure>
  )
}

/** Una imagen del proyecto con su nombre; un clic la abre en grande (`marco/ImagenEnGrande.tsx`). */
export function CosaImagen({
  c,
  clase = 'mini-pz',
  alFallar,
}: {
  c: Captura
  clase?: string
  /** Si la dañada no se muestra, en vez de decirlo en su lugar. */
  alFallar?: (() => void) | undefined
}) {
  const [danada, setDanada] = useState<string | null>(null)
  if (c.src === null || danada === c.src)
    return <FaltaCosa nombre={c.nombre} ruta={c.ruta} danada={c.src !== null} />
  return (
    <figure className="cosa-pz">
      <img
        className={clase}
        src={c.src}
        alt={c.nombre}
        data-ruta={c.ruta}
        loading="lazy"
        onError={() => (alFallar ? alFallar() : setDanada(c.src))}
        {...SE_AGRANDA}
        title={`Ver en grande: ${c.ruta}`}
      />
      {!c.sinPie && <figcaption className="nombre-pz">{c.nombre}</figcaption>}
    </figure>
  )
}
