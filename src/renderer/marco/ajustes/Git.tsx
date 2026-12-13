// Ajustes › Git (T-153, D-222; maqueta docs/diseno/pantallas/ajustes.html › Git): la sincronización sola, por
// proyecto. Uno por fila, los que tienen su rama en GitHub (u otro remoto), con cómo salió la última vez; prendida
// de entrada. El proyecto abierto va primero.
import { useEffect, useState } from 'react'
import { fechaExacta, fechaRelativa } from '../../../compartido/fechas'
import type { SincroniaGit } from '../../../compartido/puente'
import { textoDeSincronia } from '../../../compartido/sincronia'
import { tarjetaDe, usarEstado } from '../../estado'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'

/** Cada cuánto se relee lo último de cada proyecto mientras la sección está a la vista. */
const RELEER_MS = 15_000

const PROBLEMAS: SincroniaGit['resultado'][] = ['choca', 'separada', 'error', 'sin-conexion']

export function Git({ cambiar }: PropsSeccion) {
  const lista = usarEstado((s) => s.lista)
  const abierto = usarEstado((s) => (s.seccion === 'proyecto' ? s.proyectoAbierto : null))
  const apagadas = usarEstado((s) => s.preferencias.sincroniaApagada)
  const [sincronias, setSincronias] = useState<{ ruta: string; sincronia: SincroniaGit }[] | null>(null)

  useEffect(() => {
    let vivo = true
    const leer = () => void window.iridium.sincronias().then((s) => vivo && setSincronias(s))
    leer()
    const t = window.setInterval(leer, RELEER_MS)
    return () => {
      vivo = false
      window.clearInterval(t)
    }
  }, [])

  const filas = (sincronias ?? [])
    .map((s) => ({ ...s, nombre: tarjetaDe(lista, s.ruta)?.nombre }))
    .filter((s): s is typeof s & { nombre: string } => s.nombre !== undefined)
    .sort((a, b) =>
      a.ruta === abierto ? -1 : b.ruta === abierto ? 1 : a.nombre.localeCompare(b.nombre, 'es'),
    )

  return (
    <>
      <p className="expl intro-git">
        Sincronización automática con GitHub: cada commit sube solo y lo nuevo de GitHub baja solo. Si hay
        cambios de los dos lados, se juntan cuando no tocan las mismas líneas. Los cambios sin commit no se
        suben. Solo los proyectos que están en GitHub (u otro remoto). Mientras la IA trabaja en un proyecto,
        espera a que termine.
      </p>
      {sincronias === null && <p className="expl">Leyendo…</p>}
      {sincronias !== null && filas.length === 0 && (
        <p className="expl">
          Todavía no hay proyectos en GitHub, o Iridium no terminó de mirarlos (lo hace al abrir y cada cinco
          minutos).
        </p>
      )}
      {filas.map(({ ruta, nombre, sincronia }) => {
        const prendida = !apagadas.includes(ruta)
        const id = `ajuste-git-${encodeURIComponent(ruta)}`
        const problema = PROBLEMAS.includes(sincronia.resultado)
        return (
          <Ajuste
            key={ruta}
            titulo={nombre}
            detalle={
              <span className={problema ? 'ambar' : undefined} title={fechaExacta(sincronia.cuando)}>
                {textoDeSincronia(sincronia, 'GitHub', fechaRelativa(sincronia.cuando, Date.now()))}
              </span>
            }
            id={id}
            clase="sincronia-proyecto"
            atributos={{ 'data-ruta': ruta }}
          >
            <label className="interruptor">
              <input
                type="checkbox"
                role="switch"
                aria-checked={prendida}
                aria-labelledby={id}
                aria-describedby={`${id}-d`}
                checked={prendida}
                onChange={(e) =>
                  void cambiar({
                    sincroniaApagada: e.target.checked
                      ? apagadas.filter((r) => r !== ruta)
                      : [...apagadas, ruta],
                  })
                }
              />
              {prendida ? 'Prendida' : 'Apagada'}
            </label>
            {!prendida && (
              <span className="expl">Solo baja lo que se pone encima; juntar y subir, con Sincronizar.</span>
            )}
          </Ajuste>
        )
      })}
    </>
  )
}
