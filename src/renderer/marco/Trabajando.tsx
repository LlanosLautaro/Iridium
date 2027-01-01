// Quién trabaja, en la barra de abajo (T-373, R-239, T-440, R-254): el robot cuenta y lista solo las IA encendidas, y es
// verde si hay alguna. Al lado, en gris y cada uno con su propia lista, los programas que corren y los que están en la
// fila. Tocar uno abre su chat. Sin nada en marcha, no está.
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
import { Icono, type NombreIcono } from '../ui/Icono'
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
  // Las de un mismo proyecto, juntas; la fila ya viene en su orden de verdad.
  const trabajan = [...s.trabajan].sort((a, b) => proyecto(a).localeCompare(proyecto(b), 'es'))
  if (ias.length === 0) return <p className="titulo-menu">Ninguna IA está trabajando</p>
  return (
    <>
      {grupo('Trabajando', trabajan)}
      {grupo('Corre un programa', s.programas)}
      {porRecurso(s.fila, (x) => x.estado.recurso).map(([r, xs]) => grupo(nombreDeFila(r), xs))}
    </>
  )
}

/** Uno de los tres botones, con su propia lista. */
function Boton(p: {
  clase: string
  icono: NombreIcono
  verde?: boolean
  corto: string
  texto: string
  ias: IaEnMarcha[]
}) {
  return (
    <Menu
      clase={p.clase}
      titulo={p.ias.length > 0 ? `${p.texto}: toca para ver cuáles` : p.texto}
      enLista
      claseLista="arriba"
      boton={
        <>
          <span className={p.verde ? 'senal verde' : 'senal'} aria-hidden="true">
            <Icono nombre={p.icono} />
            {p.corto}
          </span>
          <span className="solo-lector"> {p.texto}</span>
        </>
      }
    >
      {(cerrar) => <Lista ias={p.ias} cerrar={cerrar} />}
    </Menu>
  )
}

export function TrabajandoEnLaBarra() {
  const s = separar(useIas())
  const [n, p, f] = [s.trabajan.length, s.programas.length, s.fila.length]
  if (n + p + f === 0) return null
  const solo = { trabajan: [], programas: [], fila: [] }
  return (
    <div className="trabajando-barra">
      <Boton
        clase="robot-barra"
        icono="robot"
        verde={n > 0}
        corto={`${n}`}
        texto={n > 0 ? textoSeparadas({ ...solo, trabajan: s.trabajan }) : 'Ninguna IA está trabajando'}
        ias={s.trabajan}
      />
      {p > 0 && (
        <Boton
          clase="programas-barra"
          icono="scripts"
          corto={`${p}`}
          texto={`${p} ${p === 1 ? 'programa' : 'programas'} corriendo`}
          ias={s.programas}
        />
      )}
      {f > 0 && (
        <Boton
          clase="fila-barra"
          icono="reloj"
          corto={`${f} en la fila`}
          texto={`${f} en la fila de un turno, con la IA apagada`}
          ias={s.fila}
        />
      )}
    </div>
  )
}
