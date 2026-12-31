// Quién trabaja, en la barra de abajo (T-373, R-239, T-440): el robot cuenta solo las IA encendidas, y es verde si hay
// alguna; al lado, en gris, los programas que corren y los que están en la fila. Se despliega en la lista, separada
// igual, con cada uno y su proyecto; tocar uno abre su chat. Sin nada en marcha, no está.
import { type ReactNode, useEffect, useState } from 'react'
import { loQueHace } from '../../compartido/avanzando'
import {
  decir,
  type IaEnMarcha,
  nombreDeCarpeta,
  nombreDeFila,
  porRecurso,
  separar,
  textoSeparadas,
} from '../../compartido/estado-ia'
import { claveChat } from '../../compartido/pestanas-chat'
import { esDeSkills, esGeneral, tarjetaDe, usarEstado } from '../estado'
import { Icono } from '../ui/Icono'
import { Menu } from '../ui/Menu'
import { MarcaIA, useIas, useMinutos } from './MarcaIA'

/** Los nombres de los frentes que trabajan en copias, por la carpeta de su copia. */
function useNombres(ias: readonly IaEnMarcha[]): Record<string, string> {
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const conCopias = [...new Set(ias.filter((x) => x.enCopia).map((x) => x.proyecto))].join('|')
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

function Lista({ ias, cerrar }: { ias: IaEnMarcha[]; cerrar: () => void }) {
  const lista = usarEstado((s) => s.lista)
  const irA = usarEstado((s) => s.irA)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const conversaciones = usarEstado((s) => s.conversaciones)
  const nombres = useNombres(ias)
  const ahora = useMinutos()
  const s = separar(ias)
  const abrir = (x: IaEnMarcha) => {
    cerrar()
    if (esGeneral(lista, x.proyecto)) return irA('proyectos')
    if (esDeSkills(lista, x.proyecto)) return irA('skills')
    abrirProyecto(x.proyecto)
    cambiarVista(x.proyecto, { chatEn: x.enCopia ? x.ruta : null, enBlanco: false })
  }
  const proyecto = (x: IaEnMarcha) =>
    esGeneral(lista, x.proyecto)
      ? 'Chat general'
      : esDeSkills(lista, x.proyecto)
        ? 'Skills'
        : (tarjetaDe(lista, x.proyecto)?.nombre ?? x.proyecto.split(/[\\/]/).pop() ?? x.proyecto)
  const queHace = (x: IaEnMarcha) =>
    x.estado.e !== 'trabaja'
      ? decir(x.estado, ahora)
      : x.resumiendo
        ? 'Resumiendo la conversación'
        : x.avance
          ? `Avanza sola: ${x.avance}`
          : loQueHace(conversaciones[x.ruta]?.entradas)
  const renglon = (x: IaEnMarcha): ReactNode => (
    <button key={x.ruta} type="button" role="menuitem" title={queHace(x)} onClick={() => abrir(x)}>
      <MarcaIA estado={x.estado} />
      <span className="principal-fila">
        <span className="titulo-fila">
          {x.enCopia
            ? (nombres[claveChat(x.ruta)] ?? (x.frente ? nombreDeCarpeta(x.frente) : 'En paralelo'))
            : esGeneral(lista, x.proyecto) || esDeSkills(lista, x.proyecto)
              ? 'La conversación'
              : 'Director'}
        </span>
        <span className="detalle">{queHace(x)}</span>
      </span>
      <span className="meta">{proyecto(x)}</span>
    </button>
  )
  const grupo = (titulo: string, xs: readonly IaEnMarcha[]) =>
    xs.length > 0 && (
      // biome-ignore lint/a11y/useSemanticElements: un grupo de opciones de un menú, no de un formulario.
      <div key={titulo} role="group" aria-label={titulo}>
        <p className="titulo-menu">
          {titulo}
          <span className="cuantas">{xs.length}</span>
        </p>
        {xs.map(renglon)}
      </div>
    )
  // Las de un mismo proyecto, juntas; la fila, en su orden de verdad.
  const trabajan = [...s.trabajan].sort((a, b) => proyecto(a).localeCompare(proyecto(b), 'es'))
  return (
    <>
      {grupo('Trabajando', trabajan)}
      {grupo('Corre un programa', s.programas)}
      {porRecurso(s.fila, (x) => x.estado.recurso).map(([r, xs]) => grupo(nombreDeFila(r), xs))}
    </>
  )
}

export function TrabajandoEnLaBarra() {
  const ias = useIas()
  const s = separar(ias)
  if (s.trabajan.length + s.programas.length + s.fila.length === 0) return null
  const texto = textoSeparadas(s)
  return (
    <Menu
      clase="trabajando-barra"
      titulo={`${texto}: toca para ver cuáles`}
      enLista
      claseLista="arriba"
      boton={
        <>
          <span className={s.trabajan.length > 0 ? 'senal verde' : 'senal'} aria-hidden="true">
            <Icono nombre="robot" />
            {s.trabajan.length}
          </span>
          {s.programas.length > 0 && (
            <span className="senal" aria-hidden="true">
              <Icono nombre="scripts" />
              {s.programas.length}
            </span>
          )}
          {s.fila.length > 0 && (
            <span className="senal" aria-hidden="true">
              <Icono nombre="reloj" />
              {s.fila.length} en la fila
            </span>
          )}
          <span className="solo-lector"> {texto}</span>
        </>
      }
    >
      {(cerrar) => <Lista ias={ias} cerrar={cerrar} />}
    </Menu>
  )
}
