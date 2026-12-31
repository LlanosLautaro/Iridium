// Ajustes › Guías (frente Demo, T-216, D-364; maqueta docs/diseno/pantallas/guia-ajustes.html): todo lo que enseña,
// junto. Arriba, Tu primer proyecto (la demo, que antes estaba en Capacidades); debajo, Cada sección: una fila por guía
// con para qué sirve, cuántos pasos tiene y si ya se vio, con Ver al pasar el mouse. Las guías de un proyecto se miran
// sobre el abierto o el último que abriste; Cambiar elige otro. Ver cierra Ajustes (salvo la de Ajustes) y empieza.
import { useState } from 'react'
import { detalleGuia, GUIAS, porQueNo } from '../../../compartido/guias'
import type { TarjetaProyecto } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import type { PropsSeccion } from '../Ajustes'
import { usarDemo } from '../demo/estadoDemo'
import { MenuModeloDemo, nombreIa } from '../demo/MenuModeloDemo'
import { Ajuste } from './Ajuste'

export function Guias(_: PropsSeccion) {
  return (
    <div className="guias-ajustes">
      <FilaDemo />
      <h4>Cada sección</h4>
      <CadaSeccion />
    </div>
  )
}

const igual = (a: string | null | undefined, b: string | null | undefined) =>
  !!a && !!b && a.replaceAll('\\', '/').toLowerCase() === b.replaceAll('\\', '/').toLowerCase()

/** Los proyectos sobre los que se puede mirar una guía: con framework, sin archivar. */
function useProyectosConGuia(): TarjetaProyecto[] {
  const lista = usarEstado((s) => s.lista)
  if (lista?.tipo !== 'lista') return []
  return lista.proyectos.filter((p) => p.framework !== null && !p.archivado && !p.mascota)
}

/** El abierto; si no, el último que se abrió (o el último de las pestañas); si no, el primero. */
function useProyectoDeGuias(proyectos: TarjetaProyecto[], elegido: string | null): TarjetaProyecto | null {
  const abierto = usarEstado((s) => (s.seccion === 'proyecto' ? s.proyectoAbierto : null))
  const ultimo = usarEstado((s) => s.preferencias.abierto)
  const pestanas = usarEstado((s) => s.preferencias.pestanas)
  for (const r of [elegido, abierto, ultimo, ...[...pestanas].reverse()]) {
    const p = proyectos.find((x) => igual(x.ruta, r))
    if (p) return p
  }
  return proyectos[0] ?? null
}

const NINGUNA: string[] = []

