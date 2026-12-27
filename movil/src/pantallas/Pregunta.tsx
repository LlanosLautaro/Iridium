// Una pregunta (maqueta `movil-bandeja` › una decisión, una prueba): el código, el tipo y si frena; el título; «Qué se
// decide» (D-325); «Mostrar detalles» con el contexto; y la respuesta, con lo mismo que en la PC: las opciones con la recomendada, Otro
// y una nota (cada opción con lo que cambia); las casillas de una prueba con su nota, y Aprobar provisionalmente. El botón de abajo queda fijo. Lo
// escrito y no mandado se guarda en el celular al volver. Lo que cita y se mira (T-250), entre los detalles y la
// respuesta: las maquetas con su miniatura, que se abren enteras ahí mismo, y los sitios con su vista previa. La
// respuesta puede llevar fotos (T-320). Lo que ya comprobó otra IA no se muestra
// (D-356): una prueba con `Comprobado:` trae solo las casillas del usuario.
import type {
  BorradorCelular,
  CitadoCelular,
  PreguntaEntera,
  SeDecideCelular,
} from '@iridium/src/compartido/celular'
import { OTRO, puedeEnviar } from '@iridium/src/compartido/respuestas'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef, useState } from 'react'
import type { FotoLista } from '../fotos'
import { guardarBorrador, leerBorrador } from '../guardado'
import { type ImagenMaqueta, Mini } from './Diseno'
import { AgregarFotos, Miniaturas, useFotos } from './Fotos'
import { SinPc } from './SinPc'

/** El borrador vacío con tantas casillas como la pregunta. */
export function borradorVacio(puntos: number): BorradorCelular {
  return {
    opcion: null,
    otro: '',
    nota: '',
    marcas: Array.from({ length: puntos }, () => false),
    notas: Array.from({ length: puntos }, () => ''),
  }
}

/** Lo que se muestra al abrir: lo dejado en el celular, lo guardado en la PC o vacío. */
function inicial(q: PreguntaEntera, local: BorradorCelular | null): BorradorCelular {
  const b = local ?? q.borrador
  const n = q.puntos.length
  const ajustar = <T,>(xs: T[], vacio: T) => Array.from({ length: n }, (_, i) => xs[i] ?? vacio)
  return { ...b, marcas: ajustar(b.marcas, false), notas: ajustar(b.notas, '') }
}

/**
 * Lo citado a la vista en el celular (T-222, T-250): las maquetas de Diseño, que se tocan para verlas (T-320), y los
 * sitios con la Vista previa de un enlace (PZ-17); tocar un sitio lo abre en el navegador del celular.
 */
/**
 * Lo que se aprueba (T-161, pieza «Lo que se decide» de la PC): el documento o la sección que cita `Decide:`, en texto,
 * hasta una altura; «Mostrar todo» lo abre ahí mismo. Lo que pasó del tope se lee en la PC.
 */
function LoQueSeDecide({ s }: { s: SeDecideCelular }) {
  const [abierto, setAbierto] = useState(false)
  // Lo corto entra entero: «Mostrar todo» solo si pasa de la altura del cuadro (unos doce renglones).
  const largo = s.cortado || s.texto.length > 600 || s.texto.split('\n').length > 12
  return (
    <div className="se-decide se-decide-cel">
      <div className="cab-citado">
        <span className="que">{s.titulo || 'Lo que se aprueba'}</span>
        <code title={s.etiqueta}>{s.etiqueta.split(' › ')[0]}</code>
      </div>
      <p className={abierto || !largo ? 'cuadro-se-decide abierto' : 'cuadro-se-decide cerrado'}>{s.texto}</p>
      {largo && (
        <div className="pie-se-decide">
          <button
            type="button"
            className="boton sin-fondo chico"
            aria-expanded={abierto}
            onClick={() => setAbierto((a) => !a)}
          >
            <Icono nombre="chev" style={abierto ? { transform: 'rotate(90deg)' } : undefined} />
            {abierto ? 'Mostrar menos' : 'Mostrar todo'}
          </button>
          {s.cortado && abierto && <span>Es largo: lo que sigue, en la PC.</span>}
        </div>
      )}
    </div>
  )
}

