// Las opciones de una maqueta lado a lado (DS-5, DS-12; DI-I4 y DI-I5, D-363): hasta tres a la vez, vivas y del mismo
// tamaño, cada una con su letra, su nombre y por qué apuesta; la de hoy se suma a la izquierda con «La de hoy». Cada una
// tiene Quedarme con esta, Más como esta y Agrandar (a la grande, para usarla y comentarla con F8: un solo `webview` a
// la vez). Arriba, Otras tres y Guardar para después; abajo, Mezclar dos. Si hay más de tres, se ven de a tres, las más
// nuevas primero, y Anteriores lleva a las de antes. Mientras la IA escribe las pedidas, su lugar lo dice.
import { useEffect, useRef, useState } from 'react'
import type { MaquetaVista, VersionVista } from '../../../../compartido/diseno'
import { Icono } from '../../../ui/Icono'
import { Menu } from '../../../ui/Menu'
import { useAtrasAlLienzo } from './atras'
import { ALTO_MAQUETA, ANCHO_MAQUETA } from './Miniatura'
import { POR_VEZ, tandas } from './tandas'

/** La letra de un archivo de versión: `versiones/bandeja/b.html` → `B`. */
function letraDe(archivo: string): string {
  return (archivo.split('/').pop() ?? '').replace(/\.html?$/i, '').toUpperCase()
}

/** Una maqueta viva al ancho de su columna: un `iframe` aislado, como las miniaturas, pero que se puede usar. */
function Viva({ base, maqueta }: { base: string; maqueta: MaquetaVista }) {
  const marco = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(0)
  useEffect(() => {
    const el = marco.current
    if (!el) return
    const o = new ResizeObserver(([e]) => setAncho(e?.contentRect.width ?? 0))
    o.observe(el)
    return () => o.disconnect()
  }, [])
  const escala = ancho / ANCHO_MAQUETA
  return (
    <div
      ref={marco}
      className={maqueta.rota ? 'di-marco di-version-marco rota' : 'di-marco di-version-marco'}
      style={{ aspectRatio: `${ANCHO_MAQUETA} / ${ALTO_MAQUETA}` }}
    >
      {maqueta.rota ? (
        <span className="di-motivo">{maqueta.rota}</span>
      ) : (
        ancho > 0 && (
          <iframe
            key={maqueta.huella}
            title={maqueta.nombre}
            src={`${base}${maqueta.archivo}?v=${maqueta.huella}`}
            sandbox="allow-scripts"
            style={{ width: ANCHO_MAQUETA, height: ALTO_MAQUETA, transform: `scale(${escala})` }}
          />
        )
      )}
    </div>
  )
}

/** Una columna: la de hoy, una opción que ya está o el lugar de una pedida. */
type Columna =
  | { tipo: 'hoy'; m: MaquetaVista }
  | { tipo: 'opcion'; m: VersionVista }
  | { tipo: 'esperando'; archivo: string }

const claveDe = (c: Columna) => (c.tipo === 'esperando' ? c.archivo : c.m.archivo)
const letraColumna = (c: Columna) =>
  c.tipo === 'hoy' ? 'hoy' : c.tipo === 'opcion' ? c.m.letra : letraDe(c.archivo)

