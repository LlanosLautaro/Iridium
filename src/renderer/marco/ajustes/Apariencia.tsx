// Ajustes › Apariencia (AJ-1): hay un solo tema, el negro (D-104), y el acento, el color de lo activo (Pulido, D-197),
// con su muestra en cada opción, con los Filtros (PZ-6) de la maqueta; cambia en el momento. El ancho de lectura se
// elige solo arriba del documento en Docs, donde se usa (T-102, Q-317).
// Tu tema (T-75, D-134; maquetas diseno/pantallas/ajustes-tema*.html): tus tokens sobre el negro, en la carpeta Tema
// de Iridium. Sin tema, «Hacer mi tema con la IA» abre su conversación; con tema, un interruptor lo prende y lo apaga
// (D-298, en lugar de Quitar), «Editar con la IA» y, si un color no se lee, el aviso con el pedido citado (D-196).
import { useState } from 'react'
import type { Cita } from '../../../compartido/citas'
import type { Acento } from '../../../compartido/puente'
import { citaContraste, listaProblemas, resumenTema } from '../../../compartido/tema'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'
import { AjusteMascota } from './AjusteMascota'

export const ACENTOS: { id: Acento; nombre: string }[] = [
  { id: 'cian', nombre: 'Cian' },
  { id: 'verde', nombre: 'Verde' },
  { id: 'azul', nombre: 'Azul' },
  { id: 'violeta', nombre: 'Violeta' },
]

function TuTema({ cambiar }: PropsSeccion) {
  const tema = usarEstado((s) => s.tema)
  const prendido = usarEstado((s) => s.preferencias.temaPropio)
  const ponerLista = usarEstado((s) => s.ponerLista)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const citar = usarEstado((s) => s.citar)
  const [ocupado, setOcupado] = useState(false)
  const [falla, setFalla] = useState<string | null>(null)
  const hay = tema !== null && tema.carpeta !== null && tema.tokens > 0

  /** Crea la carpeta si falta y abre su conversación, con el pedido citado si hay uno. */
  const abrirConversacion = async (cita?: Cita) => {
    setOcupado(true)
    setFalla(null)
    try {
      const ruta = await window.iridium.hacerTema()
      if (!ruta) throw new Error('sin carpeta')
      // Lo que se haga en la conversación se ve en el momento: el tema queda prendido.
      if (!prendido) await cambiar({ temaPropio: true })
      ponerLista(await window.iridium.listarProyectos())
      if (cita) citar(ruta, cita)
      cerrarAjustes()
      abrirProyecto(ruta)
    } catch {
      setFalla(
        'No pude crear la carpeta Tema. Revisa que la carpeta de proyectos exista y se pueda escribir.',
      )
    } finally {
      setOcupado(false)
    }
  }

  return (
    <Ajuste
      titulo="Tu tema"
      detalle="Tus colores y tu letra sobre el negro. Las versiones nuevas no lo tocan."
      id="ajuste-tema"
      atributos={{ 'data-tema-propio': !hay ? 'sin' : prendido ? 'prendido' : 'apagado' }}
    >
      {!hay ? (
        <>
          <button
            type="button"
            className="boton secundario"
            disabled={ocupado}
            onClick={() => void abrirConversacion()}
          >
            Hacer mi tema con la IA
          </button>
          <span className="expl">
            Abre una conversación en la carpeta Tema: le cuentas cómo lo quieres y se ve al guardar, sin
            reiniciar.
          </span>
        </>
      ) : (
        <>
          <label className="interruptor">
            <input
              type="checkbox"
              role="switch"
              aria-label="Usar mi tema"
              aria-checked={prendido}
              checked={prendido}
              onChange={(e) => void cambiar({ temaPropio: e.target.checked })}
            />
            {prendido ? `Prendido · ${resumenTema(tema)}` : `Apagado · ${resumenTema(tema)}`}
          </label>
          <div className="juntos">
            <button
              type="button"
              className="boton secundario chico"
              disabled={ocupado}
              onClick={() => void abrirConversacion()}
            >
              <Icono nombre="editar" />
              Editar con la IA
            </button>
          </div>
          <span className="expl">
            {prendido
              ? 'Apagado, Iridium vuelve al negro y tu tema queda guardado.'
              : 'Iridium se ve en el negro; tu tema sigue guardado para cuando lo prendas.'}
          </span>
          {tema.ignorados.length > 0 && (
            <span className="expl">
              No se usan: {tema.ignorados.map((i) => `${i.nombre} (${i.motivo})`).join(', ')}.
            </span>
          )}
          {prendido && tema.problemas.length > 0 && (
            <div className="recuadro aviso" role="note">
              <Icono nombre="espera" />
              <div className="cuerpo-recuadro">
                <strong>
                  {tema.problemas.length === 1
                    ? 'Un color no se lee bien'
                    : `${tema.problemas.length} colores no se leen bien`}
                </strong>
                <span>
                  {listaProblemas(tema)}: hace falta 4,5 a 1. Hasta que se arregle, esos colores se ven como
                  en el negro.
                </span>
                <div className="acciones-recuadro">
                  <button
                    type="button"
                    className="boton secundario chico"
                    disabled={ocupado}
                    onClick={() => void abrirConversacion(citaContraste(tema))}
                  >
                    Pedirle a la IA que lo arregle
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      {falla && (
        <span className="senal rojo" role="alert">
          <Icono nombre="error" />
          {falla}
        </span>
      )}
    </Ajuste>
  )
}

export function Apariencia({ cambiar }: PropsSeccion) {
  const acento = usarEstado((s) => s.preferencias.acento)
  const prendido = usarEstado((s) => s.preferencias.temaPropio)
  const delTema = usarEstado((s) => s.tema?.cambiaAcento === true && s.tema.css !== '')
  const apagado = prendido && delTema
  return (
    <>
      <Ajuste
        titulo="Acento"
        detalle="El color de lo activo: la sección elegida, lo que espera, lo que corre"
        id="ajuste-acento"
      >
        <fieldset
          className="filtros"
          aria-labelledby="ajuste-acento"
          aria-describedby="ajuste-acento-d"
          disabled={apagado}
        >
          {ACENTOS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={acento === a.id && !apagado ? 'filtro elegido' : 'filtro'}
              aria-pressed={acento === a.id}
              onClick={() => {
                if (acento !== a.id) void cambiar({ acento: a.id })
              }}
            >
              <span className="muestra-color" style={{ background: `var(--acento-${a.id})` }} />
              {a.nombre}
            </button>
          ))}
        </fieldset>
        {apagado && <span className="expl">Lo elige tu tema. Al apagarlo, vuelve el que elijas acá.</span>}
      </Ajuste>
      <TuTema cambiar={cambiar} />
      <AjusteMascota cambiar={cambiar} />
    </>
  )
}
