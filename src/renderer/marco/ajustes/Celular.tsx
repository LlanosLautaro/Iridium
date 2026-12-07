// Ajustes › Celular (frente Android, D-255 y D-297; maquetas `movil-emparejar-pc` y `movil-emparejado-pc`): emparejar
// el celular con un código que vence a los cinco minutos (para escanear o escribir, con la dirección de la PC debajo),
// el celular emparejado con Quitar, y qué falta (una red de la casa) antes de poder emparejar.
import { useEffect, useState } from 'react'
import type { EstadoCelular } from '../../../compartido/celular'
import { Icono } from '../../ui/Icono'
import { cuandoFue } from '../../ui/tiempo'
import { Ajuste } from './Ajuste'

const api = () => window.iridium

/** «4:32». */
function cuentaAtras(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function Qr({ modulos }: { modulos: boolean[][] }) {
  const n = modulos.length
  // Un camino por módulo oscuro, con el margen blanco de cuatro módulos que piden los lectores alrededor.
  let d = ''
  modulos.forEach((fila, y) => {
    fila.forEach((oscuro, x) => {
      if (oscuro) d += `M${x + 4} ${y + 4}h1v1h-1z`
    })
  })
  return (
    <span className="qr-celular" role="img" aria-label="Código para escanear con el celular">
      <svg viewBox={`0 0 ${n + 8} ${n + 8}`} shapeRendering="crispEdges" aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
    </span>
  )
}

export function Celular() {
  const [estado, setEstado] = useState<EstadoCelular>({ tipo: 'mirando' })
  const [ahora, setAhora] = useState(Date.now())
  const [ocupado, setOcupado] = useState(false)
  const [quitar, setQuitar] = useState(false)

  useEffect(() => {
    let vivo = true
    void api()
      .celular()
      .then((e) => vivo && setEstado(e))
    const soltar = api().alCambiarCelular((e) => {
      setEstado(e)
      setQuitar(false)
    })
    return () => {
      vivo = false
      soltar()
    }
  }, [])

  // La cuenta atrás del código, de a un segundo.
  const emparejando = estado.tipo === 'emparejando'
  useEffect(() => {
    if (!emparejando) return
    setAhora(Date.now())
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [emparejando])

  const hacer = async (f: () => Promise<EstadoCelular>) => {
    setOcupado(true)
    try {
      setEstado(await f())
    } finally {
      setOcupado(false)
      setQuitar(false)
    }
  }

  if (estado.tipo === 'mirando')
    return (
      <Ajuste titulo="Emparejar un celular" detalle="Con la app de Iridium para Android">
        <span className="expl">Mirando la red…</span>
      </Ajuste>
    )

  if (estado.tipo === 'sin-red')
    return (
      <Ajuste
        titulo="Emparejar un celular"
        detalle="Con la app de Iridium para Android"
        clase="celular-falta"
      >
        <div className="recuadro aviso">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>Esta PC no está en una red</strong>
            <span>
              El celular le habla a tu PC por la Wi-Fi de tu casa, sin pasar por internet. Conecta la PC a tu
              Wi-Fi o a tu router por cable, y el celular a la misma Wi-Fi.
            </span>
            <div className="acciones-recuadro">
              <button
                type="button"
                className="boton chico"
                disabled={ocupado}
                onClick={() => void hacer(() => api().celular())}
              >
                Volver a mirar
              </button>
            </div>
          </div>
        </div>
      </Ajuste>
    )

  if (estado.tipo === 'listo')
    return (
      <Ajuste titulo="Emparejar un celular" detalle="Con la app de Iridium para Android">
        <button
          type="button"
          className="boton principal"
          disabled={ocupado}
          onClick={() => void hacer(() => api().emparejarCelular())}
        >
          Emparejar un celular
        </button>
        <span className="expl">
          Muestra un código por cinco minutos: lo escaneas o lo escribes en la app. El celular tiene que estar
          en la misma Wi-Fi que esta PC. La primera vez, Windows pregunta si Iridium puede usar la red: elige
          Permitir.
        </span>
        {estado.problema && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{estado.problema}</div>
          </div>
        )}
      </Ajuste>
    )

  if (estado.tipo === 'emparejando')
    return (
      <Ajuste titulo="Emparejar un celular" detalle="Con la app de Iridium para Android">
        <div className="emparejando">
          <Qr modulos={estado.qr} />
          <div className="codigo-pc">
            <span className="letras" data-codigo={estado.codigo}>
              {`${estado.codigo.slice(0, 3)} ${estado.codigo.slice(3)}`}
            </span>
            <span className="expl" aria-live="off">
              Vence en {cuentaAtras(estado.vence - ahora)}
            </span>
            <span className="expl">
              Si lo escribes, la app pide también la dirección de tu PC:
              <span className="nombre-pc">{estado.direccion}</span>
            </span>
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={ocupado}
              onClick={() => void hacer(() => api().cancelarEmparejar())}
            >
              Cancelar
            </button>
          </div>
        </div>
      </Ajuste>
    )

  const c = estado.celular
  const partes = [
    c.modelo && c.modelo !== c.nombre ? `${c.nombre} (${c.modelo})` : c.nombre,
    `emparejado ${cuandoFue(Date.parse(c.emparejado))}`,
    c.visto ? `visto ${cuandoFue(Date.parse(c.visto))}` : null,
    c.cifrado ? 'conexión cifrada' : 'sin cifrar hasta que la app se ponga al día',
  ].filter(Boolean)
  return (
    <Ajuste titulo="Tu celular" detalle="Puede ver tus proyectos, contestar y anotar ideas">
      <span className="celular-emparejado">{partes.join(' · ')}</span>
      {estado.problema && (
        <div className="recuadro aviso">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">{estado.problema}</div>
        </div>
      )}
      {quitar ? (
        <div className="fila-quitar">
          <button
            type="button"
            className="boton principal peligroso chico"
            disabled={ocupado}
            onClick={() => void hacer(() => api().quitarCelular())}
          >
            Sí, quitarlo
          </button>
          <button type="button" className="boton sin-fondo chico" onClick={() => setQuitar(false)}>
            No
          </button>
        </div>
      ) : (
        <button type="button" className="boton peligroso chico" onClick={() => setQuitar(true)}>
          Quitar el celular
        </button>
      )}
      <span className="expl">Le corta el acceso al instante; para volver, se empareja de nuevo.</span>
    </Ajuste>
  )
}
