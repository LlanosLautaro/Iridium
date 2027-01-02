// Lo que la IA puso junto a una casilla o a una opción (T-401, D-491; pieza «Junto a su casilla» en `piezas.css`): cada
// imagen o maqueta en chico con su nombre al pie, el botón de cada script, los sitios y las secciones. Recibe la lista ya
// armada (`main/app/lo-que-se-muestra.ts`): acá no se mira el texto. Un clic en la miniatura la abre
// en el visor y nunca marca: está fuera de lo que se marca. Lo que no está lo dice en su lugar, con su nombre y su ruta.
import { useRef } from 'react'
import type { CitadoAVista, Destino, LoJunto } from '../../../compartido/puente'
import type { ScriptVista } from '../../../compartido/visor'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { MaquetaViva, urlDeMaqueta } from '../../ui/MaquetaViva'
import { useVisor } from '../../ui/Visor'
import { Meta, useCorrida } from '../proyecto/Scripts'
import { DePlugin, Sitio, useBase } from './Citado'
import { CosaImagen, FaltaCosa } from './Cosa'
import { LoQueSeDecide } from './SeDecide'

type Maqueta = CitadoAVista['maquetas'][number]

function MaquetasJunto({ ruta, maquetas }: { ruta: string; maquetas: Maqueta[] }) {
  const vivas = maquetas.filter((m) => !m.falta)
  const base = useBase(ruta, vivas.length > 0)
  const [visor, ver] = useVisor()
  const aca = useRef<HTMLSpanElement>(null)
  const abrirMaqueta = usarEstado((s) => s.abrirMaqueta)
  const agrandar = (i: number) =>
    base &&
    ver(
      vivas.map((m) => ({
        tipo: 'maqueta',
        nombre: m.nombre,
        url: urlDeMaqueta(base, m.archivo),
        abrirEnDiseno: () => abrirMaqueta(ruta, m.archivo),
      })),
      i,
      (ultima) => aca.current?.querySelectorAll<HTMLElement>('button.mini-pz')[ultima]?.focus(),
    )
  return (
    <span className="cosas-pz" ref={aca}>
      {maquetas.map((m) =>
        m.falta ? (
          <FaltaCosa key={m.archivo} nombre={m.nombre} ruta={`diseno/${m.archivo}`} />
        ) : (
          <figure key={m.archivo} className="cosa-pz">
            <button
              type="button"
              className="mini-pz"
              data-maqueta={m.archivo}
              aria-label={`Agrandar la maqueta ${m.nombre}`}
              title={`diseno/${m.archivo}`}
              onClick={() => agrandar(vivas.indexOf(m))}
            >
              {base && <MaquetaViva url={urlDeMaqueta(base, m.archivo)} nombre={m.nombre} tocable={false} />}
            </button>
            <figcaption className="nombre-pz">{m.nombre}</figcaption>
          </figure>
        ),
      )}
      {visor}
    </span>
  )
}

/** Lo suyo de una casilla o una opción; nada si no tiene nada. */
export function Junto({
  ruta,
  j,
  abrirDoc,
}: {
  ruta: string
  j: LoJunto | undefined
  abrirDoc: (d: Destino) => void
}) {
  if (!j) return null
  const { maquetas, capturas, plugins, sitios, secciones = [], faltan = [] } = j.citado
  if ([maquetas, capturas, plugins, sitios, secciones, faltan, j.scripts].every((x) => x.length === 0))
    return null
  return (
    <div className="suyo">
      {maquetas.length > 0 && <MaquetasJunto ruta={ruta} maquetas={maquetas} />}
      {capturas.map((c) => (
        <CosaImagen key={c.ruta} c={c} />
      ))}
      {plugins.map((p) => (
        <DePlugin key={`${p.carpeta}/${p.que}`} p={p} />
      ))}
      {sitios.map((s) => (
        <Sitio key={s.url} {...s} />
      ))}
      {secciones.map((s) => (
        <LoQueSeDecide key={`${s.ruta}#${s.ancla}`} s={s} abrirDoc={abrirDoc} />
      ))}
      {faltan.map((f) => (
        <FaltaCosa key={f.cita} nombre={f.nombre} ruta={f.cita} que="No se encontró." />
      ))}
      {j.scripts.length > 0 && <ScriptsCitados ruta={ruta} scripts={j.scripts} />}
    </div>
  )
}

/**
 * Los scripts de `docs/scripts.md` que cita la pregunta (`scripts.md` › Armar la última versión), como botones que los
 * corren igual que en Scripts (T-169): a la vista, sin abrir los detalles, porque casi siempre son el primer paso.
 */
export function ScriptsCitados({ ruta, scripts }: { ruta: string; scripts: ScriptVista[] }) {
  const { ultima, correr } = useCorrida(ruta)
  return (
    <div className="scripts-q">
      {scripts.map((s) => {
        const corrida = ultima?.id === s.id ? ultima.estado : null
        const corriendo = corrida === 'corriendo'
        const error = corrida !== null && !corriendo && corrida.tipo === 'error' ? corrida : null
        const que = s.modo === 'comando' ? `Corre «${s.valor}» en una ventana de consola` : `Abre ${s.valor}`
        return (
          <div key={s.id} className="script-q" data-script={s.id}>
            <button
              type="button"
              className="boton secundario chico correr-q"
              disabled={s.falta !== null || corriendo}
              title={s.falta ?? que}
              onClick={() => void correr(s.id)}
            >
              <Icono nombre={s.modo === 'abrir' ? 'abrir' : 'play'} />
              {s.nombre}
            </button>
            <Meta s={s} corrida={corrida} />
            {error && (
              <div className="recuadro error error-script-q" role="alert">
                <Icono nombre="error" />
                <span>{error.mensaje}</span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
