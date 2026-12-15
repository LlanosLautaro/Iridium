// Ajustes › Apariencia › Mascota (frente Mascotas, MS-W2, MS-8; maqueta diseno/pantallas/mascotas-ajustes.html): una
// sola elección entre Ninguna (como viene), las de Iridium y las propias, con la Opción de mascota (PZ-21). Al pasar el
// mouse o con el foco, cada una recorre sus diez animaciones y dice cuál muestra; con «menos movimiento», las mismas
// poses, quietas. Elegir la guarda en `config.json` y el chat la usa en el acto. Las propias (MS-I2): Crear la mía abre
// la carpeta nueva con su conversación; con una tuya marcada, Editar con la IA y Borrar (con la confirmación en la fila).
// Una tuya que no se puede mostrar (trae algo que no es dibujo o quedó rota) se ve con el hueco y no se puede elegir.
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import {
  ANIMACIONES,
  type Animacion,
  DATOS_ANIMACION,
  type MascotaElegida,
  type MascotaVista,
} from '../../../compartido/mascotas'
import { usarEstado } from '../../estado'
import { citaLoQueSobra, citaRoto, frase } from '../../secciones/proyecto/VistaMascota'
import { Icono } from '../../ui/Icono'
import { Mascota } from '../../ui/Mascota'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'

/** Cada cuánto cambia de animación al pasar el mouse. */
const PASO_MS = 1500

const mismaElegida = (a: MascotaElegida, b: MascotaElegida) =>
  a === b || (a !== null && b !== null && a.de === b.de && a.id === b.id)

function OpcionMascota({
  mascota,
  elegida,
  enfocable,
  alElegir,
}: {
  mascota: MascotaVista
  elegida: boolean
  enfocable: boolean
  alElegir(): void
}) {
  const [recorre, setRecorre] = useState<Animacion | null>(null)
  const reloj = useRef<number | null>(null)
  const parar = () => {
    if (reloj.current !== null) window.clearInterval(reloj.current)
    reloj.current = null
    setRecorre(null)
  }
  const empezar = () => {
    if (reloj.current !== null) return
    let i = 0
    setRecorre(ANIMACIONES[0])
    reloj.current = window.setInterval(() => {
      i = (i + 1) % ANIMACIONES.length
      setRecorre(ANIMACIONES[i] ?? 'dormida')
    }, PASO_MS)
  }
  useEffect(
    () => () => {
      if (reloj.current !== null) window.clearInterval(reloj.current)
    },
    [],
  )
  const propia = mascota.de === 'propia'
  return (
    // biome-ignore lint/a11y/useSemanticElements: un radio dibujado como tarjeta (PZ-21), como en la maqueta.
    <button
      type="button"
      className="opcion-mascota"
      role="radio"
      aria-checked={elegida}
      tabIndex={enfocable ? 0 : -1}
      title={mascota.nombre}
      data-mascota={mascota.id}
      onClick={alElegir}
      onMouseEnter={empezar}
      onMouseLeave={parar}
      onFocus={empezar}
      onBlur={parar}
    >
      <Mascota mascota={mascota} animacion={recorre ?? 'dormida'} />
      <span className="nombre">{mascota.nombre}</span>
      <span className="anim">{recorre ? DATOS_ANIMACION[recorre].nombre : propia ? 'tuya' : ''}</span>
    </button>
  )
}

/** Una tuya que no se puede mostrar: el hueco con el aviso y «no se muestra»; se puede marcar, no elegir. */
function OpcionRota({
  mascota,
  marcada,
  enfocable,
  alMarcar,
}: {
  mascota: MascotaVista
  marcada: boolean
  enfocable: boolean
  alMarcar(): void
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: un radio dibujado como tarjeta (PZ-21), como en la maqueta.
    <button
      type="button"
      className="opcion-mascota rota"
      role="radio"
      aria-checked={marcada}
      tabIndex={enfocable ? 0 : -1}
      title={mascota.nombre}
      data-mascota={mascota.id}
      onClick={alMarcar}
    >
      <span className="hueco">
        <Icono nombre="espera" />
      </span>
      <span className="nombre">{mascota.nombre}</span>
      <span className="anim">no se muestra</span>
    </button>
  )
}

