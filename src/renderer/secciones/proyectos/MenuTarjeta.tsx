// El menú del clic derecho en una tarjeta (R-7, C-9, C-12, D-089): abrir el proyecto, en VS Code o su carpeta; pasarlo
// al framework o ver sus avisos (OR-8, T-48); y de la ficha, el estado, archivar y el ícono; y eliminarlo, con
// confirmación (R-10). Si el proyecto marca lo que abre, Ejecutar Alfa (frente Abrir, AB-1). En rescate no está: pide decir qué proyecto lo reemplaza (eso, con la IA).

import { rutasDelAvance } from '../../../compartido/avanzando'
import { textoPorVer } from '../../../compartido/enlaces'
import { ordenarTarjetas } from '../../../compartido/grilla'
import { diaDe } from '../../../compartido/notas'
import type { ListaProyectos, ResultadoFicha, TarjetaProyecto } from '../../../compartido/puente'
import { cuentaNovedades } from '../../../compartido/skills'
import { ESTADOS, type Estado, NOMBRE_ESTADO } from '../../../compartido/tipos'
import {
  avisoAlCambiarTipo,
  DATOS_TIPO,
  pedidoAlCambiarTipo,
  TIPOS_PROYECTO,
  type TipoProyecto,
} from '../../../compartido/tipos-proyecto'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { MenuContextual, type Punto } from '../../ui/MenuContextual'
import { ejecutarProyecto, nombreEjecutar } from '../proyecto/ejecutar'

/** Lo que pasó, para el aviso de la grilla. */
export interface AvisoGrilla {
  texto: string
  error: boolean
  /** Un botón en el aviso (el de cambiar el tipo, TP-F2: **Pedírselo a la IA**). */
  accion?: { texto: string; hacer: () => void }
  /** El proyecto que espera para cambiar de modo (D-415): el aviso se va cuando ya no espera. */
  esperaDe?: string
}

type CambioTarjeta = Partial<Pick<TarjetaProyecto, 'estado' | 'archivado' | 'archivadoEl' | 'tipo'>>

/** Le pone el cambio a la tarjeta de esa ruta en la grilla de ahora, sin esperar al disco, y la deja en su lugar (Q-241). */
function tocarTarjeta(ponerLista: (l: ListaProyectos) => void, ruta: string, cambio: CambioTarjeta): void {
  const lista = usarEstado.getState().lista
  if (lista?.tipo !== 'lista') return
  const proyectos = lista.proyectos.map((t) => (t.ruta === ruta ? { ...t, ...cambio } : t))
  ponerLista({ ...lista, proyectos: ordenarTarjetas(proyectos) })
}

const ELEGIBLES = ESTADOS.filter((e) => e !== 'en-rescate')

