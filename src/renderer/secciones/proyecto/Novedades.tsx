// La sección Novedades de un proyecto (frente Novedades, T-214, Q-428): lo mismo que el cartel «Mientras no estabas»,
// de este proyecto, sin irse al tocar Listo y con el ancho de la ventana para cuando hubo mucho avance. Lo que la IA
// avanzó sola o abrió el arranque, con lo que dejó, y las veces que la app se armó sola, de los últimos 7 días, un día
// por bloque. Lo sin ver sale resaltado mientras se mira; al entrar queda visto para la próxima vez.
import { useEffect, useState } from 'react'
import { diaCorto } from '../../../compartido/fechas'
import { type NovedadProyecto, porDia } from '../../../compartido/novedades-proyecto'
import type { ArmadoSinUsarVista, RenglonArranqueVista } from '../../../compartido/puente'
import { usarEstado, vistaDe } from '../../estado'
import { queDejo } from '../../marco/arranque'
import { Cabecera } from '../../ui/Cabecera'
import { Icono } from '../../ui/Icono'
import { hora } from '../../ui/tiempo'
import { usarNovedadesProyecto, useNovedadesDe } from './sin-ver-novedades'

const tituloDia = (dia: string) => {
  const t = diaCorto(dia, new Date())
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}

/** Lo sin ver no se dice solo con el color y el punto: el lector de pantalla lo lee antes de la hora. */
const SinVer = () => <span className="solo-lector">Sin ver, </span>