function CadaSeccion() {
  const vistas = usarDemo((s) => s.demo?.guias ?? NINGUNA)
  const verGuia = usarDemo((s) => s.verGuia)
  const hayTienda = usarEstado((s) => s.hayTienda)
  const proyectos = useProyectosConGuia()
  const [elegido, setElegido] = useState<string | null>(null)
  const proyecto = useProyectoDeGuias(proyectos, elegido)
  return (
    <>
      <div className="sobre-guias">
        <span>Un minuto cada una, sin IA.</span>
        {proyecto ? (
          <>
            <span>
              Se miran sobre <b>{proyecto.nombre}</b>
            </span>
            {proyectos.length > 1 && (
              <Menu boton="Cambiar" titulo="Elegir el proyecto de las guías" enLista>
                {(cerrar) => (
                  <>
                    {proyectos.map((p) => (
                      <button
                        key={p.ruta}
                        type="button"
                        role="menuitem"
                        className={p.ruta === proyecto.ruta ? 'actual' : undefined}
                        onClick={() => {
                          setElegido(p.ruta)
                          cerrar()
                        }}
                      >
                        <span className="principal-fila">
                          <span className="titulo-fila">{p.nombre}</span>
                        </span>
                        {p.ruta === proyecto.ruta && (
                          <span className="meta">
                            <Icono nombre="check" />
                          </span>
                        )}
                      </button>
                    ))}
                  </>
                )}
              </Menu>
            )}
          </>
        ) : (
          <span>Las de un proyecto necesitan uno.</span>
        )}
      </div>
      <div className="filas con-lineas guias" data-demo="lista-guias">
        {GUIAS.filter((g) => !g.soloConTienda || hayTienda).map((g) => {
          const no = porQueNo(g, proyecto)
          return (
            <div key={g.id} className="fila con-detalle" data-guia-fila={g.id}>
              <span className="principal-fila">
                <span className="titulo-fila">{g.nombre}</span>
                <span className="detalle">{no ?? detalleGuia(g, vistas.includes(g.id))}</span>
              </span>
              {!no && (
                <span className="acciones">
                  <button
                    type="button"
                    className="boton sin-fondo chico"
                    aria-label={`Ver la guía de ${g.nombre}`}
                    onClick={() => verGuia(g.id, g.deProyecto ? (proyecto?.ruta ?? null) : null)}
                  >
                    Ver
                  </button>
                </span>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

/**
 * Tu primer proyecto, la demo (frente Demo, D-261; en Guías desde D-364): verla cuando quieras, con el modelo que usaría y lo que gasta. Cambiar elige otro entre
 * los que hay (DE-I3). Ver la demo cierra Ajustes y la guía empieza en Proyectos; Ver la versión grabada la hace sin
 * IA, con una idea de ejemplo (DE-I2). Con una demo a medio hacer, Seguir o Empezar de nuevo, que deja aquel proyecto
 * como está y empieza con uno nuevo.
 */
export function FilaDemo() {
  const demo = usarDemo((s) => s.demo)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const irA = usarEstado((s) => s.irA)
  const enCurso = demo?.enCurso ?? null
  // Con una demo a medio hacer, el de esa demo; Cambiar elige con qué empieza la próxima.
  const [elegido, setElegido] = useState<string | null>(enCurso?.modelo ?? null)
  const [error, setError] = useState<string | null>(null)
  const modelo = demo?.modelos.find((m) => m.id === elegido) ?? demo?.modelo ?? null
  const ver = async (modo: 'vivo' | 'grabada', deNuevo = false) => {
    setError(null)
    try {
      if (!enCurso || deNuevo)
        await window.iridium.demoEmpezar(modo === 'vivo' ? (modelo?.id ?? null) : null, modo)
      cerrarAjustes()
      irA('proyectos')
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
          : String(e),
      )
    }
  }
  return (
    <Ajuste
      titulo="Tu primer proyecto"
      detalle={
        modelo && demo ? (
          <>
            La demo: un proyecto chico con la IA, paso a paso · con {nombreIa(modelo)} {modelo.nombre}:{' '}
            {modelo.estimado}{' '}
            <MenuModeloDemo
              modelos={demo.modelos}
              actual={modelo}
              elegir={setElegido}
              claseBoton="boton sin-fondo chico"
            />
          </>
        ) : (
          'La demo: un proyecto chico con la IA, paso a paso · sin sesión de una IA, solo la versión grabada'
        )
      }
      id="ajuste-demo"
      atributos={{ 'data-demo': 'capacidad-demo' }}
    >
      {enCurso ? (
        <div className="juntos">
          <button type="button" className="boton secundario chico" onClick={() => void ver(enCurso.modo)}>
            Seguir con la demo
          </button>
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => void ver(modelo ? 'vivo' : 'grabada', true)}
          >
            Empezar de nuevo
          </button>
        </div>
      ) : (
        <div className="juntos">
          <button
            type="button"
            className="boton secundario chico"
            disabled={!modelo}
            onClick={() => void ver('vivo')}
          >
            Ver la demo
          </button>
          <button type="button" className="boton sin-fondo chico" onClick={() => void ver('grabada')}>
            Ver la versión grabada
          </button>
        </div>
      )}
      {error && (
        <span className="senal rojo" role="alert">
          {error}
        </span>
      )}
      {enCurso ? (
        <span className="expl">
          Vas por el paso {enCurso.paso}
          {enCurso.modo === 'grabada' ? ' de la versión grabada' : ''}. Empezar de nuevo deja ese proyecto
          como está y empieza con uno nuevo.
        </span>
      ) : (
        demo?.ofrecida && (
          <span className="expl">Empieza con un proyecto nuevo; los que ya tienes quedan como están.</span>
        )
      )}
    </Ajuste>
  )
}
