// Bajar la app de Iridium a un celular que todavía no la tiene (T-282, D-372): un QR que, escaneado con la cámara, la
// baja de esta PC por la Wi-Fi de la casa. Va en Ajustes › Celular (antes de emparejar) y en la ficha de Iridium de la
// Tienda. Sirve diez minutos; al salir de la pantalla, deja de servir.
import { useEffect, useRef, useState } from 'react'
import type { OfertaAppCelular } from '../../../compartido/celular'
import { Icono } from '../../ui/Icono'
import { Qr } from '../../ui/Qr'

const api = () => window.iridium

/** «4:32». */
function cuentaAtras(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** «24 MB», o «80 KB» si no llega a uno. */
function megas(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} KB`
  return `${Math.round(bytes / 1_000_000)} MB`
}

type Paso = { tipo: 'nada' } | { tipo: 'preparando' } | OfertaAppCelular

export function BajarLaApp({ secundario = false }: { secundario?: boolean }) {
  const [paso, setPaso] = useState<Paso>({ tipo: 'nada' })
  const [ahora, setAhora] = useState(Date.now())
  const ofreciendo = paso.tipo === 'ofreciendo'
  const vivo = useRef(true)
  // El botón que se tocó desaparece: el foco pasa al bloque, así Escape y Tab siguen andando donde estaban.
  const bloque = useRef<HTMLDivElement>(null)
  const tipo = paso.tipo
  // Al abrir la pantalla no se toca el foco: solo cuando cambia lo que muestra.
  const primera = useRef(true)
  // biome-ignore lint/correctness/useExhaustiveDependencies: corre cada vez que cambia lo que se muestra (`tipo`).
  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    const enfocado = document.activeElement
    if (!enfocado || enfocado === document.body || !enfocado.isConnected) bloque.current?.focus()
  }, [tipo])

  // Al irse de la pantalla, el QR deja de servir.
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
      void api().dejarDeOfrecerAppCelular()
    }
  }, [])

  useEffect(() => {
    if (!ofreciendo) return
    setAhora(Date.now())
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [ofreciendo])

  const mostrar = () => {
    setPaso({ tipo: 'preparando' })
    api()
      .ofrecerAppCelular()
      .then((o) => vivo.current && setPaso(o))
      .catch(() => vivo.current && setPaso({ tipo: 'no', motivo: 'No se pudo preparar el código.' }))
  }

  if (paso.tipo === 'nada')
    return (
      <div className="bajar-app" ref={bloque} tabIndex={-1}>
        <button
          type="button"
          className={`boton ${secundario ? 'sin-fondo chico' : 'secundario'}`}
          onClick={mostrar}
        >
          <Icono nombre="bajar" />
          Bajar la app con un QR
        </button>
        <span className="expl">Para un celular que todavía no tiene la app de Iridium.</span>
      </div>
    )

  if (paso.tipo === 'preparando')
    return (
      <div className="bajar-app" ref={bloque} tabIndex={-1}>
        <span className="expl" role="status">
          Preparando la app…
        </span>
      </div>
    )

  if (paso.tipo === 'no')
    return (
      <div className="bajar-app" ref={bloque} tabIndex={-1}>
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">
            {paso.motivo}
            <div className="acciones-recuadro">
              <button type="button" className="boton chico" onClick={mostrar}>
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    )

  const vencido = ahora >= paso.vence
  return (
    <div className="bajar-app" ref={bloque} tabIndex={-1}>
      <div className="emparejando">
        {vencido ? null : <Qr modulos={paso.qr} etiqueta="Código para bajar la app con el celular" />}
        <div className="codigo-pc">
          {vencido ? (
            <>
              <span className="expl">El código venció.</span>
              <button type="button" className="boton chico" onClick={mostrar}>
                Mostrar otro
              </button>
            </>
          ) : (
            <>
              <strong>
                Iridium {paso.version} · {megas(paso.bytes)}
              </strong>
              <span className="expl">
                Escanéalo con la cámara del celular, conectado a la misma Wi-Fi que esta PC. Al abrir lo
                bajado, Android pregunta si tu navegador puede instalar apps: elige Permitir.
              </span>
              <span className="expl" aria-live="off">
                Vence en {cuentaAtras(paso.vence - ahora)}
              </span>
              <span className="expl">
                Si la cámara no lo lee, escribe en el navegador del celular:
                <span className="nombre-pc url-bajar">{paso.url}</span>
              </span>
              <button
                type="button"
                className="boton sin-fondo chico"
                onClick={() => {
                  void api().dejarDeOfrecerAppCelular()
                  setPaso({ tipo: 'nada' })
                }}
              >
                Listo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
