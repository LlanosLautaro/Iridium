// Los frentes de un proyecto en el celular (T-320, maqueta `movil-frentes`), para mirar: la lista, como la columna de
// Frentes de la PC (lo que sigue en cada uno, si trabaja una IA, si avanza sola y lo que te espera), y uno abierto con
// su camino (la pieza Camino): lo hecho plegado, lo que sigue y qué espera cada paso. Se tocan solo las preguntas.
import type { FrenteCelular, FrentesCelular } from '@iridium/src/compartido/celular'
import { queSigue } from '@iridium/src/compartido/frentes'
import type { PasoCamino } from '@iridium/src/compartido/puente'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { SinPc } from './SinPc'

/** Dónde quedó cada pantalla (hasta dónde se bajó y si se desplegó): al volver de una pregunta sigue igual. */
const lugares = new Map<string, { bajado: number; desplegado: boolean }>()
/** Al abrirla de nuevo desde la pantalla de antes, empieza arriba. */
export const olvidarLugar = (clave: string) => lugares.delete(clave)

function useLugar(clave: string) {
  const cuerpo = useRef<HTMLDivElement>(null)
  const [desplegado, setDesplegado] = useState(() => lugares.get(clave)?.desplegado ?? false)
  const guardar = (x: Partial<{ bajado: number; desplegado: boolean }>) =>
    lugares.set(clave, { bajado: 0, desplegado: false, ...lugares.get(clave), ...x })
  useLayoutEffect(() => {
    if (cuerpo.current) cuerpo.current.scrollTop = lugares.get(clave)?.bajado ?? 0
  }, [clave])
  return {
    cuerpo,
    alBajar: () => guardar({ bajado: cuerpo.current?.scrollTop ?? 0 }),
    desplegado,
    desplegar: (si: boolean) => {
      guardar({ desplegado: si })
      setDesplegado(si)
    },
  }
}

interface DePantalla {
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
}

function Marco({
  titulo,
  sub,
  lugar,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  children,
}: DePantalla & {
  titulo: string
  sub: string
  lugar: ReturnType<typeof useLugar>
  children: ReactNode
}) {
  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>{titulo}</b>
          <span>{sub}</span>
        </span>
      </header>
      <div className="cuerpo-cel" ref={lugar.cuerpo} onScroll={lugar.alBajar}>
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        {children}
      </div>
    </div>
  )
}

/** Lo que se dice mientras no hay frentes para mostrar. */
const mientras = (datos: FrentesCelular | null | 'vieja', sinPc: number | null) =>
  datos === 'vieja'
    ? 'Tu PC ya no muestra los frentes de este proyecto.'
    : sinPc === null
      ? 'Cargando…'
      : 'Sin la PC no se ven: todavía no los abriste en este celular.'

const teEsperan = (n: number) => `${n} te ${n === 1 ? 'espera' : 'esperan'}`

/** La lista de frentes de un proyecto. */
export function Frentes({
  clave,
  nombre,
  datos,
  alAbrir,
  ...p
}: DePantalla & {
  clave: string
  /** El nombre del proyecto. */
  nombre: string
  /** null mientras llega; `vieja`, la PC ya no los da. */
  datos: FrentesCelular | null | 'vieja'
  alAbrir: (f: FrenteCelular) => void
}) {
  const lugar = useLugar(clave)
  const frentes = datos === null || datos === 'vieja' ? null : datos.frentes
  const lista = (grupo: FrenteCelular['grupo']) => (frentes ?? []).filter((f) => f.grupo === grupo)
  const filas = (fs: FrenteCelular[]) => (
    <ul className="proyectos frentes-cel">
      {fs.map((f) => (
        <li key={f.clave}>
          <button type="button" className="proy" onClick={() => alAbrir(f)}>
            <span className="cuerpo-p">
              <span className="nombre">{f.nombre}</span>
              <span className="linea">{f.detalle}</span>
              {(f.trabajando || f.avance === 'sola' || f.preguntas > 0) && (
                <span className="marcas-frente">
                  {/* Sin la PC, lo que se ve es de antes: nada trabaja. */}
                  {f.trabajando && p.sinPc === null && (
                    <span className="senal verde">
                      <Icono nombre="sync" gira />
                      Trabajando
                    </span>
                  )}
                  {f.preguntas > 0 && (
                    <span className={f.frenan > 0 ? 'senal ambar' : 'senal'}>{teEsperan(f.preguntas)}</span>
                  )}
                  {f.avance === 'sola' && (
                    <span className="senal">
                      <Icono nombre="robot" />
                      avanza sola
                    </span>
                  )}
                </span>
              )}
            </span>
            <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
          </button>
        </li>
      ))}
    </ul>
  )
  const activos = lista('activos')
  const empezar = lista('empezar')
  const archivados = lista('archivados')
  const preguntasArchivadas = archivados.reduce((n, f) => n + f.preguntas, 0)
  return (
    <Marco titulo="Frentes" sub={nombre} lugar={lugar} {...p}>
      {!frentes && <p className="gris">{mientras(datos, p.sinPc)}</p>}
      {frentes?.length === 0 && <p className="gris">Este proyecto todavía no tiene frentes.</p>}
      {activos.length > 0 && filas(activos)}
      {frentes && activos.length === 0 && archivados.length > 0 && (
        <p className="gris">Ningún frente tiene nada por hacer.</p>
      )}
      {empezar.length > 0 && (
        <section className="bloque">
          <h2 className="bloque-titulo">
            Por empezar <span className="cuenta">{empezar.length}</span>
          </h2>
          {filas(empezar)}
        </section>
      )}
      {archivados.length > 0 && (
        <section className="bloque">
          <button
            type="button"
            className="boton sin-fondo ver-dias"
            aria-expanded={lugar.desplegado}
            onClick={() => lugar.desplegar(!lugar.desplegado)}
          >
            Archivados <span className="cuenta">{archivados.length}</span>
            {preguntasArchivadas > 0 && !lugar.desplegado && (
              <span className={archivados.some((f) => f.frenan > 0) ? 'senal ambar' : 'senal'}>
                {teEsperan(preguntasArchivadas)}
              </span>
            )}
          </button>
          {lugar.desplegado && filas(archivados)}
        </section>
      )}
    </Marco>
  )
}

