// Mencionar un estilo o un movimiento en el chat de un proyecto (T-318, D-196; ux-biblioteca.md › BI-3; maqueta
// `biblioteca-grande.html`): queda citado arriba del cuadro de escribir, sin enviar, como una referencia a mano. Dentro
// de un proyecto va a su chat; en el inicio se elige cuál, y puede ser más de uno.
import { useRef } from 'react'
import type { MuestraCatalogo } from '../../../compartido/biblioteca'
import { citaMuestra, claveMuestra } from '../../../compartido/citas'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'

interface Que {
  m: MuestraCatalogo
  /** El catálogo del que sale, que dice cuándo va y cuándo no. */
  entrada: { ruta: string; titulo: string }
}

/** Mencionarla en un chat o, si ya está, sacarla. */
function useMencion({ m, entrada }: Que) {
  const citas = usarEstado((s) => s.citas)
  const citar = usarEstado((s) => s.citar)
  const quitarCita = usarEstado((s) => s.quitarCita)
  const clave = claveMuestra(m.ruta)
  const esta = (ruta: string) => (citas[ruta] ?? []).some((c) => c.clave === clave)
  return {
    esta,
    alternar: (ruta: string) => (esta(ruta) ? quitarCita(ruta, clave) : citar(ruta, citaMuestra(m, entrada))),
  }
}

function EnSuChat({ que, proyecto }: { que: Que; proyecto: string }) {
  const { esta, alternar } = useMencion(que)
  const boton = useRef<HTMLButtonElement>(null)
  const ya = esta(proyecto)
  return (
    <div className="bi-mencionar">
      <button
        ref={boton}
        type="button"
        className="boton secundario"
        title={ya ? undefined : 'Queda citado en la conversación, sin enviar'}
        onClick={(ev) => {
          alternar(proyecto)
          // Lo citado lleva el cursor al chat. Con el teclado el foco sigue acá, para pasar a otra con → y mencionarla.
          if (!ya && ev.detail === 0)
            requestAnimationFrame(() => requestAnimationFrame(() => boton.current?.focus()))
        }}
      >
        <Icono nombre={ya ? 'x' : 'comentar'} />
        {ya ? 'Quitar del chat' : 'Mencionar en el chat'}
      </button>
      <span className="bi-mencionado" role="status">
        {ya && 'Está en el chat, sin enviar.'}
      </span>
    </div>
  )
}

function EnUnProyecto({ que }: { que: Que }) {
  const lista = usarEstado((s) => s.lista)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const { esta, alternar } = useMencion(que)
  const proyectos = (lista?.tipo === 'lista' ? lista.proyectos : [])
    .filter((p) => !p.archivado)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  const conElla = proyectos.filter((p) => esta(p.ruta))
  return (
    <div className="bi-mencionar">
      <Menu
        boton={
          <>
            <Icono nombre="comentar" />
            Mencionar en un proyecto
          </>
        }
        titulo={
          proyectos.length ? 'Queda citado en su conversación, sin enviar' : 'Todavía no tienes proyectos'
        }
        claseBoton="boton secundario"
        enLista
        deshabilitado={!proyectos.length}
      >
        {(cerrar) =>
          proyectos.map((p) => (
            <button
              key={p.ruta}
              type="button"
              role="menuitemcheckbox"
              aria-checked={esta(p.ruta)}
              title={esta(p.ruta) ? `Quitar del chat de ${p.nombre}` : undefined}
              onClick={() => {
                alternar(p.ruta)
                cerrar()
              }}
            >
              <span className="principal-fila">
                <span className="titulo-fila">{p.nombre}</span>
              </span>
              {esta(p.ruta) && (
                <span className="meta">
                  <Icono nombre="check" />
                </span>
              )}
            </button>
          ))
        }
      </Menu>
      <span className="bi-mencionado" role="status">
        {conElla.length > 0 && 'Sin enviar, en el chat de:'}
        {conElla.map((p) => (
          <button
            key={p.ruta}
            type="button"
            className="bi-enlace"
            title={`Abrir ${p.nombre}`}
            onClick={() => abrirProyecto(p.ruta)}
          >
            {p.nombre}
          </button>
        ))}
      </span>
    </div>
  )
}

/** `proyecto`: el que está abierto, o null en el inicio. */
export function Mencionar({ proyecto, ...que }: Que & { proyecto: string | null }) {
  return proyecto === null ? <EnUnProyecto que={que} /> : <EnSuChat que={que} proyecto={proyecto} />
}
