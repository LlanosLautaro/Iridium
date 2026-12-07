// El cartel «Un tour por la app» (frente Demo, D-261, R-164): en una PC sin proyectos, en lugar de la grilla vacía, la
// primera vez. Dice con qué modelo trabaja la demo y cuánto gasta antes de empezar; Cambiar elige otro entre los que
// hay. Con «Ahora no» o con el primer proyecto ya no vuelve solo. La versión grabada llega con DE-I2.
import { useState } from 'react'
import type { ModeloDemo } from '../../../compartido/demo'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { usarDemo } from './estadoDemo'

const nombreIa = (m: ModeloDemo) => (m.ia === 'claude' ? 'Claude' : 'Codex')

export function CartelDemo() {
  const demo = usarDemo((s) => s.demo)
  const ponerMotor = usarEstado((s) => s.ponerMotor)
  const [elegido, setElegido] = useState<string | null>(null)
  const [empezando, setEmpezando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (!demo || demo.ofrecida || demo.enCurso) return null
  const modelo = demo.modelos.find((m) => m.id === elegido) ?? demo.modelo
  const empezar = async () => {
    setEmpezando(true)
    setError(null)
    try {
      await window.iridium.demoEmpezar(modelo?.id ?? null)
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
          : String(e),
      )
    } finally {
      setEmpezando(false)
    }
  }
  const grupos = (['claude', 'codex'] as const)
    .map((ia) => demo.modelos.filter((m) => m.ia === ia))
    .filter((g) => g.length > 0)

  return (
    <section className="cartel-demo" aria-label="La demo">
      <h2>Un tour por la app</h2>
      <p>Elige el modelo que vas a usar para la demo; se recomienda el más barato disponible.</p>
      <div className="con-que">
        {modelo ? (
          <span className="que-modelo">
            <span>
              Con <b>{`${nombreIa(modelo)} ${modelo.nombre}`}</b>
            </span>
            <span className="detalle-cartel">
              {modelo.barato
                ? `Recomendado: el más barato · ${modelo.estimado}`
                : `No encontré un modelo barato; uso el de siempre, que puede gastar más · ${modelo.estimado}`}
            </span>
          </span>
        ) : (
          <span className="que-modelo">
            <span>Sin sesión de Claude ni de ChatGPT</span>
            <span className="detalle-cartel">
              La demo trabaja con una IA de verdad: inicia sesión para verla.
            </span>
          </span>
        )}
        {modelo ? (
          <Menu boton="Cambiar" titulo="Elegir el modelo de la demo" enLista>
            {(cerrar) => (
              <>
                {grupos.map((g) => (
                  <div key={g[0]?.ia}>
                    <p className="titulo-menu">{g[0] && nombreIa(g[0])}</p>
                    {g.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="menuitem"
                        className={m.id === modelo.id ? 'actual' : undefined}
                        onClick={() => {
                          setElegido(m.id)
                          cerrar()
                        }}
                      >
                        <span className="principal-fila">
                          <span className="titulo-fila">{m.nombre}</span>
                          <span className="detalle">{m.estimado}</span>
                        </span>
                        {m.id === modelo.id && (
                          <span className="meta">
                            <Icono nombre="check" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ))}
                <p className="titulo-menu">Vale solo para el proyecto de la demo.</p>
              </>
            )}
          </Menu>
        ) : (
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => void window.iridium.iniciarSesion().then(ponerMotor)}
          >
            Iniciar sesión
          </button>
        )}
      </div>
      {error && (
        <p className="senal rojo" role="alert">
          {error}
        </p>
      )}
      <div className="pie-cartel">
        <button
          type="button"
          className="boton principal"
          disabled={!modelo || empezando}
          onClick={() => void empezar()}
        >
          Ver la demo
        </button>
        <button
          type="button"
          className="boton sin-fondo ahora-no"
          onClick={() => void window.iridium.demoAhoraNo()}
        >
          Ahora no
        </button>
      </div>
    </section>
  )
}
