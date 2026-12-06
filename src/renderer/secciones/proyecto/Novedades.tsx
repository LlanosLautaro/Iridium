// La sección Novedades de un proyecto (frente Novedades, NV-I2; maqueta docs/diseno/pantallas/novedades-proyecto.html):
// lo que cambió, un día por bloque, con quién lo hizo (el avance solo, la otra PC) y lo no visto resaltado. Abrirla deja
// todo visto para la próxima vez; mientras se mira sigue resaltado (D-251). Un cambio se abre en su lugar con el mensaje
// entero (con los códigos y las citas como enlaces) y Ver en Git.
import { Fragment, useCallback, useEffect, useState } from 'react'
import { diaCorto } from '../../../compartido/fechas'
import { type CambioProyecto, type NovedadesProyecto, porDia } from '../../../compartido/novedades'
import { usarEstado, vistaDe } from '../../estado'
import { Cabecera } from '../../ui/Cabecera'
import { Icono } from '../../ui/Icono'
import { tocarEnlace } from './enlaces'
import { usarNovedadesProyecto } from './sin-ver-novedades'

/** Cuántos días se ven de entrada; «Días anteriores» trae el resto. */
const DIAS_A_LA_VISTA = 7

const hora = (ms: number) => {
  const f = new Date(ms)
  return `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`
}

const tituloDia = (dia: string) => {
  const t = diaCorto(dia, new Date())
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}

/** Quién lo hizo: el robot y «sola» (el avance solo), «Otra PC», o nada (tu chat o vos a mano). */
function Quien({ c }: { c: CambioProyecto }) {
  if (c.quien === 'sola')
    return (
      <span className="meta" title="Lo hizo la IA sola (el avance solo)">
        <Icono nombre="robot" />
        sola · {hora(c.fecha)}
      </span>
    )
  if (c.quien === 'otra-pc')
    return (
      <span className="meta" title="Llegó de la otra PC">
        Otra PC · {hora(c.fecha)}
      </span>
    )
  return <span className="meta">{hora(c.fecha)}</span>
}

/** Abre el commit en Git, en el Historial, con sus archivos a la vista. */
function verEnGit(ruta: string, commit: string) {
  const s = usarEstado.getState()
  const v = vistaDe(s.vistas, ruta)
  s.abrirSeccion(ruta, 'git')
  s.cambiarVista(ruta, {
    gitAbiertos: v.gitAbiertos.includes(commit) ? v.gitAbiertos : [...v.gitAbiertos, commit],
    gitPlegadas: v.gitPlegadas.filter((p) => p !== 'historial'),
  })
}

export function Novedades({ ruta }: { ruta: string }) {
  const visible = usarEstado(
    (s) => s.proyectoAbierto === ruta && vistaDe(s.vistas, ruta).seccion === 'novedades',
  )
  const vistas = usarNovedadesProyecto((s) => s.vistas)
  const [datos, setDatos] = useState<NovedadesProyecto | null | undefined>(undefined)
  const [abiertos, setAbiertos] = useState<string[]>([])
  const [todos, setTodos] = useState(false)

  // Al entrar: se lee con lo no visto resaltado y queda visto para la próxima vez (sigue resaltado mientras se mira).
  const leer = useCallback(async () => {
    const n = await window.iridium.novedadesProyecto(ruta, true).catch(() => null)
    setDatos(n)
    if (n && n.sinVer > 0) vistas(ruta)
  }, [ruta, vistas])
  useEffect(() => {
    if (visible) void leer()
  }, [visible, leer])

  const alternar = (h: string) => setAbiertos((a) => (a.includes(h) ? a.filter((x) => x !== h) : [...a, h]))
  const dias = datos ? porDia(datos.cambios) : []
  const aLaVista = todos ? dias : dias.slice(0, DIAS_A_LA_VISTA)
  const sinVer = datos?.sinVer ?? 0

  return (
    <>
      <Cabecera
        titulo="Novedades"
        cuenta={sinVer > 0 ? <span className="cuenta">{sinVer} sin ver</span> : undefined}
        vacia={
          datos === null
            ? 'Este proyecto todavía no tiene commits: lo que cambie va a aparecer acá, un día por bloque.'
            : undefined
        }
      />
      <div className="novedades-proyecto">
        {aLaVista.map((d) => (
          <section key={d.dia} className="bloque dia-novedades" aria-label={tituloDia(d.dia)}>
            <h2 className="bloque-titulo">{tituloDia(d.dia)}</h2>
            <ul className="cambios">
              {d.cambios.map((c) => {
                const abierto = abiertos.includes(c.commit)
                const cuerpo = `novedad-${c.commit.slice(0, 12)}`
                return (
                  <Fragment key={c.commit}>
                    <li className="fila-cambio">
                      <button
                        type="button"
                        className={[
                          'cambio',
                          c.sinVer && 'sin-ver',
                          !c.frente && 'sin-frente',
                          abierto && 'abierto',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        aria-expanded={abierto}
                        aria-controls={cuerpo}
                        title={abierto ? undefined : c.mensaje}
                        onClick={() => alternar(c.commit)}
                      >
                        {c.frente && <span className="frente">{c.frente}</span>}
                        <span className="que">{c.frase}</span>
                        <Quien c={c} />
                      </button>
                    </li>
                    {abierto && (
                      <li className="cuerpo-cambio" id={cuerpo}>
                        {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: solo delega los clics de los enlaces de adentro, que ya son enfocables. */}
                        <div
                          className="texto-doc conversacion mensaje-novedad"
                          onClick={(e) => tocarEnlace(e, ruta)}
                          // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
                          dangerouslySetInnerHTML={{ __html: c.html ?? '' }}
                        />
                        <div className="pie-fila">
                          <button
                            type="button"
                            className="boton sin-fondo chico"
                            onClick={() => verEnGit(ruta, c.commit)}
                          >
                            Ver en Git
                          </button>
                        </div>
                      </li>
                    )}
                  </Fragment>
                )
              })}
            </ul>
          </section>
        ))}
        {!todos && dias.length > DIAS_A_LA_VISTA && (
          <button
            type="button"
            className="boton sin-fondo chico mas-versiones"
            onClick={() => setTodos(true)}
          >
            Días anteriores
          </button>
        )}
      </div>
    </>
  )
}
