// Ajustes › Este proyecto › Plugins (frente Plugins, PG-I1; `modulos/plugins/ux.md` › Ajustes › Este proyecto › Plugins):
// cada plugin del proyecto con su estado en palabras y lo que se puede hacer: el interruptor, Prender (lo que llegó por
// git o pide más, mostrando antes lo que pide, D-262), Pedir arreglo (no carga) o pedir que lo pongan al día (otra
// versión del contrato). «Ver qué puede tocar» muestra lo mismo que Prender, para lo que se prendió solo.
import { useEffect, useRef, useState } from 'react'
import {
  CARPETA_PLUGINS,
  type Pide,
  type PluginVista,
  palabraDeEstado,
  textoArreglo,
} from '../../../compartido/plugins'
import { usarEstado } from '../../estado'
import { leerPlugins, usarPlugins, usePlugins } from '../../secciones/proyecto/plugins'
import { Icono } from '../../ui/Icono'
import { Ajuste } from './Ajuste'

/** Lo que puede leer, en palabras. */
function lee(p: Pide): string {
  return p.lee.includes('**') ? 'todo el proyecto' : p.lee.join(', ')
}

/** Lo que agrega y lo que puede tocar (`ux.md` › Prender «Pruebas»). */
function LoQuePide({ p, pide }: { p: PluginVista; pide: Pide }) {
  return (
    <dl className="lo-que-pide">
      <dt>Agrega</dt>
      <dd>una sección «{p.nombre}» en la barra del proyecto</dd>
      <dt>Botones</dt>
      <dd>
        {pide.botones.length === 0
          ? 'ninguno'
          : pide.botones.map((b) => (
              <span key={b.id} className="boton-que-pide">
                {b.texto} → <code>{b.valor}</code>
              </span>
            ))}
      </dd>
      <dt>Avisa</dt>
      <dd>{pide.avisa ? 'sí' : 'no'}</dd>
      <dt>Lee</dt>
      <dd>{lee(pide)}</dd>
      <dt>Red</dt>
      <dd>{pide.red.length === 0 ? 'nada' : pide.red.join(', ')}</dd>
      {pide.portapapeles ? (
        <>
          <dt>Portapapeles</dt>
          <dd>lee lo que copias mientras ves su sección</dd>
        </>
      ) : null}
      {pide.navegador ? (
        <>
          <dt>Navegador</dt>
          <dd>abre direcciones web en tu navegador</dd>
        </>
      ) : null}
      {pide.fondo ? (
        <>
          <dt>De fondo</dt>
          <dd>corre una parte con Node mientras está despierto</dd>
        </>
      ) : null}
      <dt>Acceso</dt>
      <dd>
        {pide.acceso === 'completo' ? (
          <span className="senal ambar">
            <Icono nombre="error" />
            toda la PC: corre comandos y lee y escribe fuera del proyecto
          </span>
        ) : (
          'solo este proyecto'
        )}
      </dd>
    </dl>
  )
}

function Estado({ p }: { p: PluginVista }) {
  const texto = palabraDeEstado(p)
  if (p.estado === 'prendido')
    return (
      <span className="senal verde">
        <Icono nombre="check" />
        {texto}
      </span>
    )
  if (p.estado === 'no-carga' || p.estado === 'fallo')
    return (
      <span className="senal rojo" title={texto}>
        <Icono nombre="error" />
        {p.estado === 'fallo' ? 'Se apagó' : 'No carga'}
      </span>
    )
  if (p.estado === 'pide-mas' || p.estado === 'otra-version')
    return (
      <span className="senal ambar" title={texto}>
        <Icono nombre="espera" />
        {p.estado === 'pide-mas' ? 'Pide más' : 'Otra versión'}
      </span>
    )
  return (
    <span className="senal">
      <Icono nombre="circulo" />
      {texto}
    </span>
  )
}