/** Un momento del avance solo o del arranque: el paso, dónde trabajó y lo que dejó. */
function FilaAvance({ ruta, r, sinVer }: { ruta: string; r: RenglonArranqueVista; sinVer: boolean }) {
  const irASeccion = usarEstado((s) => s.irASeccion)
  const p = r.proyecto
  if (!p) return null
  // Lo tomó el avance solo (FS-5) o lo abrió el arranque del período (AR-4).
  const solo = r.avance !== undefined
  const sinUso = r.agotado && p.estado === 'error'
  const estado = sinUso
    ? 'se quedó sin uso, sigue cuando se libere'
    : p.frenan > 0
      ? `${queDejo(p)} · ${p.frenan === 1 ? (p.preguntas === 1 ? 'frena' : 'una frena') : `${p.frenan} frenan`}`
      : queDejo(p)
  const texto = r.avance ? r.avance.texto : 'Procesó tus respuestas de la Bandeja'
  return (
    <li className={['novedad', sinVer && 'sin-ver'].filter(Boolean).join(' ')} data-demo="novedad">
      <span className="cuando">
        {sinVer && <SinVer />}
        {hora(r.cuando)}
      </span>
      <span className="que">
        <span className="quien" title={solo ? 'Lo hizo la IA sola (el avance solo)' : 'Lo abrió el arranque'}>
          <Icono nombre={solo ? 'robot' : 'reloj'} etiqueta={solo ? 'La IA sola' : 'El arranque'} />
        </span>
        {r.avance && <span className="frente">{r.avance.frente}</span>}
        <span className="texto">{texto}</span>
        {r.enCopia && <span className="marca">en paralelo</span>}
        {r.sinJuntar && <span className="marca sin-juntar">no se pudo juntar</span>}
      </span>
      <span
        className={[
          'estado',
          sinUso ? 'sin-uso' : p.frenan > 0 ? 'frena' : p.estado === 'error' ? 'fallo' : null,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {estado}
      </span>
      <span className="accion">
        {p.preguntas > 0 && (
          <button
            type="button"
            className="boton sin-fondo chico"
            // Con varios pasos con preguntas, el lector de pantalla dice de cuál es cada botón.
            aria-label={`Ver en la Bandeja lo que dejó «${texto}»`}
            onClick={() => irASeccion(ruta, 'pendientes')}
          >
            Ver en la Bandeja
          </button>
        )}
      </span>
    </li>
  )
}

/** Una vez que la app del proyecto se armó sola (frente Abrir, T-86): se actualizó, quedó lista o no se pudo. */
function FilaArmado({ a, sinVer }: { a: ArmadoSinUsarVista; sinVer: boolean }) {
  const fallo = a.resultado === 'falla'
  const lista = a.resultado === 'lista'
  return (
    <li className={['novedad', sinVer && 'sin-ver'].filter(Boolean).join(' ')} data-demo="novedad">
      <span className="cuando">
        {sinVer && <SinVer />}
        {hora(a.cuando)}
      </span>
      <span className="que">
        <span className="quien" title="Lo hizo Iridium solo">
          <Icono nombre="play" etiqueta="Iridium solo" />
        </span>
        <span className="texto">
          {fallo
            ? 'La app no se pudo actualizar'
            : lista
              ? 'La versión nueva de la app está lista: entra cuando la cierres'
              : 'La app se actualizó'}
          {/* Con el ancho de la sección, el motivo se lee entero (en el cartel iba al pasar el mouse). */}
          {fallo && a.motivo && <span className="motivo">{a.motivo}</span>}
        </span>
      </span>
      {/* El texto ya dice cómo salió: a la derecha, solo la falla. */}
      <span className={['estado', fallo && 'fallo'].filter(Boolean).join(' ')}>{fallo ? 'falló' : ''}</span>
      <span className="accion" />
    </li>
  )
}

function Fila({ ruta, n, resaltada }: { ruta: string; n: NovedadProyecto; resaltada: boolean }) {
  return n.tipo === 'avance' ? (
    <FilaAvance ruta={ruta} r={n.r} sinVer={resaltada} />
  ) : (
    <FilaArmado a={n.a} sinVer={resaltada} />
  )
}

export function Novedades({ ruta }: { ruta: string }) {
  const visible = usarEstado(
    (s) => s.proyectoAbierto === ruta && vistaDe(s.vistas, ruta).seccion === 'novedades',
  )
  const vistas = usarNovedadesProyecto((s) => s.vistas)
  const leido = usarNovedadesProyecto((s) => s.vistos !== null)
  const { renglones } = useNovedadesDe(ruta)
  // Lo que estaba sin ver al entrar (o llegó mientras se mira) sigue resaltado hasta salir (D-251).
  const [resaltadas, setResaltadas] = useState<ReadonlySet<string>>(new Set())
  const sinVer = renglones.filter((n) => n.sinVer)
  const ultimo = renglones[0]?.cuando ?? null
  const claves = sinVer.map((n) => n.clave).join(' ')

  // biome-ignore lint/correctness/useExhaustiveDependencies: `claves` resume `sinVer`.
  useEffect(() => {
    if (!visible) {
      setResaltadas(new Set())
      return
    }
    if (!leido || ultimo === null) return
    if (sinVer.length > 0) setResaltadas((antes) => new Set([...antes, ...sinVer.map((n) => n.clave)]))
    vistas(ruta, ultimo)
  }, [visible, leido, ultimo, claves, ruta, vistas])

  const cuenta = resaltadas.size
  return (
    <>
      <Cabecera
        titulo="Novedades"
        cuenta={cuenta > 0 ? <span className="cuenta">{cuenta} sin ver</span> : undefined}
        vacia={
          renglones.length === 0
            ? 'En los últimos 7 días la IA no avanzó sola en este proyecto. Lo que haga mientras no estás va a quedar acá, un día por bloque.'
            : undefined
        }
      />
      {renglones.length > 0 && (
        <div className="novedades-proyecto">
          <p className="nota-novedades">Lo que pasó mientras no estabas, de los últimos 7 días.</p>
          {porDia(renglones).map((d) => (
            <section key={d.dia} className="bloque dia-novedades" aria-label={tituloDia(d.dia)}>
              <h2 className="bloque-titulo">{tituloDia(d.dia)}</h2>
              <ul className="novedades">
                {d.renglones.map((n) => (
                  <Fila key={n.clave} ruta={ruta} n={n} resaltada={resaltadas.has(n.clave)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  )
}
