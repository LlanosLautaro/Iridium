// Las fotos de lo que se manda (una idea, un mensaje, una respuesta): elegirlas de la cámara o la galería, achicarlas y
// sacarlas. Las que no se mandaron siguen ahí al volver a la misma pantalla, hasta cerrar la app.
import { type FotoCelular, MAXIMO_FOTOS } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { type RefObject, useEffect, useRef, useState } from 'react'
import { achicarFoto, type FotoLista } from '../fotos'

/** Las elegidas y sin mandar, por pantalla: pesan mucho para guardarlas con cada cambio. */
const sinMandar = new Map<string, FotoLista[]>()
export const olvidarFotos = (clave: string) => void sinMandar.delete(clave)
/** Las de una respuesta que sigue en la cola vuelven a su pantalla (T-338). */
export const recordarFotos = (clave: string, fotos: FotoLista[]) => void sinMandar.set(clave, fotos)
/** Saca las que ya se mandaron desde la cola; las que se sumaron después quedan. */
export const olvidarMandadas = (clave: string, mandadas: FotoCelular[]) => {
  const quedan = sinMandar.get(clave)?.filter((f) => !mandadas.some((m) => m.base64 === f.base64))
  if (quedan?.length) sinMandar.set(clave, quedan)
  else sinMandar.delete(clave)
}

/** Una foto elegida, o cómo traerla (la que comparte otra app); null si no se pudo. */
type FotoPorSumar = Blob | (() => Promise<Blob | null>)

export interface FotosElegidas {
  fotos: FotoLista[]
  achicando: boolean
  /** Lo que no se pudo sumar, para decirlo. */
  aviso: string | null
  llenas: boolean
  sumar: (lista: Iterable<FotoPorSumar> | null) => Promise<void>
  sacar: (i: number) => void
  vaciar: () => void
}

/** `clave`: dónde se recuerdan las que no se mandaron (null, no se recuerdan); `cada`: «idea», «mensaje», «respuesta». */
export function useFotos(clave: string | null, cada: string): FotosElegidas {
  const [fotos, setFotos] = useState<FotoLista[]>(() => (clave && sinMandar.get(clave)) || [])
  const [achicando, setAchicando] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => {
    if (!clave) return
    if (fotos.length) sinMandar.set(clave, fotos)
    else sinMandar.delete(clave)
  }, [clave, fotos])

  const sumar = async (lista: Iterable<FotoPorSumar> | null) => {
    const elegidas = Array.from(lista ?? [])
    if (!elegidas.length) return
    setAchicando(true)
    setAviso(null)
    const nuevas: FotoLista[] = []
    let malas = 0
    const deOtraApp = elegidas.some((a) => typeof a === 'function')
    for (const a of elegidas) {
      const archivo = typeof a === 'function' ? await a() : a
      const f = archivo && (await achicarFoto(archivo))
      if (f) nuevas.push(f)
      else malas++
    }
    setFotos((ya) => {
      const todas = [...ya, ...nuevas]
      if (todas.length > MAXIMO_FOTOS) setAviso(`Van hasta ${MAXIMO_FOTOS} fotos por ${cada}.`)
      return todas.slice(0, MAXIMO_FOTOS)
    })
    if (malas && deOtraApp)
      setAviso('Algo de lo que compartiste no se pudo abrir: van textos, enlaces y fotos.')
    else if (malas)
      setAviso(malas === 1 ? 'Una de las fotos no se pudo abrir.' : `${malas} fotos no se pudieron abrir.`)
    setAchicando(false)
  }
  return {
    fotos,
    achicando,
    aviso,
    llenas: fotos.length >= MAXIMO_FOTOS,
    sumar,
    sacar: (i) => {
      setAviso(null)
      setFotos((ya) => ya.filter((_, j) => j !== i))
    },
    vaciar: () => {
      setAviso(null)
      setFotos([])
      if (clave) sinMandar.delete(clave)
    },
  }
}

/** Las elegidas, con su botón para sacarlas. */
export function Miniaturas({ f, sacar }: { f: FotosElegidas; sacar: string }) {
  if (f.fotos.length === 0) return null
  return (
    <div className="fotos">
      {f.fotos.map((x, i) => (
        <span key={x.vista.slice(-40) + String(i)} className="foto">
          <img src={x.vista} alt={`Foto ${i + 1}`} />
          <button type="button" className="quitar" aria-label={sacar} onClick={() => f.sacar(i)}>
            <Icono nombre="x" />
          </button>
        </span>
      ))}
    </div>
  )
}

/** Los dos campos de archivo, escondidos: los abren los botones de cada pantalla. */
export function Selectores({
  f,
  camara,
  galeria,
}: {
  f: FotosElegidas
  camara: RefObject<HTMLInputElement | null>
  galeria: RefObject<HTMLInputElement | null>
}) {
  return (
    <>
      <input
        ref={camara}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        aria-label="Sacar una foto"
        onChange={(e) => {
          void f.sumar(e.target.files)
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
          void f.sumar(e.target.files)
          e.target.value = ''
        }}
      />
    </>
  )
}

/** Cámara y Galería, uno al lado del otro. */
export function AgregarFotos({ f }: { f: FotosElegidas }) {
  const camara = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)
  const apagado = f.achicando || f.llenas
  return (
    <>
      {f.aviso && <p className="gris nota">{f.aviso}</p>}
      <div className="agregar">
        <button
          type="button"
          className="boton secundario"
          disabled={apagado}
          onClick={() => camara.current?.click()}
        >
          <Icono nombre="camara" />
          Cámara
        </button>
        <button
          type="button"
          className="boton secundario"
          disabled={apagado}
          onClick={() => galeria.current?.click()}
        >
          <Icono nombre="imagen" />
          Galería
        </button>
      </div>
      <Selectores f={f} camara={camara} galeria={galeria} />
    </>
  )
}
