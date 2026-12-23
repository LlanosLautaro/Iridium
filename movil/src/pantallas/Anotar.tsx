// Anotar una idea (maqueta `movil-ideas` › Anotar, con foto): dónde (un proyecto o suelta, el último elegido primero),
// lo escrito y fotos de la Cámara o la Galería, achicadas en el celular. Guardar la idea la manda (o la deja en espera)
// y vuelve a la lista. La primera línea es el título, como en Ideas de la PC.
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useState } from 'react'
import type { FotoLista } from '../fotos'
import { AgregarFotos, Miniaturas, useFotos } from './Fotos'

export function Anotar({
  opciones,
  inicial,
  alCerrar,
  alGuardar,
}: {
  opciones: { id: string; nombre: string }[]
  /** El lugar elegido al abrir (el proyecto desde donde se abrió, o el último). */
  inicial: string
  alCerrar: () => void
  alGuardar: (lugar: string, texto: string, fotos: FotoLista[]) => void
}) {
  const [lugar, setLugar] = useState(inicial)
  const [texto, setTexto] = useState('')
  const f = useFotos(null, 'idea')
  const { fotos, achicando } = f
  const listo = !achicando && (texto.trim() !== '' || fotos.length > 0)

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button
          type="button"
          className="boton solo-icono volver"
          aria-label="Cerrar sin guardar"
          onClick={alCerrar}
        >
          <Icono nombre="x" />
        </button>
        <h1 className="chico">Anotar una idea</h1>
      </header>
      <div className="cuerpo-cel">
        <div className="anotar-cel">
          <label className="etiqueta-campo">
            Dónde
            <select className="selector" value={lugar} onChange={(e) => setLugar(e.target.value)}>
              {opciones.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre === 'Sueltas' ? 'Suelta, sin proyecto' : l.nombre}
                </option>
              ))}
            </select>
          </label>
          <textarea
            className="area"
            aria-label="La idea"
            placeholder="La idea. La primera línea es el título."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <Miniaturas f={f} sacar="Quitar la foto" />
          <AgregarFotos f={f} />
        </div>
      </div>
      <div className="pie-cel">
        <button
          type="button"
          className="boton principal"
          disabled={!listo}
          onClick={() => alGuardar(lugar, texto, fotos)}
        >
          {achicando ? 'Preparando las fotos…' : 'Guardar la idea'}
        </button>
      </div>
    </div>
  )
}
