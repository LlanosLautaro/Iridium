// Anotar una idea (maqueta `movil-ideas` › Anotar, con foto): dónde (un proyecto o suelta, el último elegido primero),
// lo escrito y fotos de la Cámara o la Galería, achicadas en el celular. Guardar la idea la manda (o la deja en espera)
// y vuelve a la lista. La primera línea es el título, como en Ideas de la PC.
import { MAXIMO_FOTOS } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useRef, useState } from 'react'
import { achicarFoto, type FotoLista } from '../fotos'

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
  const [fotos, setFotos] = useState<FotoLista[]>([])
  const [achicando, setAchicando] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const camara = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)

  const sumar = async (lista: FileList | null) => {
    if (!lista?.length) return
    setAchicando(true)
    setAviso(null)
    const nuevas: FotoLista[] = []
    let malas = 0
    for (const a of Array.from(lista)) {
      const f = await achicarFoto(a)
      if (f) nuevas.push(f)
      else malas++
    }
    setFotos((ya) => {
      const todas = [...ya, ...nuevas]
      if (todas.length > MAXIMO_FOTOS) setAviso(`Van hasta ${MAXIMO_FOTOS} fotos por idea.`)
      return todas.slice(0, MAXIMO_FOTOS)
    })
    if (malas)
      setAviso(malas === 1 ? 'Una de las fotos no se pudo abrir.' : `${malas} fotos no se pudieron abrir.`)
    setAchicando(false)
  }

  const listo = !achicando && (texto.trim() !== '' || fotos.length > 0)
  const llenas = fotos.length >= MAXIMO_FOTOS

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
          {fotos.length > 0 && (
            <div className="fotos">
              {fotos.map((f, i) => (
                <span key={f.vista.slice(-40) + String(i)} className="foto">
                  <img src={f.vista} alt={`Foto ${i + 1}`} />
                  <button
                    type="button"
                    className="quitar"
                    aria-label="Quitar la foto"
                    onClick={() => setFotos((ya) => ya.filter((_, j) => j !== i))}
                  >
                    <Icono nombre="x" />
                  </button>
                </span>
              ))}
            </div>
          )}
          {aviso && <p className="gris nota">{aviso}</p>}
          <div className="agregar">
            <button
              type="button"
              className="boton secundario"
              disabled={achicando || llenas}
              onClick={() => camara.current?.click()}
            >
              <Icono nombre="camara" />
              Cámara
            </button>
            <button
              type="button"
              className="boton secundario"
              disabled={achicando || llenas}
              onClick={() => galeria.current?.click()}
            >
              <Icono nombre="imagen" />
              Galería
            </button>
          </div>
          <input
            ref={camara}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            aria-label="Sacar una foto"
            onChange={(e) => {
              void sumar(e.target.files)
              e.target.value = ''
            }}
          />
          <input
            ref={galeria}
            type="file"
            accept="image/*"
            multiple
            hidden
            aria-label="Elegir fotos"
            onChange={(e) => {
              void sumar(e.target.files)
              e.target.value = ''
            }}
          />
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
