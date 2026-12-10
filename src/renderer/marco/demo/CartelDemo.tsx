// El cartel «Un tour por la app» (frente Demo, D-261, R-164): en una PC sin proyectos, en lugar de la grilla vacía, la
// primera vez. Dice con qué modelo trabaja la demo y cuánto gasta antes de empezar; Cambiar elige otro entre los que
// hay. Con «Ahora no» o con el primer proyecto ya no vuelve solo. Ver la versión grabada la hace sin IA, con una idea
// de ejemplo (DE-I2); sin sesión de ninguna IA es el botón principal.
import { useState } from 'react'
import { usarEstado } from '../../estado'
import { usarDemo } from './estadoDemo'
import { MenuModeloDemo, nombreIa } from './MenuModeloDemo'

export function CartelDemo() {
  const demo = usarDemo((s) => s.demo)
  const ponerMotor = usarEstado((s) => s.ponerMotor)
  const [elegido, setElegido] = useState<string | null>(null)
  const [empezando, setEmpezando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (!demo || demo.ofrecida || demo.enCurso) return null
  const modelo = demo.modelos.find((m) => m.id === elegido) ?? demo.modelo
  const empezar = async (modo: 'vivo' | 'grabada') => {
    setEmpezando(true)
    setError(null)
    try {
      await window.iridium.demoEmpezar(modo === 'vivo' ? (modelo?.id ?? null) : null, modo)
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
              Inicia sesión para verla con tu idea, o mira la versión grabada: no usa una IA.
            </span>
          </span>
        )}
        {modelo ? (
          <MenuModeloDemo modelos={demo.modelos} actual={modelo} elegir={setElegido} />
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
          onClick={() => void empezar('vivo')}
        >
          Ver la demo
        </button>
        <button
          type="button"
          className={modelo ? 'boton secundario' : 'boton principal'}
          disabled={empezando}
          onClick={() => void empezar('grabada')}
        >
          Ver la versión grabada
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