export function MenuTarjeta({
  p,
  en,
  cerrar,
  abrir,
  ponerLista,
  avisar,
  eliminar,
  porVer,
}: {
  p: TarjetaProyecto
  en: Punto
  cerrar: () => void
  abrir: () => void
  ponerLista: (l: ListaProyectos) => void
  avisar: (a: AvisoGrilla | null) => void
  /** Abre la confirmación de Eliminar (R-10). */
  eliminar: () => void
  /** Los enlaces por ver del proyecto (EN-16): lo mismo que el pie de la tarjeta, para el teclado. */
  porVer?: { n: number; ver: () => void } | undefined
}) {
  const verFramework = usarEstado((s) => s.verFramework)
  // Frenar el avance (PA-3): con un paso del avance solo trabajando; es el detener de la conversación. Con frentes en
  // paralelo, detiene todas las del avance en el proyecto: la de la carpeta y las de sus copias (D-274 › 8).
  const fichas = usarEstado((s) => s.fichas)
  const delAvance = rutasDelAvance(fichas, p.ruta)
  const avanzando = delAvance.length > 0
  const citarPasarAlFramework = usarEstado((s) => s.citarPasarAlFramework)
  const citarPonerseAlDia = usarEstado((s) => s.citarPonerseAlDia)
  const danada = p.problema !== null
  // Actualizar al framework (OR-8): de framework viejo o una carpeta simple; la ventana del proceso principal lo vuelve a
  // comprobar (archivados y reemplazados no cuentan).
  const pasable = !danada && !p.archivado && (p.framework === 'viejo' || p.framework === null)
  const conAvisos = p.framework !== null && p.framework !== 'viejo' && p.framework.avisos.length > 0
  // Ponerse al día (T-64, D-118): con novedades del framework, el pedido citado en una conversación nueva (D-196).
  const novedades =
    !danada && !p.archivado && p.framework !== null && p.framework !== 'viejo'
      ? (p.framework.novedades ?? [])
      : []
  /** La ficha se toca desde acá solo si existe y está sana (el estado la crea). */
  const sinFicha = danada
    ? 'La ficha está dañada: pide a la IA que la arregle'
    : p.estado === null
      ? 'Primero elige un estado: así se crea la ficha'
      : null

  const hacer = (accion: () => Promise<void>) => () => {
    cerrar()
    avisar(null)
    void accion().catch((e: unknown) =>
      avisar({ texto: e instanceof Error ? e.message : String(e), error: true }),
    )
  }
  const conFicha = async (r: Promise<ResultadoFicha>) => {
    const res = await r
    if (res.tipo === 'ok') ponerLista(res.lista)
    else if (res.tipo === 'error') avisar({ texto: res.mensaje, error: true })
  }
  /**
   * El estado y archivar se ven en la tarjeta al instante (Q-240): la grilla cambia antes de escribir la ficha y vuelve
   * como estaba solo si no se pudo.
   */
  const optimista = async (cambio: CambioTarjeta, r: () => Promise<ResultadoFicha>) => {
    const antes: CambioTarjeta = {}
    for (const k of Object.keys(cambio) as (keyof CambioTarjeta)[])
      Object.assign(antes, { [k]: p[k] ?? null })
    tocarTarjeta(ponerLista, p.ruta, cambio)
    try {
      const res = await r()
      if (res.tipo === 'ok') return ponerLista(res.lista)
      tocarTarjeta(ponerLista, p.ruta, antes)
      if (res.tipo === 'error') avisar({ texto: res.mensaje, error: true })
    } catch (e) {
      tocarTarjeta(ponerLista, p.ruta, antes)
      throw e
    }
  }
  const archivar = (archivado: boolean): Promise<void> =>
    optimista({ archivado, archivadoEl: archivado ? diaDe(new Date()) : null }, () =>
      window.iridium.archivarProyecto(p.ruta, archivado),
    )
  /**
   * El tipo (TP-F2, D-221): se ve al instante y, si el proyecto ya pasó hitos que cambian con el tipo, el aviso ofrece
   * pedirle a la IA que los revise: el pedido queda citado en su conversación, sin mandarse (D-196).
   */
  const cambiarTipo = async (tipo: TipoProyecto): Promise<void> => {
    const antes = p.tipo ?? 'app'
    await optimista({ tipo }, () => window.iridium.tipoProyecto(p.ruta, tipo))
    // Si no se pudo escribir, la tarjeta volvió como estaba y el aviso es el del error.
    const lista = usarEstado.getState().lista
    const ahora = lista?.tipo === 'lista' ? lista.proyectos.find((t) => t.ruta === p.ruta) : undefined
    if ((ahora?.tipo ?? 'app') !== tipo) return
    // Un pedido de un cambio anterior que quedó citado sin mandar ya no vale.
    if (tipo !== antes) usarEstado.getState().quitarCita(p.ruta, 'tipo:revisar')
    const texto = avisoAlCambiarTipo(p.nombre, tipo, p.hito?.numero ?? null, antes)
    if (!texto) return
    avisar({
      texto,
      error: false,
      accion: {
        texto: 'Pedírselo a la IA',
        hacer: () => {
          const s = usarEstado.getState()
          s.abrirProyecto(p.ruta)
          s.citar(p.ruta, {
            clave: 'tipo:revisar',
            tipo: 'Tipo',
            nombre: `Pasó a ${DATOS_TIPO[tipo].corto}`,
            texto: pedidoAlCambiarTipo(p.nombre, tipo, antes),
          })
        },
      },
    })
  }
  // Trabaja por encargos (T-339, D-414): solo con framework, que es donde hay frentes.
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos.includes(p.ruta))
  const enEspera = usarEstado((s) => s.preferencias.encargosEnEspera.some((x) => x.ruta === p.ruta))
  const conEncargos =
    porEncargos || (!danada && !p.archivado && p.framework !== null && p.framework !== 'viejo')
  const cambiarEncargos = async () => {
    // Mientras espera, otro clic lo deja como está.
    const r = await window.iridium.ponerPorEncargos(p.ruta, enEspera ? porEncargos : !porEncargos)
    if (r.tipo === 'error') return avisar({ texto: r.mensaje, error: true })
    if (r.tipo === 'espera')
      return avisar({
        texto: `${porEncargos ? 'Se apaga' : 'Se prende'} solo cuando termine lo que está en marcha. ${r.motivo}`,
        error: false,
        esperaDe: p.ruta,
      })
    if (enEspera) return avisar({ texto: `${p.nombre} queda como estaba.`, error: false })
    avisar({
      texto: porEncargos
        ? `${p.nombre} ya no trabaja por encargos: su avance solo quedó como estaba.`
        : `${p.nombre} trabaja por encargos: cuéntale a su IA qué quieres y ella reparte el trabajo entre los frentes.`,
      error: false,
    })
  }
  const tipoActual = p.tipo ?? 'app'
  const abrirAfuera = async (r: Promise<{ tipo: 'ok' } | { tipo: 'error'; mensaje: string }>) => {
    const res = await r
    if (res.tipo === 'error') avisar({ texto: res.mensaje, error: true })
  }

  return (
    <MenuContextual en={en} etiqueta={`Acciones de ${p.nombre}`} cerrar={cerrar}>
      <button type="button" role="menuitem" onClick={hacer(async () => abrir())}>
        <Icono nombre="proyectos" />
        Abrir
      </button>
      {avanzando && (
        <button
          type="button"
          role="menuitem"
          title={`${delAvance.length > 1 ? `Detiene los ${delAvance.length} pasos` : 'Lo detiene'} como el botón de detener: lo hecho queda y el paso no se vuelve a tomar en 12 horas`}
          onClick={hacer(async () => {
            await Promise.all(delAvance.map((r) => window.iridium.detener(r)))
          })}
        >
          <Icono nombre="pausa" />
          Frenar el avance
        </button>
      )}
      <button
        type="button"
        role="menuitem"
        onClick={hacer(() => abrirAfuera(window.iridium.abrirEnVsCode(p.ruta)))}
      >
        <Icono nombre="abrir" />
        Abrir en VS Code
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={hacer(() => abrirAfuera(window.iridium.abrirCarpetaProyecto(p.ruta)))}
      >
        <Icono nombre="carpeta" />
        Abrir la carpeta
      </button>
      {p.ejecutar && (
        <button
          type="button"
          role="menuitem"
          title={p.ejecutar.detalle}
          onClick={hacer(() => ejecutarProyecto(p))}
        >
          <Icono nombre="play" />
          {nombreEjecutar(p)}
        </button>
      )}
      {porVer && !p.archivado && (
        <button type="button" role="menuitem" onClick={hacer(async () => porVer.ver())}>
          <Icono nombre="enlace" />
          {porVer.n === 1 ? 'Ver el enlace por ver' : `Ver los ${textoPorVer(porVer.n)}`}
        </button>
      )}
      {conEncargos && (
        <button
          type="button"
          role="menuitemcheckbox"
          aria-checked={porEncargos}
          title="La IA del proyecto deja encargos a los frentes: preparan a la vez, cada uno en su copia, y entran de a uno a la carpeta y al motor. El avance solo de este proyecto se apaga mientras tanto"
          onClick={hacer(cambiarEncargos)}
        >
          <span className="marca">{porEncargos && <Icono nombre="check" />}</span>
          Trabaja por encargos (en prueba)
          {enEspera && ` · se ${porEncargos ? 'apaga' : 'prende'} al terminar`}
        </button>
      )}
      {(pasable || conAvisos || novedades.length > 0) && <hr />}
      {novedades.length > 0 && (
        <button
          type="button"
          role="menuitem"
          title="Abre el proyecto con el pedido citado en una conversación nueva, sin enviar (D-196)"
          onClick={hacer(async () => citarPonerseAlDia(p.ruta, novedades))}
        >
          <Icono nombre="marca" />
          Ponerse al día · {cuentaNovedades(novedades.length)}
        </button>
      )}
      {pasable && (
        <button
          type="button"
          role="menuitem"
          title="Abre el proyecto con el pedido citado en una conversación nueva, sin enviar (D-196)"
          onClick={hacer(async () => citarPasarAlFramework(p.ruta))}
        >
          <Icono nombre="marca" />
          Actualizar al framework
        </button>
      )}
      {conAvisos && (
        <button type="button" role="menuitem" onClick={hacer(async () => verFramework(p.ruta))}>
          <Icono nombre="espera" />
          Ver los avisos del framework
        </button>
      )}
      {!danada && (
        <>
          <hr />
          <p className="titulo-menu" id="menu-estado">
            Estado
          </p>
          {/* biome-ignore lint/a11y/useSemanticElements: un grupo de opciones de menú, no un formulario. */}
          <div role="group" aria-labelledby="menu-estado">
            {ELEGIBLES.map((e: Estado) => (
              <button
                key={e}
                type="button"
                role="menuitemradio"
                aria-checked={p.estado === e}
                onClick={hacer(() =>
                  optimista({ estado: e }, () => window.iridium.estadoProyecto(p.ruta, e)),
                )}
              >
                <span className="marca">{p.estado === e && <Icono nombre="check" />}</span>
                {NOMBRE_ESTADO[e]}
              </button>
            ))}
          </div>
          {/* El tipo cambia los hitos: una carpeta simple no los tiene (TP-H3). */}
          {p.framework !== null && (
            <>
              <hr />
              <p className="titulo-menu" id="menu-tipo">
                Tipo
              </p>
              {/* biome-ignore lint/a11y/useSemanticElements: un grupo de opciones de menú, no un formulario. */}
              <div role="group" aria-labelledby="menu-tipo">
                {TIPOS_PROYECTO.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="menuitemradio"
                    aria-checked={tipoActual === t}
                    disabled={sinFicha !== null}
                    title={sinFicha ?? DATOS_TIPO[t].explicacion}
                    onClick={hacer(() => (tipoActual === t ? Promise.resolve() : cambiarTipo(t)))}
                  >
                    <span className="marca">{tipoActual === t && <Icono nombre="check" />}</span>
                    {DATOS_TIPO[t].nombre}
                  </button>
                ))}
              </div>
            </>
          )}
          <hr />
          <button
            type="button"
            role="menuitem"
            disabled={sinFicha !== null}
            title={sinFicha ?? undefined}
            onClick={hacer(() => archivar(!p.archivado))}
          >
            <Icono nombre="archivo" />
            {p.archivado ? 'Desarchivar' : 'Archivar'}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={sinFicha !== null}
            title={sinFicha ?? 'Una imagen de la carpeta del proyecto'}
            onClick={hacer(() => conFicha(window.iridium.iconoProyecto(p.ruta)))}
          >
            <Icono nombre="imagen" />
            Cambiar ícono…
          </button>
        </>
      )}
      <hr />
      <button type="button" role="menuitem" className="peligroso" onClick={hacer(async () => eliminar())}>
        <Icono nombre="eliminar" />
        {/* El proyecto que creó la demo (D-264, DE-I3): se borra desde acá, con la misma confirmación. */}
        {p.demo ? 'Borrar el proyecto de la demo…' : 'Eliminar…'}
      </button>
    </MenuContextual>
  )
}