export function AjusteMascota({ cambiar }: PropsSeccion) {
  const elegida = usarEstado((s) => s.preferencias.mascota)
  const lista = usarEstado((s) => s.mascotas)
  const ponerMascotas = usarEstado((s) => s.ponerMascotas)
  const ponerLista = usarEstado((s) => s.ponerLista)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const citar = usarEstado((s) => s.citar)
  const cerrarPestana = usarEstado((s) => s.cerrarPestana)
  const grupo = useRef<HTMLDivElement>(null)
  // Una tuya que no se puede mostrar se marca sin elegirla, para ver su aviso, editarla o borrarla.
  const [rotaMarcada, setRotaMarcada] = useState<string | null>(null)
  const [confirmar, setConfirmar] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [falla, setFalla] = useState<string | null>(null)

  const propias = lista?.propias ?? []
  const todas: MascotaVista[] = lista ? [...lista.iridium, ...propias] : []
  const opciones: MascotaElegida[] = [null, ...todas.map((m) => ({ de: m.de, id: m.id }))]
  const marcadaRota = propias.find((m) => m.id === rotaMarcada && !m.sePuedeMostrar) ?? null
  const marcada = Math.max(
    0,
    opciones.findIndex((o) =>
      marcadaRota ? o?.de === 'propia' && o.id === marcadaRota.id : mismaElegida(o, elegida),
    ),
  )
  // La tuya marcada: la rota que se tocó o la elegida, si es propia.
  const tuya =
    marcadaRota ?? (elegida?.de === 'propia' ? (propias.find((m) => m.id === elegida.id) ?? null) : null)

  const elegir = (o: MascotaElegida) => {
    setConfirmar(false)
    setFalla(null)
    const m = o?.de === 'propia' ? propias.find((x) => x.id === o.id) : null
    if (m && !m.sePuedeMostrar) {
      setRotaMarcada(m.id)
      return
    }
    setRotaMarcada(null)
    if (!mismaElegida(o, elegida)) void cambiar({ mascota: o })
  }

  /** Abre la carpeta de una propia con su conversación (y el pedido citado, si hay uno). */
  const abrirCarpeta = async (carpeta: string, cita?: ReturnType<typeof citaRoto>) => {
    ponerLista(await window.iridium.listarProyectos())
    if (cita) citar(carpeta, cita)
    cerrarAjustes()
    abrirProyecto(carpeta)
  }

  const crear = async () => {
    setOcupado(true)
    setFalla(null)
    try {
      const carpeta = await window.iridium.crearMascota()
      ponerMascotas(await window.iridium.mascotas())
      await abrirCarpeta(carpeta)
    } catch {
      setFalla(
        'No pude crear la carpeta de la mascota. Revisa que la carpeta de datos de Iridium se pueda escribir.',
      )
    } finally {
      setOcupado(false)
    }
  }

  const borrar = async (m: MascotaVista) => {
    setOcupado(true)
    setFalla(null)
    try {
      ponerMascotas(await window.iridium.borrarMascota(m.id))
      // Su pestaña se cierra: la carpeta ya no está.
      if (m.carpeta) cerrarPestana(m.carpeta)
      if (elegida?.de === 'propia' && elegida.id === m.id) await cambiar({ mascota: null })
      setRotaMarcada(null)
      setConfirmar(false)
      ponerLista(await window.iridium.listarProyectos())
      // El botón que tenía el foco ya no está: vuelve al grupo, así Escape sigue cerrando Ajustes.
      grupo.current?.querySelector<HTMLButtonElement>('[role="radio"][aria-checked="true"]')?.focus()
    } catch (e) {
      setFalla(
        String(e).includes('trabajando')
          ? `No pude borrar a ${m.nombre}: la IA está trabajando en su conversación. Espera a que termine o detenla.`
          : `No pude borrar a ${m.nombre}. Revisa que su carpeta no esté abierta en otro programa.`,
      )
    } finally {
      setOcupado(false)
    }
  }

  // Una sola elección (radiogroup): las flechas pasan de una a otra y la eligen, como en un grupo de radios.
  const alTeclear = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0
    if (paso === 0) return
    e.preventDefault()
    const i = (marcada + paso + opciones.length) % opciones.length
    elegir(opciones[i] ?? null)
    const botones = grupo.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
    botones?.[i]?.focus()
  }

  // Lo que se le pide a la IA sobre la tuya marcada: sacar lo que sobra o arreglar el dibujo roto.
  const aviso =
    tuya && tuya.roto
      ? {
          texto: 'El dibujo no se puede leer: quedó a medio escribir.',
          cita: citaRoto(),
          boton: 'Pedirle a la IA que lo arregle',
        }
      : tuya && tuya.sobra.length > 0
        ? {
            texto: `${tuya.nombre} trae algo que no es dibujo: ${frase(tuya.sobra).toLowerCase()}. Iridium no lo muestra hasta que la IA lo saque.`,
            cita: citaLoQueSobra(tuya),
            boton: 'Pedirle a la IA que lo saque',
          }
        : null

  return (
    <Ajuste
      titulo="Mascota"
      detalle="Te acompaña en el chat mientras la IA trabaja y cambia según lo que hace. Moverla no gasta uso."
      id="ajuste-mascota"
    >
      <div
        ref={grupo}
        className="mascotas"
        role="radiogroup"
        aria-labelledby="ajuste-mascota"
        tabIndex={-1}
        onKeyDown={alTeclear}
      >
        {/* biome-ignore lint/a11y/useSemanticElements: un radio dibujado como tarjeta (PZ-21), como en la maqueta. */}
        <button
          type="button"
          className="opcion-mascota"
          role="radio"
          aria-checked={elegida === null && !marcadaRota}
          tabIndex={marcada === 0 ? 0 : -1}
          data-mascota="ninguna"
          onClick={() => elegir(null)}
        >
          <span className="hueco">
            <Icono nombre="x" />
          </span>
          <span className="nombre">Ninguna</span>
          <span className="anim" />
        </button>
        {todas.map((m, i) =>
          m.sePuedeMostrar ? (
            <OpcionMascota
              key={`${m.de}:${m.id}`}
              mascota={m}
              elegida={!marcadaRota && mismaElegida(elegida, { de: m.de, id: m.id })}
              enfocable={marcada === i + 1}
              alElegir={() => elegir({ de: m.de, id: m.id })}
            />
          ) : (
            <OpcionRota
              key={`${m.de}:${m.id}`}
              mascota={m}
              marcada={marcadaRota?.id === m.id}
              enfocable={marcada === i + 1}
              alMarcar={() => elegir({ de: m.de, id: m.id })}
            />
          ),
        )}
        <button
          type="button"
          className="opcion-mascota crear"
          disabled={ocupado}
          data-mascota="crear"
          onClick={() => void crear()}
        >
          <span className="hueco">
            <Icono nombre="mas" />
          </span>
          <span className="nombre">Crear la mía</span>
          <span className="anim" />
        </button>
      </div>
      {tuya && aviso && (
        <div className="recuadro aviso" role="note">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <span>{aviso.texto}</span>
            <div className="acciones-recuadro">
              <button
                type="button"
                className="boton secundario chico"
                onClick={() => tuya.carpeta && void abrirCarpeta(tuya.carpeta, aviso.cita)}
              >
                {aviso.boton}
              </button>
            </div>
          </div>
        </div>
      )}
      {tuya &&
        (confirmar ? (
          <div className="juntos confirmar-mascota">
            <span>¿Borrar a {tuya.nombre}? Se borran su dibujo y su conversación.</span>
            <button
              type="button"
              className="boton principal peligroso chico"
              disabled={ocupado}
              onClick={() => void borrar(tuya)}
            >
              Borrar a {tuya.nombre}
            </button>
            <button type="button" className="boton sin-fondo chico" onClick={() => setConfirmar(false)}>
              Cancelar
            </button>
          </div>
        ) : (
          <div className="juntos">
            <button
              type="button"
              className="boton secundario chico"
              onClick={() => tuya.carpeta && void abrirCarpeta(tuya.carpeta)}
            >
              <Icono nombre="editar" />
              Editar con la IA
            </button>
            <button type="button" className="boton sin-fondo chico" onClick={() => setConfirmar(true)}>
              Borrar
            </button>
          </div>
        ))}
      {falla && (
        <span className="senal rojo" role="alert">
          {falla}
        </span>
      )}
      <span className="expl">
        Al pasar el mouse por una, recorre sus animaciones. Con «menos movimiento» de Windows prendido, cambia
        de pose sin moverse.
      </span>
    </Ajuste>
  )
}
