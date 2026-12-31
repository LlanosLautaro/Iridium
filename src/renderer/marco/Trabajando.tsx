// Las IA que trabajan, en la barra de abajo (T-373, R-239): un robot con el total que se despliega en la lista, por
// proyecto, con quién trabaja y qué hace, o qué espera (T-391, T-395, T-404); tocar uno abre su chat. Sin nada, no está.
import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  loQueHace,
  type QuienTrabaja,
  quienesTrabajan,
  type TrabajoDeProyecto,
  textoQuienes,
  turnosEsperados,
} from '../../compartido/avanzando'
import { claveChat } from '../../compartido/pestanas-chat'
import { esDeSkills, esGeneral, tarjetaDe, usarEstado } from '../estado'
import { Icono } from '../ui/Icono'
import { Menu } from '../ui/Menu'

/** «comercio-entre-jugadores» → «Comercio entre jugadores», hasta leer el nombre de verdad. */
function nombreDeCarpeta(frente: string): string {
  const t = frente.replaceAll('-', ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Los nombres de los frentes que trabajan en copias, por la carpeta de su copia. */
function useNombres(grupos: readonly TrabajoDeProyecto[]): Record<string, string> {
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const conCopias = grupos
    .filter((g) => g.quienes.some((q) => q.enCopia))
    .map((g) => g.proyecto)
    .join('|')
  useEffect(() => {
    let vigente = true
    for (const proyecto of conCopias ? conCopias.split('|') : [])
      void window.iridium
        .paralelo(proyecto)
        .then((copias) => {
          if (vigente)
            setNombres((n) => ({
              ...n,
              ...Object.fromEntries(copias.map((c) => [claveChat(c.carpeta), c.nombre])),
            }))
        })
        .catch(() => {})
    return () => {
      vigente = false
    }
  }, [conCopias])
  return nombres
}

function Lista({ grupos, cerrar }: { grupos: TrabajoDeProyecto[]; cerrar: () => void }) {
  const lista = usarEstado((s) => s.lista)
  const irA = usarEstado((s) => s.irA)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const conversaciones = usarEstado((s) => s.conversaciones)
  const nombres = useNombres(grupos)
  const queHace = (q: QuienTrabaja) => q.detalle ?? loQueHace(conversaciones[q.ruta]?.entradas)
  const abrir = (proyecto: string, q: QuienTrabaja) => {
    cerrar()
    if (esGeneral(lista, proyecto)) return irA('proyectos')
    if (esDeSkills(lista, proyecto)) return irA('skills')
    abrirProyecto(proyecto)
    cambiarVista(proyecto, { chatEn: q.enCopia ? q.ruta : null, enBlanco: false })
  }
  const conNombre = grupos
    .map((g) => ({
      ...g,
      suelto: esGeneral(lista, g.proyecto) || esDeSkills(lista, g.proyecto),
      nombre: esGeneral(lista, g.proyecto)
        ? 'Chat general'
        : esDeSkills(lista, g.proyecto)
          ? 'Skills'
          : (tarjetaDe(lista, g.proyecto)?.nombre ?? g.proyecto.split(/[\\/]/).pop() ?? g.proyecto),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  return conNombre.map((g) => (
    <Fragment key={g.proyecto}>
      <p className="titulo-menu">
        {g.nombre}
        <span className="cuantas">{g.quienes.length}</span>
      </p>
      {g.quienes.map((q) => (
        <button
          key={q.ruta}
          type="button"
          role="menuitem"
          title={queHace(q)}
          onClick={() => abrir(g.proyecto, q)}
        >
          <Icono nombre={q.espera ? 'reloj' : 'sync'} gira={!q.espera} />
          <span className="principal-fila">
            <span className="titulo-fila">
              {q.enCopia
                ? (nombres[claveChat(q.ruta)] ?? (q.frente ? nombreDeCarpeta(q.frente) : 'En paralelo'))
                : g.suelto
                  ? 'La conversación'
                  : 'Director'}
            </span>
            <span className="detalle">{queHace(q)}</span>
          </span>
        </button>
      ))}
    </Fragment>
  ))
}

export function TrabajandoEnLaBarra() {
  const fichas = usarEstado((s) => s.fichas)
  const programas = usarEstado((s) => s.programas)
  const encargos = usarEstado((s) => s.encargos)
  const grupos = useMemo(
    () => quienesTrabajan(fichas, programas, turnosEsperados(encargos)),
    [fichas, programas, encargos],
  )
  const total = grupos.reduce((n, g) => n + g.quienes.length, 0)
  if (total === 0) return null
  const texto = textoQuienes(grupos)
  return (
    <Menu
      clase="trabajando-barra"
      titulo={`${texto}: toca para ver cuáles`}
      enLista
      claseLista="arriba"
      boton={
        <span className={grupos.some((g) => g.quienes.some((q) => !q.espera)) ? 'senal verde' : 'senal'}>
          <Icono nombre="robot" />
          {total}
          <span className="solo-lector"> {texto}</span>
        </span>
      }
    >
      {(cerrar) => <Lista grupos={grupos} cerrar={cerrar} />}
    </Menu>
  )
}