export function Versiones({
  base,
  hoy,
  pidiendo,
  faltan,
  error,
  trabajando,
  quieto,
  agrandar,
  quedarme,
  otrasTres,
  masComoEsta,
  mezclar,
  volver,
}: {
  /** La de las miniaturas: `maqueta://<id>/`. */
  base: string
  /** La maqueta del índice, con sus versiones. */
  hoy: MaquetaVista
  /**
   * Las opciones pedidas (`versiones/bandeja/b.html`…), o null: citadas en la conversación sin mandar todavía, o ya
   * mandadas y la IA escribiéndolas (D-196).
   */
  pidiendo: { archivos: readonly string[]; citada: boolean } | null
  /** Las letras que la IA no escribió al terminar su turno; vacío si no falta ninguna. */
  faltan: readonly string[]
  error: string | null
  trabajando: boolean
  /** Hay un cuadro abierto encima: Esc es suyo. */
  quieto: boolean
  agrandar: (archivo: string) => void
  /** Null: quedarse con la de hoy. */
  quedarme: (version: string | null) => void
  otrasTres: () => void
  masComoEsta: (version: string) => void
  /** Dos archivos: la maqueta de hoy o versiones suyas. */
  mezclar: (a: string, b: string) => void
  volver: () => void
}) {
  useAtrasAlLienzo(volver, quieto)
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !quieto) volver()
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [volver, quieto])

  // Las opciones que ya están y el lugar de las pedidas que faltan, en el orden de sus letras.
  const esperando = (pidiendo?.archivos ?? []).filter((a) => !hoy.versiones.some((v) => v.archivo === a))
  const todas: Columna[] = [
    ...hoy.versiones.map((m): Columna => ({ tipo: 'opcion', m })),
    ...esperando.map((archivo): Columna => ({ tipo: 'esperando', archivo })),
  ].sort((a, b) => claveDe(a).localeCompare(claveDe(b), 'es', { numeric: true }))
  const grupos = tandas(todas)

  // La tanda que se mira: la más nueva, y otra vez la más nueva cuando se piden otras.
  const [tanda, setTanda] = useState(0)
  const clavePedido = pidiendo?.archivos.join('|') ?? ''
  // biome-ignore lint/correctness/useExhaustiveDependencies: al pedir otras, se vuelve a la más nueva.
  useEffect(() => setTanda(0), [clavePedido])
  const t = Math.min(tanda, Math.max(0, grupos.length - 1))
  const visibles = grupos[t] ?? []

  // La de hoy: a la izquierda si hay menos de tres opciones para mirar (sin contar las que la IA todavía escribe), salvo
  // que el usuario diga otra cosa.
  const [conHoyElegido, setConHoy] = useState<boolean | null>(null)
  const conHoy = conHoyElegido ?? visibles.filter((c) => c.tipo === 'opcion').length < POR_VEZ
  const columnas: Columna[] = [...(conHoy ? [{ tipo: 'hoy', m: hoy } as Columna] : []), ...visibles]

  const n = hoy.versiones.length
  const ocupado = trabajando ? 'Su IA está trabajando' : undefined
  // Las que se pueden mezclar: las que se ven y ya están (también la de hoy, si se ve).
  const mezclables = columnas.filter(
    (c): c is Exclude<Columna, { tipo: 'esperando' }> => c.tipo !== 'esperando',
  )
  const pares = mezclables.flatMap((a, i) => mezclables.slice(i + 1).map((b) => [a, b] as const))
  const rango =
    visibles.length === 0
      ? null
      : visibles.length === 1
        ? letraColumna(visibles[0] as Columna)
        : `${letraColumna(visibles[0] as Columna)}–${letraColumna(visibles[visibles.length - 1] as Columna)}`

  return (
    <div className="di-grande di-opciones">
      <div className="di-grande-cab">
        <button type="button" className="boton sin-fondo chico" onClick={volver} title="Volver (Esc)">
          <Icono nombre="atras" />
          Volver
        </button>
        <span className="di-grande-t" aria-live="polite">
          <b>{hoy.nombre}</b>
          {n > 0 && <span className="sub"> · {n === 1 ? '1 opción' : `${n} opciones`}</span>}
          {grupos.length > 1 && rango && <span className="sub"> · se ven {rango}</span>}
        </span>
        {grupos.length > 1 && (
          <span className="di-tandas">
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={t >= grupos.length - 1}
              title="Las tres de antes"
              onClick={() => setTanda(t + 1)}
            >
              Anteriores
            </button>
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={t === 0}
              title="Las tres más nuevas"
              onClick={() => setTanda(t - 1)}
            >
              Más nuevas
            </button>
          </span>
        )}
        <label className="interruptor" title="Suma la maqueta de hoy a la izquierda, para comparar">
          <input
            type="checkbox"
            role="switch"
            aria-checked={conHoy}
            checked={conHoy}
            onChange={(e) => setConHoy(e.target.checked)}
          />
          La de hoy
        </label>
        <button
          type="button"
          className="boton secundario chico"
          disabled={trabajando}
          title={
            ocupado ??
            'La IA trae tres nuevas, distintas de estas; estas quedan guardadas. El pedido queda citado en la conversación'
          }
          onClick={otrasTres}
        >
          <Icono nombre="sync" />
          {n > 0 ? 'Otras tres' : 'Tres opciones'}
        </button>
        <button
          type="button"
          className="boton sin-fondo chico"
          title="Vuelve sin elegir; las opciones quedan guardadas"
          onClick={volver}
        >
          Guardar para después
        </button>
      </div>
      {error && (
        <p className="script-msg error" role="alert">
          <Icono nombre="error" />
          {error}
        </p>
      )}
      {faltan.length > 0 && (
        <p className="di-aviso" role="note">
          <Icono nombre="espera" />
          {faltan.length === 1
            ? `La IA terminó sin escribir la opción ${faltan[0]}: mira la conversación.`
            : `La IA terminó sin escribir las opciones ${faltan.join(', ')}: mira la conversación.`}
        </p>
      )}
      <div
        className="di-versiones"
        style={{ gridTemplateColumns: `repeat(${columnas.length}, minmax(0, 1fr))` }}
      >
        {columnas.map((c) =>
          c.tipo === 'esperando' ? (
            <section key={c.archivo} className="di-version" aria-label={`Opción ${letraDe(c.archivo)}`}>
              <div className="di-version-t">
                <span className="di-nombre">
                  <span className="di-letra">{letraDe(c.archivo)}</span>
                  <b className="di-version-frase">Opción nueva</b>
                </span>
                <p className="di-apuesta">
                  {pidiendo?.citada
                    ? 'Citada en la conversación: escribe qué quieres ver y mándala'
                    : 'Pedida en la conversación'}
                </p>
              </div>
              <div
                className="di-marco di-version-marco rota di-escribiendo"
                style={{ aspectRatio: `${ANCHO_MAQUETA} / ${ALTO_MAQUETA}` }}
                role="status"
              >
                <span>
                  {pidiendo?.citada
                    ? 'Aparece acá cuando la IA la escriba'
                    : 'La IA está escribiendo la opción…'}
                </span>
              </div>
            </section>
          ) : (
            <section
              key={c.m.archivo}
              className="di-version"
              aria-label={c.tipo === 'hoy' ? 'Hoy' : `Opción ${c.m.letra}`}
            >
              <div className="di-version-t">
                <span className="di-nombre">
                  {c.tipo === 'opcion' ? (
                    <span className="di-letra">{c.m.letra}</span>
                  ) : (
                    <span className="di-letra di-hueco" aria-hidden="true">
                      A
                    </span>
                  )}
                  <b
                    className="di-version-frase"
                    title={c.tipo === 'opcion' ? (c.m.descripcion ?? undefined) : undefined}
                  >
                    {c.tipo === 'hoy' ? 'Hoy' : (c.m.descripcion ?? 'Sin la frase con que se pidió')}
                  </b>
                  {c.m.cambiada && <span className="di-punto" aria-hidden="true" />}
                </span>
                <p className="di-apuesta">
                  {c.tipo === 'hoy' ? 'La maqueta como está' : (c.m.apuesta ?? '')}
                </p>
              </div>
              <Viva base={base} maqueta={c.m} />
              <div className="di-version-acc">
                {n > 0 && (
                  <button
                    type="button"
                    className="boton secundario chico"
                    disabled={trabajando}
                    title={
                      ocupado ??
                      (c.tipo === 'opcion'
                        ? 'Esta pasa a ser la maqueta y las otras opciones van a la papelera'
                        : 'La maqueta queda como está y las opciones van a la papelera')
                    }
                    onClick={() => quedarme(c.tipo === 'opcion' ? c.m.archivo : null)}
                  >
                    Quedarme con esta
                  </button>
                )}
                <span className="der">
                  {c.tipo === 'opcion' && (
                    <button
                      type="button"
                      className="boton sin-fondo chico"
                      disabled={trabajando}
                      title={
                        ocupado ??
                        `Deja citado en la conversación «otras tres a partir de la ${c.m.letra}», para que escribas qué te gustó`
                      }
                      onClick={() => masComoEsta(c.m.archivo)}
                    >
                      <Icono nombre="comentar" />
                      Más como esta
                    </button>
                  )}
                  <button
                    type="button"
                    className="boton solo-icono chico"
                    aria-label="Agrandar"
                    title="Agrandar: verla grande y usarla; F8 la comenta"
                    onClick={() => agrandar(c.m.archivo)}
                  >
                    <Icono nombre="abrir" />
                  </button>
                </span>
              </div>
            </section>
          ),
        )}
      </div>
      {pares.length > 0 && (
        <div className="di-opciones-pie">
          <Menu
            titulo="Deja citado en la conversación un pedido para juntar lo que elijas de cada una"
            claseLista="arriba derecha"
            deshabilitado={trabajando}
            boton={<>Mezclar dos…</>}
          >
            {(cerrar) => (
              <>
                <h4 className="titulo-menu">Mezclar dos</h4>
                {pares.map(([a, b]) => {
                  const nombre = (c: Columna) => (c.tipo === 'hoy' ? 'la de hoy' : `la ${letraColumna(c)}`)
                  const ma = a.m.archivo
                  const mb = b.m.archivo
                  return (
                    <button
                      key={`${ma}|${mb}`}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        cerrar()
                        mezclar(ma, mb)
                      }}
                    >
                      Mezclar {nombre(a)} y {nombre(b)}
                    </button>
                  )
                })}
              </>
            )}
          </Menu>
        </div>
      )}
    </div>
  )
}
