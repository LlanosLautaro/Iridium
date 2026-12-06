// Ajustes › Celular (frente Android, D-255; maquetas `movil-emparejar-pc` y `movil-emparejado-pc`): emparejar el
// celular con un código que vence a los cinco minutos (para escanear o escribir, con el nombre de la PC debajo, D-260),
// el celular emparejado con Quitar, y qué falta en la PC (Tailscale) antes de poder emparejar.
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
        <span className="expl">Mirando Tailscale…</span>
      </Ajuste>
    )

  if (estado.tipo === 'sin-tailscale')
    return (
      <Ajuste
        titulo="Emparejar un celular"
        detalle="Con la app de Iridium para Android"
        clase="celular-falta"
      >
        <div className="recuadro aviso">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>
              {estado.motivo === 'sin-instalar'
                ? 'Falta Tailscale en esta PC'
                : 'Tailscale no está conectado en esta PC'}
            </strong>
            <span>
              {estado.motivo === 'sin-instalar'
                ? 'El celular le habla a tu PC por Tailscale, una red privada solo tuya. Instalalo desde tailscale.com, iniciá sesión con tu cuenta y hacé lo mismo en el celular.'
                : 'Abrí Tailscale e iniciá sesión con tu cuenta; el celular tiene que usar la misma.'}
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
          Muestra un código por cinco minutos: lo escaneás o lo escribís en la app. Solo funciona dentro de tu
          red de Tailscale.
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
              Si lo escribís, la app pide también tu PC:
              <span className="nombre-pc">{estado.pc}</span>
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