/** Un frente abierto: qué espera, sus preguntas, su camino y lo aprobado. `f` undefined, ya no está en la PC. */
export function CaminoFrente({
  clave,
  nombre,
  titulo,
  f,
  datos,
  dicho,
  esperando,
  alAbrirPregunta,
  ...p
}: DePantalla & {
  clave: string
  /** El nombre del proyecto. */
  nombre: string
  titulo: string
  f: FrenteCelular | undefined
  datos: FrentesCelular | null | 'vieja'
  /** Lo que pasó al tocar una pregunta que ya no espera respuesta. */
  dicho: string | null
  /** Si una pregunta ya tiene su respuesta en espera, en el celular. */
  esperando: (codigo: string) => boolean
  alAbrirPregunta: (codigo: string) => void
}) {
  const lugar = useLugar(clave)
  const comoVa = f?.motivo ?? (f?.avance === 'sola' ? 'La IA sigue sola este frente.' : null)
  return (
    <Marco titulo={titulo} sub={f?.estado ? `${nombre} · ${f.estado}` : nombre} lugar={lugar} {...p}>
      {!f && (
        <p className="gris">
          {datos === null || datos === 'vieja'
            ? mientras(datos, p.sinPc)
            : 'Este frente ya no está en el proyecto.'}
        </p>
      )}
      {dicho && (
        <p className="gris" role="status">
          {dicho}
        </p>
      )}
      {comoVa && <p className="gris como-va">{comoVa}</p>}
      {f && f.teEsperan.length > 0 && (
        <section className="bloque">
          <h2 className="bloque-titulo">
            Te {f.teEsperan.length === 1 ? 'espera' : 'esperan'}
            <span className={f.frenan > 0 ? 'cuenta frena' : 'cuenta'}>{f.teEsperan.length}</span>
          </h2>
          <ul className="preguntas">
            {f.teEsperan.map((q) => (
              <li key={q.codigo}>
                <button type="button" className="preg" onClick={() => alAbrirPregunta(q.codigo)}>
                  <span className="linea">
                    <span className="codigo">{q.codigo}</span>
                    <span className="gris">{q.tipo}</span>
                    {esperando(q.codigo) ? (
                      <span className="senal">
                        <Icono nombre="reloj" />
                        En espera
                      </span>
                    ) : (
                      q.frena && <span className="senal ambar">frena</span>
                    )}
                  </span>
                  <span>{q.titulo}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {f?.error && (
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">{f.error}</div>
        </div>
      )}
      {f && f.pasos.length > 0 && (
        <section className="bloque">
          <h2 className="bloque-titulo">Camino</h2>
          <Camino
            pasos={f.pasos}
            pausa={f.pausa}
            desplegado={lugar.desplegado}
            alDesplegar={lugar.desplegar}
            alAbrirPregunta={alAbrirPregunta}
            esperando={esperando}
          />
        </section>
      )}
      {f?.nota && <p className="gris">{f.nota}</p>}
      {f && f.aprobado.length > 0 && (
        <section className="bloque">
          <h2 className="bloque-titulo">
            {f.pasos.length > 0 ? 'Aprobado, sin lugar en la ruta' : 'Aprobado'}
            <span className="cuenta">{f.aprobado.length}</span>
          </h2>
          <ul className="preguntas aprobado-frente">
            {f.aprobado.map((t) => (
              <li key={t.codigo} className="preg">
                <span className="linea">
                  <span className="codigo">{t.codigo}</span>
                  {t.enCurso && <span className="senal blanco">En curso</span>}
                </span>
                <span>{t.titulo}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Marco>
  )
}

/** El camino, como en la PC: los hechos antes del último, plegados; el que sigue, resaltado; las ramas, con su codo. */
function Camino({
  pasos,
  pausa,
  desplegado,
  alDesplegar,
  alAbrirPregunta,
  esperando,
}: {
  pasos: PasoCamino[]
  pausa: boolean
  desplegado: boolean
  alDesplegar: (si: boolean) => void
  alAbrirPregunta: (codigo: string) => void
  esperando: (codigo: string) => boolean
}) {
  const ultimoHecho = pasos.map((p) => p.marca).lastIndexOf('hecho')
  const desde = desplegado ? 0 : Math.max(0, ultimoHecho)
  const plegados = pasos.slice(0, desde).filter((p) => p.marca === 'hecho').length
  const conPlegado = ultimoHecho > 0
  const foco = queSigue(pasos)
  const ultimo = pasos.length - 1
  const tramo = (p: PasoCamino, clave: string, carriles: string[]) => (
    <Tramo
      key={clave}
      p={p}
      foco={p === foco}
      pausa={pausa}
      carriles={carriles}
      alAbrirPregunta={alAbrirPregunta}
      esperando={esperando}
    />
  )
  return (
    <div className="camino">
      {conPlegado && (
        <div className="tramo principal hecho plegado">
          <div className="carril abajo">
            <span className="punto-camino" aria-hidden="true">
              {desplegado ? '−' : '+'}
            </span>
          </div>
          <div className="texto-tramo">
            <button
              type="button"
              className="nombre-tramo"
              aria-expanded={desplegado}
              onClick={() => alDesplegar(!desplegado)}
            >
              {desplegado
                ? 'Plegar los hechos de antes'
                : `${plegados} ${plegados === 1 ? 'hecho' : 'hechos'} antes`}
            </button>
          </div>
        </div>
      )}
      {pasos.flatMap((p, i) =>
        i < desde
          ? []
          : [
              tramo(p, `${i}`, [
                `${i > desde || conPlegado ? 'arriba' : ''} ${i < ultimo || p.ramas.length > 0 ? 'abajo' : ''}`.trim(),
              ]),
              ...p.ramas.map((r, j) =>
                tramo(r, `${i}-${j}`, [
                  i < ultimo ? 'sigue' : '',
                  `${j === 0 ? 'codo' : 'arriba'} ${j < p.ramas.length - 1 ? 'abajo' : ''}`.trim(),
                ]),
              ),
            ],
      )}
    </div>
  )
}

function Tramo({
  p,
  foco,
  pausa,
  carriles,
  alAbrirPregunta,
  esperando,
}: {
  p: PasoCamino
  foco: boolean
  pausa: boolean
  carriles: string[]
  alAbrirPregunta: (codigo: string) => void
  esperando: (codigo: string) => boolean
}) {
  const viene = p.marca === 'viene'
  const espera = viene ? p.espera : null
  const enPausa = foco && pausa && !espera
  const clase = !viene ? p.marca : espera ? 'espera' : enPausa ? 'pausa' : foco ? 'foco' : ''
  // Lo que el camino dice con el color, para el lector de pantalla.
  const comoVa =
    p.marca === 'hecho' || p.marca === 'descartado'
      ? p.marca
      : foco && !espera && !enPausa
        ? 'es el que sigue'
        : null
  return (
    <div
      className={`tramo ${carriles.length > 1 ? 'rama' : 'principal'} ${clase}`.trim()}
      aria-current={foco ? 'step' : undefined}
    >
      {carriles.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: el primer carril es el del camino, el segundo el de la rama.
        <div key={i} className={`carril ${c}`.trim()}>
          {i === carriles.length - 1 && <span className="punto-camino" aria-hidden="true" />}
        </div>
      ))}
      <div className="texto-tramo">
        <span className="nombre-tramo">
          {p.texto}
          {comoVa && <span className="solo-lector">, {comoVa}</span>}
        </span>
        {viene && (p.marcas || espera || p.procesar || enPausa) && (
          <span className="pie-tramo">
            {p.marcas?.tamano && <span>{p.marcas.tamano}</span>}
            {espera ? (
              <button
                type="button"
                className="boton secundario te-espera"
                onClick={() => alAbrirPregunta(espera)}
              >
                {esperando(espera) ? 'En espera' : 'Te espera'} · {espera}
              </button>
            ) : enPausa ? (
              <span className="senal ambar">En pausa</span>
            ) : p.procesar ? (
              <span className="senal">Respondida, sin procesar · {p.procesar}</span>
            ) : p.marcas?.depende ? (
              <span className="senal">espera otra cosa</span>
            ) : (
              p.marcas?.sola && (
                <span className="senal">
                  <Icono nombre="robot" />
                  sola
                </span>
              )
            )}
          </span>
        )}
      </div>
    </div>
  )
}
