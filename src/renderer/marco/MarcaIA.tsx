// La marca de cómo está una IA (T-440, D-479; maqueta `esperas`), la misma en las pestañas, la tarjeta, el robot, Frentes
// y el chat. Lo único que gira es una IA encendida. Qué estado tiene cada una lo dice `compartido/estado-ia.ts`.
import { useEffect, useMemo, useState } from 'react'
import {
  cuantoLleva,
  type EstadoIA,
  type IaEnMarcha,
  iasEnMarcha,
  lineasDe,
  lugarEnFila,
  queCorre,
  type Separadas,
  separar,
  textoSeparadas,
  turnosEsperados,
} from '../../compartido/estado-ia'
import { usarEstado } from '../estado'
import { Icono } from '../ui/Icono'

/** Las IA con algo en marcha, de todos los proyectos, al día con cada cambio. */
export function useIas(): IaEnMarcha[] {
  const fichas = usarEstado((s) => s.fichas)
  const programas = usarEstado((s) => s.programas)
  const encargos = usarEstado((s) => s.encargos)
  return useMemo(
    () => iasEnMarcha(fichas, programas, turnosEsperados(encargos)),
    [fichas, programas, encargos],
  )
}

/** La hora, que avanza sola: los minutos de lo que corre cambian aunque no pase nada más. */
export function useMinutos(): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 20_000)
    return () => clearInterval(reloj)
  }, [])
  // Algo que empezó recién puede ser más nuevo que el último aviso del reloj.
  return Math.max(ahora, Date.now())
}

/** Decorativa: lo que significa lo dice, en palabras, el botón o el renglón que la lleva. */
export function MarcaIA({ estado, title }: { estado: EstadoIA; title?: string }) {
  const ahora = useMinutos()
  const clase = estado.e === 'trabaja' ? 'marca-ia trabaja' : 'marca-ia'
  return (
    <span className={clase} data-estado={estado.e} title={title} aria-hidden="true">
      {estado.e === 'trabaja' ? (
        <Icono nombre="sync" gira />
      ) : estado.e === 'programa' ? (
        <>
          <Icono nombre="scripts" />
          {cuantoLleva(estado, ahora)}
        </>
      ) : estado.e === 'fila' ? (
        lugarEnFila(estado.lugar)
      ) : (
        <Icono nombre={estado.e === 'frenado' ? 'pausa' : 'reloj'} />
      )}
    </span>
  )
}

/**
 * Lo de un proyecto entero en una sola señal: la ruedita si hay una IA encendida, si no la consola, si no el reloj y
 * cuántos esperan en la fila. Null sin nada. `palabras`: se leen (la tarjeta) o quedan para el lector de pantalla (la
 * pestaña, donde no entran).
 */
export function SenalProyecto({ ias, palabras }: { ias: readonly IaEnMarcha[]; palabras: boolean }) {
  const ahora = useMinutos()
  const s = separar(ias)
  const que = queMuestra(s)
  if (!que) return null
  const n = s[que].length
  const uno = que === 'programas' && n === 1 ? s.programas[0]?.estado : undefined
  const lleva = uno && cuantoLleva(uno, ahora)
  const texto =
    que === 'trabajan'
      ? n === 1
        ? 'Trabajando'
        : `${n} trabajando`
      : que === 'fila'
        ? `${n} en la fila`
        : uno
          ? `${queCorre(uno)}${lleva && ` · ${lleva}`}`
          : `${n} programas corriendo`
  const corto = uno ? lleva : que === 'trabajan' && n === 1 ? '' : `${n}`
  return (
    <span
      className={que === 'trabajan' ? 'senal verde' : 'senal'}
      data-estado={que}
      title={[textoSeparadas(s), ...lineasDe(ias, ahora)].join('\n')}
    >
      <Icono
        nombre={que === 'trabajan' ? 'sync' : que === 'programas' ? 'scripts' : 'reloj'}
        gira={que === 'trabajan'}
      />
      {palabras ? (
        texto
      ) : (
        <>
          {corto && <span aria-hidden="true">{corto}</span>}
          <span className="solo-lector">{texto}</span>
        </>
      )}
    </span>
  )
}

/** Cuál de las tres manda. */
export const queMuestra = (s: Separadas): keyof Separadas | null =>
  s.trabajan.length ? 'trabajan' : s.programas.length ? 'programas' : s.fila.length ? 'fila' : null