function MaquetaCitada({
  nombre,
  archivo,
  imagen,
  hayPc,
  alVer,
  alAbrir,
  alFallar,
}: {
  nombre: string
  archivo: string
  imagen: ImagenMaqueta
  hayPc: boolean
  alVer: (archivo: string) => void
  alAbrir: (archivo: string) => void
  alFallar?: () => void
}) {
  // Su miniatura se pide al abrir la pregunta y, si la PC no estaba, cuando vuelve.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se pide por archivo, no con cada vuelta.
  useEffect(() => {
    if (hayPc) alVer(archivo)
  }, [archivo, hayPc])
  return (
    <button type="button" className="maq" onClick={() => alAbrir(archivo)}>
      <Mini alta={false} imagen={imagen} alFallar={alFallar} />
      <span className="cuerpo-m">{nombre}</span>
      <Icono nombre="chev" />
    </button>
  )
}

function LoCitado({
  c,
  imagenes,
  hayPc,
  alVer,
  alAbrir,
  alFallar,
}: {
  c: CitadoCelular
  imagenes: (archivo: string) => ImagenMaqueta
  hayPc: boolean
  alVer: (archivo: string) => void
  alAbrir: (archivo: string) => void
  alFallar: (archivo: string) => void
}) {
  // La que la PC no pudo mandar o está dañada no deja un cuadro roto, como en el chat (T-322).
  const capturas = (c.capturas ?? []).filter((ruta) => imagenes(ruta) !== null)
  return (
    <div className="citado-q citado-cel">
      {c.maquetas.length > 0 && (
        <ul className="maquetas-cel" aria-label="Maquetas citadas">
          {c.maquetas.map((m) => (
            <li key={`${m.falta}-${m.archivo ?? m.nombre}`} className={m.archivo ? 'se-abre' : undefined}>
              {m.archivo ? (
                <MaquetaCitada
                  nombre={m.nombre}
                  archivo={m.archivo}
                  imagen={imagenes(m.archivo)}
                  hayPc={hayPc}
                  alVer={alVer}
                  alAbrir={alAbrir}
                />
              ) : (
                <>
                  <span className="maqueta-cel" aria-hidden="true">
                    <Icono nombre="diseno" />
                  </span>
                  {m.falta ? (
                    <span className="nombre-maqueta-cel falta">
                      No se encontró la maqueta: puede que haya cambiado de nombre
                    </span>
                  ) : (
                    <span className="nombre-maqueta-cel">
                      <strong>{m.nombre}</strong>
                      <span className="donde">Para verla aquí, actualiza Iridium en la PC</span>
                    </span>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {capturas.length > 0 && (
        <ul className="maquetas-cel" aria-label="Imágenes citadas">
          {capturas.map((ruta) => (
            <li key={ruta} className="se-abre">
              <MaquetaCitada
                nombre={ruta.split('/').pop() ?? ruta}
                archivo={ruta}
                imagen={imagenes(ruta)}
                hayPc={hayPc}
                alVer={alVer}
                alAbrir={alAbrir}
                alFallar={() => alFallar(ruta)}
              />
            </li>
          ))}
        </ul>
      )}
      {c.sitios.map((s) => (
        <a
          key={s.url}
          className={s.titulo ? 'nota-vista sitio-citado' : 'nota-vista sitio-citado sin-vista'}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.imagen ? (
            <img src={s.imagen} alt="" />
          ) : (
            <span className="sin-imagen" aria-hidden="true">
              {s.titulo ? (s.sitio[0] ?? '?').toUpperCase() : <Icono nombre="abrir" />}
            </span>
          )}
          <div className="vista-texto">
            <span className="vista-titulo">{s.titulo ?? s.url}</span>
            {s.descripcion && <span className="vista-descripcion">{s.descripcion}</span>}
            <span className="vista-sitio">{s.sitio}</span>
          </div>
        </a>
      ))}
    </div>
  )
}

export function Pregunta({
  q,
  enEspera,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alEnviar,
  imagenes,
  alVerMaqueta,
  alAbrirMaqueta,
  alFallarImagen,
}: {
  q: PreguntaEntera
  /** Ya va una respuesta suya en la cola. */
  enEspera: boolean
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  /** `sinLasDeAntes`: se quitaron las imágenes que ya tenía la respuesta. */
  alEnviar: (b: BorradorCelular, provisional: boolean, fotos: FotoLista[], sinLasDeAntes: boolean) => void
  /** La miniatura de una maqueta citada, si ya llegó. */
  imagenes: (archivo: string) => ImagenMaqueta
  alVerMaqueta: (archivo: string) => void
  alAbrirMaqueta: (archivo: string) => void
  /** Una imagen citada llegó dañada. */
  alFallarImagen: (archivo: string) => void
}) {
  const [b, setB] = useState<BorradorCelular | null>(null)
  const [detalles, setDetalles] = useState(false)
  const clave = `${q.proyecto.id}:${q.codigo}`
  const f = useFotos(`pregunta:${clave}`, 'respuesta')
  const [sinLasDeAntes, setSinLasDeAntes] = useState(false)
  const deAntes = sinLasDeAntes ? 0 : (q.imagenes ?? 0)
  const ultimo = useRef<BorradorCelular | null>(null)
  ultimo.current = b

  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al abrir otra pregunta (su clave), no al llegar datos nuevos.
  useEffect(() => {
    let vivo = true
    void leerBorrador(clave).then((local) => {
      if (vivo) setB(inicial(q, local))
    })
    return () => {
      vivo = false
      // Al volver sin mandar, lo escrito queda en el celular.
      if (ultimo.current) void guardarBorrador(clave, ultimo.current)
    }
  }, [clave])

  const cambiar = (c: Partial<BorradorCelular>) => setB((x) => (x ? { ...x, ...c } : x))
  const esPrueba = q.puntos.length > 0
  // Como en la PC: donde alcanza con escribir algo, alcanza con una imagen.
  const conFotos = Array.from({ length: f.fotos.length + deAntes }, () => '')
  const listo = b !== null && !f.achicando && puedeEnviar({ ...b, imagenes: conFotos }, q)
  const enviar = (provisional: boolean) => {
    if (!b) return
    ultimo.current = null
    const { fotos } = f
    f.vaciar()
    alEnviar(b, provisional, fotos, sinLasDeAntes)
  }

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{q.proyecto.nombre}</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        <div className="cab-preg">
          <span className="linea">
            <span className="cuenta">{q.codigo}</span>
            <span>{q.tipo}</span>
            {q.frena && <span className="senal ambar">Frena</span>}
            {q.frente && <span>{q.frente}</span>}
          </span>
          <h2>{q.pregunta}</h2>
          {q.decide && (
            <div className="decide">
              <span className="rotulo">Qué se decide</span>
              <p>{q.decide}</p>
            </div>
          )}
          {q.seDecide && <LoQueSeDecide s={q.seDecide} />}
          {q.contexto && (
            <button
              type="button"
              className="boton sin-fondo chico detalles"
              aria-expanded={detalles}
              onClick={() => setDetalles((d) => !d)}
            >
              <Icono nombre="chev" style={detalles ? { transform: 'rotate(90deg)' } : undefined} />
              {detalles ? 'Ocultar detalles' : 'Mostrar detalles'}
            </button>
          )}
          {detalles && <p className="contexto">{q.contexto}</p>}
        </div>
        {q.citado && (
          <LoCitado
            c={q.citado}
            imagenes={imagenes}
            hayPc={sinPc === null}
            alVer={alVerMaqueta}
            alAbrir={alAbrirMaqueta}
            alFallar={alFallarImagen}
          />
        )}
        {(enEspera || q.estado === 'respondida') && (
          <div className="recuadro" role="status">
            <Icono nombre={enEspera ? 'reloj' : 'info'} />
            <div className="cuerpo-recuadro">
              <strong>{enEspera ? 'Tu respuesta está en espera' : 'Ya la respondiste'}</strong>
              <span>
                {enEspera
                  ? 'Se manda sola cuando la PC responda. Si la cambias, va la nueva.'
                  : 'La IA todavía no la procesó: si la cambias, reemplaza la anterior.'}
              </span>
            </div>
          </div>
        )}
        {b && q.opciones.length > 0 && (
          <div className="opciones opciones-cel" role="radiogroup" aria-label="Opciones">
            {q.opciones.map((o) => (
              <label key={o.letra} className="opcion">
                <input
                  type="radio"
                  name={`op-${q.codigo}`}
                  checked={b.opcion === o.letra}
                  onChange={() => cambiar({ opcion: o.letra })}
                />
                <span>
                  {o.letra}) {o.texto}
                  {o.recomendada && (
                    <>
                      {' '}
                      <span className="estrella" title="Recomendada">
                        ★
                      </span>
                    </>
                  )}
                  {o.cambia && <span className="cambia">{o.cambia}</span>}
                </span>
              </label>
            ))}
            <label className="opcion">
              <input
                type="radio"
                name={`op-${q.codigo}`}
                checked={b.opcion === OTRO}
                onChange={() => cambiar({ opcion: OTRO })}
              />
              <span>Otro</span>
            </label>
            {b.opcion === OTRO && (
              <textarea
                className="area"
                aria-label="Otro"
                placeholder="Lo que prefieres, con tus palabras"
                value={b.otro}
                onChange={(e) => cambiar({ otro: e.target.value })}
              />
            )}
          </div>
        )}
        {b && esPrueba && (
          <div className="casillas-cel">
            {q.puntos.map((p, i) => (
              <div key={p} className="item-prueba">
                <label className="casilla">
                  <input
                    type="checkbox"
                    checked={b.marcas[i] ?? false}
                    onChange={(e) =>
                      cambiar({ marcas: b.marcas.map((m, j) => (j === i ? e.target.checked : m)) })
                    }
                  />
                  <span>{p}</span>
                </label>
                <input
                  className="campo chico"
                  aria-label={`Nota de «${p}»`}
                  placeholder="Nota, si falló"
                  value={b.notas[i] ?? ''}
                  onChange={(e) => cambiar({ notas: b.notas.map((n, j) => (j === i ? e.target.value : n)) })}
                />
              </div>
            ))}
          </div>
        )}
        {b && (
          <label className="etiqueta-campo">
            {q.opciones.length === 0 && !esPrueba ? 'Tu respuesta' : 'Nota'}
            <textarea
              className="area"
              placeholder={q.opciones.length === 0 && !esPrueba ? '' : 'Opcional'}
              value={b.nota}
              onChange={(e) => cambiar({ nota: e.target.value })}
            />
          </label>
        )}
        {b && (q.puedeFotos || deAntes > 0) && (
          <div className="fotos-resp">
            {deAntes > 0 && (
              <div className="ya-estan">
                <Icono nombre="imagen" />
                <span>
                  {deAntes === 1 ? 'Ya tiene 1 imagen de antes' : `Ya tiene ${deAntes} imágenes de antes`}
                </span>
                {q.puedeFotos && (
                  <button
                    type="button"
                    className="boton sin-fondo chico"
                    onClick={() => setSinLasDeAntes(true)}
                  >
                    {deAntes === 1 ? 'Quitarla' : 'Quitarlas'}
                  </button>
                )}
              </div>
            )}
            {q.puedeFotos && (
              <>
                <Miniaturas f={f} sacar="Quitar la foto" />
                <AgregarFotos f={f} />
              </>
            )}
          </div>
        )}
      </div>
      <div className="pie-cel">
        {esPrueba && (
          <button
            type="button"
            className="boton secundario"
            disabled={!b || f.achicando}
            onClick={() => enviar(true)}
          >
            Aprobar provisionalmente
          </button>
        )}
        <button type="button" className="boton principal" disabled={!listo} onClick={() => enviar(false)}>
          {f.achicando ? 'Preparando las fotos…' : 'Enviar'}
        </button>
      </div>
    </div>
  )
}
