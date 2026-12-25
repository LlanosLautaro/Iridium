// Ajustes › Este proyecto (frente Abrir, AB-4; el avance solo, Frentes FS-3; `modulos/abrir/ux.md` › Ajustes del proyecto): solo dentro de un
// proyecto. La actualización automática: el interruptor, la última vez y Actualizar ahora; si el proyecto no marca
// cómo se arma, para qué sirve y que su IA lo puede preparar (T-106). Debajo, En la tienda (T-182): publicar, poner al
// día y sacar la app del proyecto, solo para el dueño del catálogo.
import { useState } from 'react'
import type { ActualizacionProyecto } from '../../../compartido/puente'
import { tarjetaDe, usarEstado } from '../../estado'
import { TEXTO_ESPERA } from '../../secciones/proyectos/Tarjeta'
import { EnLaTiendaAjuste } from '../../secciones/tienda/Publicar'
import { Icono } from '../../ui/Icono'
import { cuandoFue } from '../../ui/tiempo'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'
import { PluginsProyecto } from './PluginsProyecto'

/** «Actualizada hoy a las 14:02», «Falló hoy a las 14:02», «Actualizándose…» (AB-4). */
export function ultimaVez(a: ActualizacionProyecto): string {
  if (a.armando !== null) return 'Actualizándose…'
  if (a.espera) return `Hay cambios sin poner. ${TEXTO_ESPERA[a.espera]}.`
  const u = a.ultimo
  if (!u) return 'Todavía no se armó desde Iridium.'
  const cuando = cuandoFue(u.cuando)
  if (u.resultado === 'ok') return `Actualizada ${cuando}`
  if (u.resultado === 'lista') return `Versión nueva lista ${cuando}: entra cuando cierres la app.`
  if (u.resultado === 'ocupada')
    return `No se pudo ${cuando}: estaba abierta. Se actualiza cuando la cierres.`
  return `Falló ${cuando}`
}

function Actualizacion({ cambiar }: PropsSeccion) {
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const nombre = usarEstado((s) => tarjetaDe(s.lista, s.proyectoAbierto)?.nombre)
  const a = usarEstado((s) => (s.proyectoAbierto ? s.actualizaciones[s.proyectoAbierto] : undefined))
  const apagadas = usarEstado((s) => s.preferencias.actualizacionApagada)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const [pidiendo, setPidiendo] = useState(false)
  if (!ruta) return null
  if (!a)
    return (
      <Ajuste titulo="Actualización automática" clase="actualizacion-proyecto">
        <span className="expl">
          Para las apps de escritorio: Iridium las arma solas cuando tienen cambios y están cerradas. Este
          proyecto todavía no está preparado; pídeselo a su IA («prepara cómo se arma la app»).
        </span>
      </Ajuste>
    )
  const prendida = !apagadas.includes(ruta)
  const actualizar = async () => {
    setPidiendo(true)
    try {
      await window.iridium.actualizarAhora(ruta)
    } finally {
      setPidiendo(false)
    }
  }
  return (
    <Ajuste
      titulo="Actualización automática"
      detalle={
        a.conLaAppAbierta
          ? `Arma ${nombre ?? 'la app'} sola cuando tiene cambios, aunque esté abierta (la versión nueva entra al cerrarla), sin IA y sin gastar uso`
          : `Arma ${nombre ?? 'la app'} sola cuando tiene cambios y está cerrada, sin IA y sin gastar uso`
      }
      id="ajuste-actualizacion"
      clase="actualizacion-proyecto"
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-checked={prendida}
          aria-labelledby="ajuste-actualizacion"
          checked={prendida}
          onChange={(e) =>
            void cambiar({
              actualizacionApagada: e.target.checked
                ? apagadas.filter((r) => r !== ruta)
                : [...apagadas, ruta],
            })
          }
        />
        {prendida ? 'Prendida' : 'Apagada'}
      </label>
      <span className={a.fallo ? 'expl ultima fallo' : 'expl ultima'}>
        {ultimaVez(a)}
        {a.ultimo && a.ultimo.resultado !== 'ok' && a.ultimo.resultado !== 'lista' && a.armando === null && (
          <>
            {' · '}
            <button
              type="button"
              className="enlace"
              onClick={() => {
                // La consola se abre abajo: con Ajustes encima no se veía.
                cerrarAjustes()
                void window.iridium.consolaArmado(ruta)
              }}
            >
              Ver la consola
            </button>
          </>
        )}
      </span>
      <button
        type="button"
        className="boton sin-fondo chico"
        disabled={pidiendo || a.armando !== null}
        onClick={() => void actualizar()}
      >
        <Icono nombre="sync" gira={a.armando !== null} />
        Actualizar ahora
      </button>
    </Ajuste>
  )
}

/** El avance solo de este proyecto (FS-3): prendido de entrada; apagado, no se toma nada de acá. */
function AvanceDelProyecto({ cambiar }: PropsSeccion) {
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const apagados = usarEstado((s) => s.preferencias.avanceApagado)
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos)
  if (!ruta) return null
  // Por encargos (D-414) no avanza solo: se saca desde el menú de su tarjeta.
  const conEncargos = porEncargos.includes(ruta)
  const prendido = !conEncargos && !apagados.proyectos.includes(ruta)
  return (
    <Ajuste
      titulo="Avance solo"
      detalle="Si la IA puede seguir sola los pasos marcados de este proyecto"
      id="ajuste-avance-proyecto"
      clase="avance-proyecto"
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-checked={prendido}
          aria-labelledby="ajuste-avance-proyecto"
          checked={prendido}
          disabled={conEncargos}
          onChange={(e) =>
            void cambiar({
              avanceApagado: {
                ...apagados,
                proyectos: e.target.checked
                  ? apagados.proyectos.filter((r) => r !== ruta)
                  : [...apagados.proyectos, ruta],
              },
            })
          }
        />
        {prendido ? 'Prendido' : 'Apagado'}
      </label>
      <span className="expl">
        {conEncargos
          ? 'Este proyecto trabaja por encargos: el avance solo no lo toma. Se saca con el clic derecho en su tarjeta.'
          : 'Apagado, no toma nada de este proyecto, tampoco tus respuestas. Mientras el de Ajustes › Capacidades esté apagado, no avanza en ningún proyecto.'}
      </span>
    </Ajuste>
  )
}

export function EsteProyecto({ cambiar }: PropsSeccion) {
  return (
    <>
      <Actualizacion cambiar={cambiar} />
      <EnLaTiendaAjuste />
      <PluginsProyecto />
      <AvanceDelProyecto cambiar={cambiar} />
    </>
  )
}