function FilaPlugin({ ruta, p, abrir }: { ruta: string; p: PluginVista; abrir: boolean }) {
  const citar = usarEstado((s) => s.citar)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const [mirando, setMirando] = useState(abrir)
  const [aviso, setAviso] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const fila = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (abrir) {
      setMirando(true)
      fila.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [abrir])
  const paraPrender = p.estado === 'nuevo' || p.estado === 'pide-mas'
  const prender = async () => {
    if (!p.huella) return
    setOcupado(true)
    try {
      const r = await window.iridium.prenderPlugin(ruta, p.carpeta, p.huella)
      if (r.tipo === 'ok') setMirando(false)
      else setAviso('Lo que pide cambió mientras lo mirabas: revísalo de nuevo antes de prenderlo.')
    } finally {
      setOcupado(false)
      await leerPlugins(ruta)
    }
  }
  const cambiar = async (prendido: boolean) => {
    setOcupado(true)
    try {
      if (prendido && p.huella) await window.iridium.prenderPlugin(ruta, p.carpeta, p.huella)
      else await window.iridium.apagarPlugin(ruta, p.carpeta)
    } finally {
      setOcupado(false)
      await leerPlugins(ruta)
    }
  }
  const pedirArreglo = () => {
    citar(ruta, {
      clave: `plugin:${p.carpeta}`,
      tipo: p.estado === 'otra-version' ? 'Poner al día' : 'Arreglar',
      nombre: `Plugin ${p.nombre}`,
      texto: textoArreglo(p),
    })
    cerrarAjustes()
  }
  const cuerpo = `plugin-${p.carpeta}`
  return (
    <>
      <div ref={fila} className="fila con-detalle" data-plugin={p.carpeta}>
        <span className="principal-fila">
          <span className="titulo-fila" title={p.nombre}>
            {p.nombre}
          </span>
          <span className="detalle" title={p.descripcion ?? `${CARPETA_PLUGINS}/${p.carpeta}`}>
            {p.descripcion ?? `${CARPETA_PLUGINS}/${p.carpeta}`}
          </span>
        </span>
        <Estado p={p} />
        <span className="acciones siempre">
          {p.pide && (
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-expanded={mirando}
              aria-controls={mirando ? cuerpo : undefined}
              onClick={() => setMirando(!mirando)}
            >
              {paraPrender ? 'Prender' : 'Ver qué puede tocar'}
            </button>
          )}
          {(p.estado === 'no-carga' || p.estado === 'otra-version' || p.estado === 'fallo') && (
            <button type="button" className="boton sin-fondo chico" onClick={pedirArreglo}>
              {p.estado === 'otra-version' ? 'Pedir a la IA que lo ponga al día' : 'Pedir arreglo'}
            </button>
          )}
          <button
            type="button"
            className="boton solo-icono sin-fondo chico"
            title="Abrir su carpeta"
            aria-label={`Abrir la carpeta de ${p.nombre}`}
            onClick={() => void window.iridium.abrirCarpetaPlugin(ruta, p.carpeta)}
          >
            <Icono nombre="carpeta" />
          </button>
          {(p.estado === 'prendido' || p.estado === 'apagado') && (
            <label className="interruptor">
              <input
                type="checkbox"
                role="switch"
                aria-label={`Usar ${p.nombre}`}
                aria-checked={p.estado === 'prendido'}
                checked={p.estado === 'prendido'}
                disabled={ocupado}
                onChange={(e) => void cambiar(e.target.checked)}
              />
            </label>
          )}
        </span>
      </div>
      {(p.estado === 'no-carga' || p.estado === 'otra-version' || p.estado === 'fallo') && (
        <div className="cuerpo-fila motivo-plugin">
          <span className="expl">{palabraDeEstado(p)}</span>
        </div>
      )}
      {mirando && p.pide && (
        <div className="cuerpo-fila prender-plugin" id={cuerpo}>
          <b>
            {p.estado === 'pide-mas'
              ? `${p.nombre} pide más`
              : paraPrender
                ? `Prender «${p.nombre}»`
                : `Lo que puede tocar «${p.nombre}»`}
          </b>
          {p.estado === 'pide-mas' && (
            <ul className="lo-nuevo">
              {p.nuevo.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          {p.estado === 'pide-mas' ? (
            <details>
              <summary>y lo que ya tenía</summary>
              <LoQuePide p={p} pide={p.pide} />
            </details>
          ) : (
            <LoQuePide p={p} pide={p.pide} />
          )}
          {p.origen === 'aca' && !paraPrender && (
            <span className="expl">Se escribió en esta PC: se prendió solo.</span>
          )}
          {aviso && (
            <span className="senal ambar" role="alert">
              {aviso}
            </span>
          )}
          {paraPrender && (
            <div className="pie-fila">
              <button type="button" className="boton sin-fondo chico" onClick={() => setMirando(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="boton principal chico"
                disabled={ocupado}
                onClick={() => void prender()}
              >
                Prender
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}

export function PluginsProyecto() {
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const lista = usePlugins(ruta)
  const abrir = usarPlugins((s) => (s.abrirEnAjustes?.ruta === ruta ? s.abrirEnAjustes.carpeta : null))
  const pedirAjustes = usarPlugins((s) => s.pedirAjustes)
  // El pedido de un aviso se usa una vez: al cerrar Ajustes y volver, la fila no se abre sola de nuevo.
  useEffect(() => () => pedirAjustes(null), [pedirAjustes])
  if (!ruta) return null
  return (
    <Ajuste
      titulo="Plugins"
      detalle="Lo que este proyecto suma a Iridium. Los escribe su IA."
      id="ajuste-plugins"
      clase="plugins-proyecto"
    >
      {lista.length === 0 ? (
        <span className="expl">
          Este proyecto no tiene plugins. Pídele uno a su IA, por ejemplo: «hazme un botón que corra las
          pruebas y me muestre cómo salieron».
        </span>
      ) : (
        <div className="filas con-lineas lista-plugins">
          {lista.map((p) => (
            <FilaPlugin key={p.carpeta} ruta={ruta} p={p} abrir={abrir === p.carpeta} />
          ))}
        </div>
      )}
    </Ajuste>
  )
}
