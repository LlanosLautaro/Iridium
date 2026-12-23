// Anotar una idea (maqueta `movil-ideas` › Anotar, con foto): dónde (un proyecto o suelta, el último elegido primero),
// lo escrito y fotos de la Cámara o la Galería, achicadas en el celular. Guardar la idea la manda (o la deja en espera)
// y vuelve a la lista. La primera línea es el título, como en Ideas de la PC. También se abre con lo que comparte otra
// app (`movil-compartir`, AN-I17): lo escrito queda en su borrador, así otra cosa compartida encima no lo pierde.
import { leerAnotado } from '@iridium/src/compartido/anotado'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useState } from 'react'
import { MAXIMO_ESCRITO } from '../compartido'
import type { FotoLista } from '../fotos'
import { AgregarFotos, Miniaturas, useFotos } from './Fotos'

/** Lo de un Anotar abierto, que sigue ahí si otro se abre encima. */
export interface BorradorAnotar {
  /** El que va primero en Dónde: el de abrirlo, aunque después se elija otro. */
  primero: string
  lugar: string
  texto: string
  /** Vino de otra app: al guardar se dice dónde quedó. */
  compartido: boolean
  /** Lo que no entró de lo compartido. */
  aviso: string | null
  /** Las fotos compartidas que todavía no se leyeron: se leen una sola vez. */
  porSumar: (() => Promise<Blob | null>)[]
}

export function Anotar({
  opciones,
  claveFotos,
  borrador,
  alCerrar,
  alGuardar,
}: {
  opciones: { id: string; nombre: string }[]
  /** Dónde se recuerdan sus fotos mientras otro Anotar está encima. */
  claveFotos: string
  /** Empieza con el proyecto desde donde se abrió, o el último; se pone al día con cada cambio. */
  borrador: BorradorAnotar
  alCerrar: () => void
  alGuardar: (lugar: string, texto: string, fotos: FotoLista[]) => void
}) {
  const [elegido, setElegido] = useState(borrador.lugar)
  const [texto, setTexto] = useState(borrador.texto)
  // El último proyecto usado puede ya no estar (archivado, borrado): va el primero.
  const lugar = opciones.some((o) => o.id === elegido) ? elegido : (opciones[0]?.id ?? elegido)
  const f = useFotos(claveFotos, 'idea')
  const { fotos, achicando } = f
  const enlace = fotos.length === 0 && !achicando && leerAnotado(texto)?.tipo === 'enlace'
  // biome-ignore lint/correctness/useExhaustiveDependencies: una sola vez, al abrir con lo compartido.
  useEffect(() => {
    void f.sumar(borrador.porSumar.splice(0))
  }, [])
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
            <select
              className="selector"
              value={lugar}
              onChange={(e) => {
                borrador.lugar = e.target.value
                setElegido(e.target.value)
              }}
            >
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
            maxLength={MAXIMO_ESCRITO}
            onChange={(e) => {
              borrador.texto = e.target.value
              setTexto(e.target.value)
            }}
          />
          {borrador.aviso && <p className="gris nota">{borrador.aviso}</p>}
          {enlace && (
            <p className="gris nota">Un enlace queda para revisar, con lo que escribas como su nota.</p>
          )}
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
