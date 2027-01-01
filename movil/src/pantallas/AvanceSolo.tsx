// El avance solo de un proyecto en el celular (T-320, maqueta `movil-avance`): el interruptor de Ajustes › Este proyecto
// de la PC, lo que trabaja ahora con Frenar, los pasos de hoy y, en otra pantalla, los de los días anteriores.
import type { PasoAvanzado, PedidoAvance, ProyectoAbierto } from '@iridium/src/compartido/celular'
import { diaCorto } from '@iridium/src/compartido/fechas'
import { porDia } from '@iridium/src/compartido/novedades-proyecto'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { type ReactNode, useState } from 'react'
import { SinPc } from './SinPc'

const hhmm = (ms: number) => new Date(ms).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Lo de la derecha de un paso: la hora y, si no terminó bien, por qué; las preguntas que dejó. */
export function metaDePaso(p: PasoAvanzado): string {
  if (p.estado === 'en-curso') return 'en curso'
  return [
    p.cuando !== null ? hhmm(p.cuando) : null,
    p.estado === 'cortado' ? 'se cortó' : p.estado === 'sin-uso' ? 'sin uso' : null,
    p.preguntas ? `dejó ${p.preguntas} ${p.preguntas === 1 ? 'pregunta' : 'preguntas'}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Un paso: el robot si trabaja ahora, la consola si corre un programa con su IA apagada, el tilde si terminó. `accion` reemplaza a «en curso». */
function Paso({ paso, accion, sinPc }: { paso: PasoAvanzado; accion?: ReactNode; sinPc?: boolean }) {
  const enCurso = paso.estado === 'en-curso'
  return (
    <li className={accion ? 'paso-hecho con-accion' : 'paso-hecho'}>
      <span
        className={
          enCurso && (sinPc || paso.programa)
            ? 'senal'
            : paso.estado === 'hecho' || enCurso
              ? 'senal verde'
              : 'senal ambar'
        }
      >
        <Icono
          nombre={
            paso.programa ? 'scripts' : enCurso ? 'robot' : paso.estado === 'hecho' ? 'tilde' : 'espera'
          }
        />
      </span>
      <span className="que">
        {/* Sin la PC, lo que se ve es de antes: no se sabe si sigue. */}
        {enCurso
          ? `${sinPc ? 'La última vez' : paso.programa ? 'Corre su programa' : 'Ahora'}: ${paso.texto}`
          : paso.texto}
        {/* Con preguntas, lo de la derecha no entra al lado del texto. */}
        {paso.preguntas && <span className="meta debajo-paso">{metaDePaso(paso)}</span>}
      </span>
      {accion ?? (!paso.preguntas && !(enCurso && sinPc) && <span className="meta">{metaDePaso(paso)}</span>)}
    </li>
  )
}

const Pasos = ({ pasos }: { pasos: PasoAvanzado[] }) => (
  <ul className="pasos">
    {pasos.map((p, i) => (
      <Paso key={`${p.cuando ?? `ahora${i}`}-${p.texto}`} paso={p} />
    ))}
  </ul>
)

/** Qué pasa con el interruptor como está. */
export function explicacion(a: { prendido: boolean; enLaPc: boolean }, trabajando: number): string {
  if (!a.prendido)
    return trabajando > 0
      ? 'Apagado: lo de ahora sigue hasta terminar y no toma otro paso.'
      : 'Apagado: no toma nada de este proyecto, tampoco tus respuestas.'
  if (!a.enLaPc)
    return trabajando > 0
      ? 'En los Ajustes de tu PC el avance solo está apagado: lo de ahora sigue hasta terminar y no toma otro paso.'
      : 'En los Ajustes de tu PC el avance solo está apagado: por eso no avanza en ningún proyecto.'
  return 'La IA sigue sola los pasos marcados de este proyecto.'
}

export function AvanceSolo({
  abierto,
  sinPc,
  alManejar,
  alVerDias,
}: {
  abierto: ProyectoAbierto
  sinPc: boolean
  alManejar: (accion: PedidoAvance['accion']) => Promise<number | string>
  alVerDias: () => void
}) {
  const [haciendo, setHaciendo] = useState<PedidoAvance['accion'] | null>(null)
  const [dicho, setDicho] = useState<{ texto: string; error: boolean } | null>(null)
  // Lo último visto por una versión anterior de la app no trae Avanzó solo, ni los días una PC de antes.
  const { avance, avanzo = [], antes = [] } = abierto
  if (!avance && avanzo.length === 0 && antes.length === 0) return null
  const vivos = avanzo.filter((p) => p.estado === 'en-curso')
  const hechos = avanzo.filter((p) => p.estado !== 'en-curso')
  const hacer = async (accion: PedidoAvance['accion']) => {
    setHaciendo(accion)
    setDicho(null)
    const r = await alManejar(accion)
    setHaciendo(null)
    if (typeof r === 'string') setDicho({ texto: r, error: true })
    else if (accion === 'frenar')
      setDicho({
        texto:
          r === 0
            ? 'Ya había terminado: no había nada que frenar.'
            : avance?.prendido && avance.enLaPc
              ? 'Frenado. Lo hecho queda. Puede tomar otro paso: si no quieres que siga, apágalo.'
              : 'Frenado. Lo hecho queda y no toma otro paso.',
        error: false,
      })
  }
  // Un programa corre sin su IA (T-348): no hay a quién frenar.
  const frenables = vivos.filter((p) => !p.programa).length
  const frenar = avance && frenables > 0 && (
    <button
      type="button"
      className="boton secundario frenar"
      disabled={sinPc || haciendo !== null}
      onClick={() => void hacer('frenar')}
    >
      <Icono nombre="pausa" />
      {haciendo === 'frenar' ? 'Frenando…' : frenables > 1 ? `Frenar los ${frenables}` : 'Frenar'}
    </button>
  )
  const sola = (vivos.length === 1 && frenar) || undefined
  return (
    <section className="bloque avance-cel">
      <div className="titulo-avance">
        <h2 className="bloque-titulo">{avance ? 'Avance solo' : 'Avanzó solo'}</h2>
        {avance && (
          <label className="interruptor">
            {avance.prendido ? 'Prendido' : 'Apagado'}
            <input
              type="checkbox"
              role="switch"
              aria-label="Avance solo en este proyecto"
              aria-checked={avance.prendido}
              checked={avance.prendido}
              disabled={sinPc || haciendo !== null}
              onChange={() => void hacer(avance.prendido ? 'apagar' : 'prender')}
            />
          </label>
        )}
      </div>
      {avance && <p className="gris">{explicacion(avance, sinPc ? 0 : frenables)}</p>}
      {vivos.length > 0 && (
        <ul className="pasos">
          {vivos.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dos pasos en curso pueden llamarse igual.
            <Paso key={`${i}-${p.texto}`} paso={p} accion={p.programa ? undefined : sola} sinPc={sinPc} />
          ))}
        </ul>
      )}
      {vivos.length > 1 && frenar}
      <p className={dicho?.error ? 'dicho-avance error' : 'dicho-avance'} role="status">
        {dicho?.texto}
      </p>
      <Pasos pasos={hechos} />
      {antes.length > 0 && (
        <button type="button" className="boton sin-fondo ver-dias" onClick={alVerDias}>
          Días anteriores
          <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
        </button>
      )}
    </section>
  )
}

/** Lo que avanzó solo los días anteriores: un día por bloque, el más nuevo primero, como Novedades de la PC. */
export function DiasAnteriores({
  nombre,
  pasos,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
}: {
  nombre: string
  pasos: PasoAvanzado[]
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
}) {
  const conHora = pasos.flatMap((p) => (p.cuando === null ? [] : [{ ...p, cuando: p.cuando }]))
  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>Avanzó solo</b>
          <span>{nombre} · últimos 7 días</span>
        </span>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        {conHora.length === 0 && <p className="gris">No avanzó solo en los días anteriores.</p>}
        {porDia(conHora).map((d) => (
          <section key={d.dia} className="bloque">
            <h2 className="bloque-titulo">{conMayuscula(diaCorto(d.dia, new Date()))}</h2>
            <Pasos pasos={d.renglones} />
          </section>
        ))}
      </div>
    </div>
  )
}
