// Un pendiente de W-5 con las piezas (DI-I3, tanda 6; `docs/diseno/pantallas/bandeja.html`): código, tipo y si frena
// como Señales; la pregunta, que se pliega desde su título (R-39; abierta salvo que el usuario la haya plegado, R-104); y el formulario para responder (H-10: opciones, Otro
// y nota; H-11 y W-6: una fila por casilla con su nota). Arriba, «Qué se decide» (D-325), y cada opción con lo que cambia;
// las instrucciones de una prueba van a la vista y, en una decisión, el contexto corto; el largo y lo que cita, plegados en
// «Mostrar detalles» (Q-62, `Contexto.tsx`); lo que se mira (maquetas, diagramas y sitios), a la vista debajo (T-222,
// `Citado.tsx`) o junto a la casilla o la opción que lo nombra (T-401, `Junto.tsx`). Lo escrito se guarda solo (R-3), sin «Guardar a medias» (T-58). Las respondidas sin procesar muestran lo
// elegido y se pueden corregir hasta que la IA las procesa.
import { type ClipboardEvent, type MouseEvent, memo, useId, useRef, useState } from 'react'
import { citaPregunta } from '../../../compartido/citas'
import {
  type CitaVista,
  type Destino,
  type PendienteVista,
  PLEGADAS_POR_PROYECTO,
  PROYECTOS_CON_FILTRO,
} from '../../../compartido/puente'
import { type Borrador, borradorVacio, OTRO, puedeEnviar } from '../../../compartido/respuestas'
import { usarEstado } from '../../estado'
import { useAltoDelTexto } from '../../ui/altoDelTexto'
import { guardarLuego, noGuardar } from '../../ui/guardarLuego'
import { imagenesDelPegado } from '../../ui/hoja'
import { Icono } from '../../ui/Icono'
import { RENGLONES_DECISION } from '../../ui/renglones'
import { SE_AGRANDA } from '../../ui/seAgranda'
import { tocarPlugin } from '../proyecto/plugins'
import { LoCitado } from './Citado'
import { Instrucciones, TextoContexto } from './Contexto'
import {
  avisoDelArchivo,
  claveBorrador,
  comoEsta,
  cuenta,
  decididas,
  enviando,
  huellaConAviso,
  porQueNoCuenta,
} from './cambioAfuera'
import { claseDelTipo } from './filtros'
import { Junto, ScriptsCitados } from './Junto'
import { LoQueSeDecide } from './SeDecide'

/** Un Campo (PZ-5) de una línea que crece hacia abajo con lo que se escribe, para leerlo entero. */
function CampoCrece({
  valor,
  alCambiar,
  clase,
  ...resto
}: {
  valor: string
  alCambiar: (v: string) => void
  clase: string
  id?: string
  placeholder?: string
  'aria-label'?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useAltoDelTexto(ref, valor)
  return (
    <textarea
      ref={ref}
      rows={1}
      className={`campo chico crece ${clase}`}
      value={valor}
      onChange={(e) => alCambiar(e.target.value)}
      {...resto}
    />
  )
}

/** Un enlace del HTML de los documentos: a otro documento abre el panel; a internet, el navegador. */
export function alTocarEnlace(
  e: MouseEvent,
  abrirDoc: (d: Destino) => void,
  abrirArchivo?: (archivo: string) => void,
): void {
  const a = (e.target as HTMLElement).closest('a')
  if (!a) return
  e.preventDefault()
  const doc = a.getAttribute('data-doc')
  const externo = a.getAttribute('data-externo')
  if (doc) abrirDoc({ documento: doc, ancla: a.getAttribute('data-ancla') ?? '' })
  else if (externo) window.open(externo)
  else if (a.hasAttribute('data-archivo')) abrirArchivo?.(a.getAttribute('data-archivo') ?? '')
}

/** El texto de una opción, con lo que nombra como enlaces si la pregunta dice qué muestra (D-491). */
function TextoDeOpcion({ html, texto, clase }: { html: string | undefined; texto: string; clase?: string }) {
  if (html === undefined) return <span className={clase}>{texto}</span>
  // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
  return <span className={clase} dangerouslySetInnerHTML={{ __html: html }} />
}

/**
 * Lo citado, en una línea por cita (D-325): su código o su documento, el nombre de la sección y **Ver**, que la abre en
 * el panel. Nada se despliega ahí: la `D-n` con todos sus campos tapaba la pregunta (R-188).
 */
function Cita({ c, abrirDoc }: { c: CitaVista; abrirDoc: (d: Destino) => void }) {
  if (c.tipo === 'falta')
    return (
      <div className="cab-cita falta">
        <span className="ref">{c.etiqueta}</span>
        <span className="senal">
          <Icono nombre="busca" />
          No se encontró la sección: puede que haya cambiado de nombre.
        </span>
      </div>
    )
  // El nombre de la sección, sin el código que ya dice la etiqueta.
  const nombre =
    c.tipo === 'seccion' && !c.etiqueta.endsWith(c.titulo)
      ? c.titulo.replace(/^[A-Z]{1,4}-?\d{1,4}\s*[—–:-]\s*/, '')
      : ''
  return (
    <div className="cab-cita">
      <span className="ref" data-copiar={c.ruta}>
        {c.etiqueta}
      </span>
      {nombre !== '' && (
        <span className="nombre" title={nombre}>
          {nombre}
        </span>
      )}
      <button
        type="button"
        className="boton sin-fondo chico ver-cita"
        onClick={() => abrirDoc({ documento: c.ruta, ancla: c.tipo === 'seccion' ? c.ancla : '' })}
      >
        Ver
      </button>
    </div>
  )
}

/** Las casillas y las opciones (Campo, PZ-5, en Filas, PZ-2), o el área de texto libre. La nota general va al pie. */
function Formulario({
  ruta,
  p,
  b,
  abrirDoc,
  cambiar,
}: {
  ruta: string
  p: PendienteVista
  b: Borrador
  abrirDoc: (d: Destino) => void
  cambiar: (cambio: Partial<Borrador>) => void
}) {
  // La misma pregunta puede estar a la vez en la Bandeja y en Frentes, y otro proyecto abierto puede tener su Q del
  // mismo número: con el código como nombre, sus opciones eran un solo grupo y marcar una desmarcaba la de la otra
  // copia, la que se ve (R-118, R-120). Cada formulario tiene el suyo.
  const id = `${p.codigo.toLowerCase()}${useId().replace(/:/g, '')}`
  if (p.puntos.length > 0)
    return (
      <div className="filas con-lineas puntos-q">
        {p.puntos.map((punto, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: las casillas no cambian de lugar y dos pueden decir lo mismo.
          <div key={i} className="con-suyo">
            <div className="fila punto-q">
              {/* La casilla marca; el texto no (puede tener enlaces): por eso no es un label. */}
              <span className="casilla por-hacer texto-punto">
                <input
                  type="checkbox"
                  aria-labelledby={`${id}-p${i}`}
                  checked={b.marcas[i] ?? false}
                  onChange={(e) =>
                    cambiar({ marcas: b.marcas.map((m, j) => (j === i ? e.target.checked : m)) })
                  }
                />
                <span
                  id={`${id}-p${i}`}
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
                  dangerouslySetInnerHTML={{ __html: p.puntosHtml[i] ?? '' }}
                />
              </span>
              <CampoCrece
                clase="nota-punto"
                valor={b.notas[i] ?? ''}
                placeholder="Nota, si falló"
                aria-label={`Nota de: ${punto}`}
                alCambiar={(v) => cambiar({ notas: b.notas.map((n, j) => (j === i ? v : n)) })}
              />
            </div>
            <Junto ruta={ruta} j={p.junto.puntos[i]} abrirDoc={abrirDoc} />
          </div>
        ))}
      </div>
    )
  if (p.opciones.length > 0)
    return (
      <div className="filas con-lineas opciones-q" role="radiogroup" aria-label={`Opciones de ${p.codigo}`}>
        {p.opciones.map((o, i) => (
          <div key={o.letra} className="con-suyo">
            <label className="fila opcion-q">
              <span className="opcion">
                <input
                  type="radio"
                  name={id}
                  value={o.letra}
                  checked={b.opcion === o.letra}
                  onChange={() => cambiar({ opcion: o.letra })}
                />
              </span>
              <span className="letra-q">{o.letra})</span>
              {/* Lo que cambia va debajo del texto, en gris (D-325); la recomendada, al lado, como siempre. */}
              <span className="texto-opcion">
                <TextoDeOpcion html={p.opcionesHtml?.[i]?.texto} texto={o.texto} />
                {o.cambia && (
                  <TextoDeOpcion html={p.opcionesHtml?.[i]?.cambia} texto={o.cambia} clase="cambia" />
                )}
              </span>
              {o.recomendada && (
                <span className="senal recomendada">
                  <Icono nombre="estrella" />
                  recomendada
                </span>
              )}
            </label>
            {/* Fuera de lo que se marca: mirar una no la elige (T-401). */}
            <Junto ruta={ruta} j={p.junto.opciones[i]} abrirDoc={abrirDoc} />
          </div>
        ))}
        <label className="fila opcion-q otro">
          <span className="opcion">
            <input
              type="radio"
              name={id}
              value={OTRO}
              checked={b.opcion === OTRO}
              onChange={() => cambiar({ opcion: OTRO })}
            />
          </span>
          <span className="letra-q">Otro</span>
          <CampoCrece
            clase="campo-otro"
            valor={b.otro}
            placeholder="Cuéntalo con tus palabras"
            aria-label="Otra respuesta"
            alCambiar={(v) => cambiar({ otro: v, opcion: OTRO })}
          />
        </label>
      </div>
    )
  return (
    <textarea
      className="area"
      value={b.nota}
      aria-label={`Tu respuesta a ${p.codigo}`}
      placeholder="Tu respuesta"
      onChange={(e) => cambiar({ nota: e.target.value })}
    />
  )
}

/**
 * Las imágenes pegadas en la respuesta (R-158), en una fila de miniaturas. Con `quitar`, cada una tiene su ✕ (solo la
 * saca de la respuesta: el archivo queda en `respuestas/Q-n/`).
 */
function ImagenesQ({
  rutas,
  urls,
  quitar,
}: {
  rutas: readonly string[]
  urls: Record<string, string>
  quitar?: (ruta: string) => void
}) {
  if (rutas.length === 0) return null
  return (
    <ul className="imagenes-q" aria-label="Imágenes de la respuesta">
      {rutas.map((r, i) => (
        <li key={r} className="imagen-q">
          {urls[r] ? (
            <img src={urls[r]} alt={`Imagen ${i + 1}`} {...SE_AGRANDA} />
          ) : (
            <span className="falta-imagen">Imagen {i + 1} (no se encuentra)</span>
          )}
          {quitar && (
            <button
              type="button"
              className="boton sin-fondo chico solo-icono quitar-imagen"
              aria-label={`Quitar la imagen ${i + 1}`}
              title="Quitar de la respuesta"
              onClick={() => quitar(r)}
            >
              <Icono nombre="x" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Lo que quedó respondido, para leerlo de un vistazo. */
function Resumen({ ruta, p, abrirDoc }: { ruta: string; p: PendienteVista; abrirDoc: (d: Destino) => void }) {
  const b = p.borrador
  const cual = p.opciones.findIndex((o) => o.letra === b.opcion)
  const elegida = p.opciones[cual]
  const suya = p.junto.opciones[cual]
  return (
    <div className="resumen-q">
      {p.provisional && (
        <span className="r">
          <b>Aprobada provisionalmente:</b>
          la IA sigue como si anduviera; la prueba queda para probar con el uso.
        </span>
      )}
      {elegida && (
        <span className="r">
          <b>{elegida.letra})</b>
          <span>
            {elegida.texto}
            {elegida.cambia && <span className="cambia">{elegida.cambia}</span>}
          </span>
        </span>
      )}
      {p.puntos.length === 0 && <Junto ruta={ruta} j={suya} abrirDoc={abrirDoc} />}
      {b.opcion === OTRO && (
        <span className="r">
          <b>Otro:</b>
          {b.otro}
        </span>
      )}
      {p.puntos.length > 0 && (
        <ul className="r-puntos">
          {p.puntos.map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: las casillas no cambian de lugar y dos pueden decir lo mismo.
            <li key={i} className={b.marcas[i] ? 'r-punto si' : 'r-punto no'}>
              <Icono nombre={b.marcas[i] ? 'check' : 'error'} etiqueta={b.marcas[i] ? 'Funciona' : 'No'} />
              <span>
                {/* biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027). */}
                <span dangerouslySetInnerHTML={{ __html: p.puntosHtml[i] ?? '' }} />
                {b.notas[i] ? <span className="nota"> — {b.notas[i]}</span> : null}
                <Junto ruta={ruta} j={p.junto.puntos[i]} abrirDoc={abrirDoc} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {b.nota !== '' && (
        <span className="nota">{elegida || p.puntos.length > 0 ? `Nota: ${b.nota}` : b.nota}</span>
      )}
      <ImagenesQ rutas={b.imagenes ?? []} urls={p.imagenes} />
    </div>
  )
}

/** Lo que hay detrás de «Mostrar detalles», para saber si vale la pena abrirlo. */
function queHay(p: PendienteVista): string {
  const partes: string[] = []
  if (p.contextoHtml !== '') partes.push('contexto')
  if (p.citas.length > 0) partes.push(p.citas.length === 1 ? '1 cita' : `${p.citas.length} citas`)
  return partes.join(' y ')
}

const motivoDe = (e: unknown) => (e instanceof Error ? e.message : String(e))

type Envio =
  | { tipo: 'quieto' }
  | { tipo: 'guardando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'aviso'; mensaje: string }

/**
 * Si el usuario plegó esta pregunta (R-104): van abiertas salvo las que plegó, y eso se recuerda entre una vez y otra.
 * Al cambiarla se olvidan las que ya no están en la Bandeja.
 */
function usePlegada(ruta: string, codigo: string): [boolean, (plegar: boolean) => void] {
  const plegadas = usarEstado((s) => s.preferencias.qPlegadas[ruta])
  const guardarPreferencias = usarEstado((s) => s.guardarPreferencias)
  const plegada = plegadas?.includes(codigo) ?? false
  const cambiar = (plegar: boolean) => {
    const s = usarEstado.getState()
    const datos = s.pendientes[ruta]
    const vigentes = datos?.tipo === 'ok' ? datos.pendientes.map((x) => x.codigo) : null
    const antes = (s.preferencias.qPlegadas[ruta] ?? []).filter(
      (c) => c !== codigo && (!vigentes || vigentes.includes(c)),
    )
    const ahora = plegar ? [...antes, codigo].slice(-PLEGADAS_POR_PROYECTO) : antes
    const { [ruta]: _, ...otros } = s.preferencias.qPlegadas
    const filas = Object.entries(ahora.length > 0 ? { ...otros, [ruta]: ahora } : otros)
    guardarPreferencias({ qPlegadas: Object.fromEntries(filas.slice(-PROYECTOS_CON_FILTRO)) })
  }
  return [plegada, cambiar]
}

/** Memorizada (T-420): se vuelve a dibujar solo si cambió su pregunta, no con cada lectura de la Bandeja. */
export const Pendiente = memo(function Pendiente({
  ruta,
  p,
  abrirDoc,
  enFrente = null,
}: {
  ruta: string
  p: PendienteVista
  abrirDoc: (d: Destino) => void
  /** Dentro de un frente, en Frentes (R-105), su clave: no repite de qué frente es. */
  enFrente?: string | null
}) {
  const enMemoria = usarEstado((s) => s.borradores[claveBorrador(ruta, p.codigo)])
  const escribirBorrador = usarEstado((s) => s.escribirBorrador)
  const soltarBorrador = usarEstado((s) => s.soltarBorrador)
  const ponerPendiente = usarEstado((s) => s.ponerPendiente)
  const cambio = usarEstado((s) => s.cambiosAfuera[claveBorrador(ruta, p.codigo)])
  const ponerCambioAfuera = usarEstado((s) => s.ponerCambioAfuera)
  const citar = usarEstado((s) => s.citar)
  const [envio, setEnvio] = useState<Envio>({ tipo: 'quieto' })
  const [plegada, plegar] = usePlegada(ruta, p.codigo)
  const abierta = !plegada
  const [detalles, setDetalles] = useState(false)
  const cuerpo = useId()
  // Una decisión: sus opciones primero. Lo demás (una prueba, una tarea, un formulario) empieza por cómo se hace (T-401).
  // Una de antes, sin `Muestra:`, sigue con todo su contexto plegado (D-491).
  const decision = p.opciones.length > 0 && p.puntos.length === 0
  const conContexto = p.contextoHtml !== ''
  const [renglones, setRenglones] = useState<number | null>(null)
  const plegable = conContexto && (decision || !p.aProposito)
  const contextoCorto = plegable && p.aProposito && renglones !== null && renglones <= RENGLONES_DECISION
  const hayDetalles = conContexto
    ? plegable && !contextoCorto && (!p.aProposito || renglones !== null)
    : p.citas.length > 0

  // Una respondida se corrige cuando tiene algo escrito en memoria.
  const corrigiendo = p.estado === 'respondida' && enMemoria !== undefined
  const b = enMemoria ?? p.borrador
  const clave = `borrador|${claveBorrador(ruta, p.codigo)}`
  // Sobre qué archivo se escribe, para saber al reabrir si es el mismo (T-335, T-337).
  const huellaVista = cambio?.soloArchivo ? huellaConAviso(cambio.afuera.huella) : p.huella
  const cambiar = (cambio: Partial<Borrador>) => guardar({ ...b, ...cambio })
  const guardar = (nuevo: Borrador) => {
    escribirBorrador(ruta, p.codigo, nuevo, enFrente)
    // Lo que se escribe después de «Aprobar provisionalmente» es la respuesta: reemplazar guarda eso (T-337).
    if (cambio?.comoProvisional) ponerCambioAfuera(ruta, p.codigo, { ...cambio, comoProvisional: false })
    // Lo que se escribe queda guardado a medias solo (R-3): no se pierde al cerrar Iridium. También la
    // corrección de una respondida (T-336).
    guardarLuego(clave, () => aMedias(nuevo, huellaVista, p.estado === 'respondida'))
  }
  const aMedias = (lo: Borrador, huella: string, corrige = false) =>
    void window.iridium.aMedias(ruta, p.codigo, lo, huella, corrige).catch(() => {})
  /** Cancelar la corrección: vuelve a verse la respuesta del archivo, y lo guardado a medias se borra (T-336). */
  const cancelar = async () => {
    const huella = cambio?.afuera.huella ?? p.huella
    noGuardar(clave)
    decididas.set(claveBorrador(ruta, p.codigo), huella)
    // Se suelta con la pregunta ya sin lo guardado: si no, lo cancelado seguiría a la vista como «A medias».
    const v = await window.iridium
      .aMedias(ruta, p.codigo, borradorVacio(p.puntos.length), huella, false)
      .catch(() => null)
    if (v) ponerPendiente(ruta, v)
    soltarBorrador(ruta, p.codigo)
    // La enviada ya no está y el archivo que quedó no cuenta: sigue avisando, sin nada escrito (T-337).
    if (v?.sinContar && !v.paraProbar) ponerCambioAfuera(ruta, p.codigo, avisoDelArchivo(v))
  }

  // Las imágenes pegadas (R-158): se guardan en `respuestas/Q-n/` al pegarlas y la respuesta las cita. Sus `data:`
  // quedan acá hasta que el proceso principal las trae con la pregunta.
  const [urls, setUrls] = useState<Record<string, string>>({})
  const alPegar = (e: ClipboardEvent<HTMLDivElement>) => {
    if (!mostrarFormulario) return
    const archivos = imagenesDelPegado(e.clipboardData)
    if (archivos.length === 0) return
    e.preventDefault()
    void (async () => {
      const nuevas: string[] = []
      for (const a of archivos) {
        const base64 = await a.arrayBuffer().then((buf) => {
          let bin = ''
          const bytes = new Uint8Array(buf)
          for (let i = 0; i < bytes.length; i += 0x8000)
            bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
          return btoa(bin)
        })
        const r = await window.iridium
          .pegarImagenRespuesta(ruta, p.codigo, a.type, base64)
          .catch((err: unknown) => ({ tipo: 'error' as const, mensaje: motivoDe(err) }))
        if (r.tipo === 'error') {
          setEnvio({ tipo: 'aviso', mensaje: `No se pegó la imagen: ${r.mensaje}.` })
          continue
        }
        nuevas.push(r.ruta)
        setUrls((u) => ({ ...u, [r.ruta]: r.url }))
      }
      if (nuevas.length === 0) return
      // Lo último que hay escrito, no lo de cuando se pegó: mientras se guardaba se pudo seguir escribiendo.
      const actual = usarEstado.getState().borradores[claveBorrador(ruta, p.codigo)] ?? p.borrador
      guardar({ ...actual, imagenes: [...(actual.imagenes ?? []), ...nuevas] })
    })()
  }
  const quitarImagen = (r: string) => cambiar({ imagenes: (b.imagenes ?? []).filter((x) => x !== r) })

  const enviar = async (forzar = false, provisional = false) => {
    noGuardar(clave)
    setEnvio({ tipo: 'guardando' })
    enviando.add(claveBorrador(ruta, p.codigo))
    const r = await window.iridium
      .responder(ruta, { codigo: p.codigo, borrador: b, huella: p.huella, forzar, provisional })
      .catch((e: unknown) => ({ tipo: 'error' as const, mensaje: motivoDe(e) }))
    enviando.delete(claveBorrador(ruta, p.codigo))
    switch (r.tipo) {
      case 'guardado':
        decididas.set(claveBorrador(ruta, p.codigo), r.pendiente.huella)
        soltarBorrador(ruta, p.codigo)
        ponerPendiente(ruta, r.pendiente)
        setEnvio({ tipo: 'quieto' })
        return
      case 'cambio':
        // Lo escrito queda en memoria aunque viniera de «A medias»: al leer la de afuera, la pregunta trae la suya.
        escribirBorrador(ruta, p.codigo, b, enFrente)
        // Y en el disco, por si cierra Iridium sin elegir (T-335): lo último pudo no haberse guardado todavía.
        aMedias(b, huellaVista, p.estado === 'respondida')
        ponerCambioAfuera(ruta, p.codigo, {
          afuera: r.pendiente,
          antes: comoEsta(p),
          comoProvisional: provisional,
          leida: false,
          // Enviar con el aviso del archivo a la vista no lo cambia por el otro, que habla de antes de escribir (T-337).
          ...(cambio?.soloArchivo && !cuenta(r.pendiente) ? { leida: true, soloArchivo: true } : {}),
        })
        setEnvio({ tipo: 'quieto' })
        return
      case 'procesada':
        soltarBorrador(ruta, p.codigo)
        setEnvio({ tipo: 'aviso', mensaje: 'La IA ya procesó esta respuesta: no se cambió.' })
        return
      case 'no-esta':
        setEnvio({ tipo: 'aviso', mensaje: 'Esta pregunta ya no está en el estado del proyecto.' })
        return
      case 'error':
        setEnvio({ tipo: 'error', mensaje: r.mensaje })
        return
    }
  }

  const usarLaDeAfuera = (afuera: PendienteVista) => {
    noGuardar(clave)
    decididas.set(claveBorrador(ruta, p.codigo), afuera.huella)
    soltarBorrador(ruta, p.codigo)
    ponerPendiente(ruta, afuera)
    // La de afuera no responde la pregunta: lo escrito sigue en el formulario, y a medias en el disco (T-334), ya sobre
    // el archivo que eligió dejar. Si la responde, lo que estaba a medias se borra: al reabrir no se vuelve a preguntar.
    if (cuenta(afuera)) aMedias(borradorVacio(p.puntos.length), afuera.huella)
    else {
      escribirBorrador(ruta, p.codigo, b, enFrente)
      aMedias(b, afuera.huella)
    }
    setEnvio({ tipo: 'quieto' })
  }

  const guardando = envio.tipo === 'guardando'
  const mostrarFormulario = p.estado !== 'respondida' || corrigiendo
  const frena = p.frena && p.estado !== 'respondida' && !p.enPausa && !p.paraProbar
  const conNota = p.opciones.length > 0 || p.puntos.length > 0

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: solo delega los clics de los enlaces de adentro, que ya son enfocables.
    <article
      className={`pregunta${frena ? ' frena' : ''}`}
      data-q={p.codigo}
      data-carpeta={ruta}
      // Las marcas de la demo (pasos 5 y 7): la pregunta o la prueba sin contestar a la que apunta el globo.
      data-demo={p.estado === 'respondida' ? undefined : /^prueba/i.test(p.tipo) ? 'prueba' : 'pregunta'}
      aria-label={`${p.codigo}: ${p.pregunta}`}
      onClick={(e) => {
        if (!tocarPlugin(e, ruta))
          alTocarEnlace(e, abrirDoc, (archivo) => usarEstado.getState().abrirArchivo(ruta, archivo))
      }}
    >
      <div className="cab-q">
        <span className="cuenta">{p.codigo}</span>
        <span className={`senal ${claseDelTipo(p.tipo)}`}>{p.tipo}</span>
        {frena && (
          <span className="senal ambar">
            <Icono nombre="espera" />
            Frena
          </span>
        )}
        {/* R-109: mientras se corrige, la respuesta de antes no cuenta; vuelve a decir «sin procesar» al Enviar o Cancelar. */}
        {corrigiendo && <span className="senal">Corrigiendo, sin enviar</span>}
        {p.estado === 'respondida' && !corrigiendo && (
          <span className="senal verde">
            <Icono nombre="check" />
            {p.provisional ? 'Aprobada provisionalmente, sin procesar' : 'Respondida, sin procesar'}
          </span>
        )}
        {p.estado === 'a-medias' && <span className="senal">A medias</span>}
        {p.paraProbar && p.estado !== 'respondida' && (
          <span className="senal">Aprobada provisionalmente</span>
        )}
        {/* Plegada, el aviso de abajo no se ve: lo dice acá (T-337). */}
        {cambio && !abierta && (
          <span className="senal ambar">
            <Icono nombre="espera" />
            {cambio.soloArchivo
              ? 'Su archivo no cuenta como respuesta'
              : 'La respuesta cambió fuera de Iridium'}
          </span>
        )}
        {p.frente && enFrente === null && (
          <span className="senal frente-pregunta" title={`Es del frente ${p.frente}`}>
            {p.frente}
          </span>
        )}
        {/* T-296 (R-216): queda citada en la conversación del proyecto, sin enviar (D-196), para hablarla antes. */}
        <button
          type="button"
          className="boton sin-fondo chico citar-q"
          title="Queda citada en la conversación, sin enviar"
          aria-label={`Citar ${p.codigo} en la conversación`}
          onClick={() =>
            citar(
              ruta,
              citaPregunta({ codigo: p.codigo, pregunta: p.pregunta, respondida: p.estado === 'respondida' }),
            )
          }
        >
          <Icono nombre="comentar" />
          Citar
        </button>
      </div>
      <h3>
        <button
          type="button"
          className="titulo-q"
          aria-expanded={abierta}
          aria-controls={cuerpo}
          onClick={() => plegar(abierta)}
        >
          <Icono nombre="chev" />
          {p.pregunta}
        </button>
      </h3>
      {abierta && (
        // biome-ignore lint/a11y/noStaticElementInteractions: solo escucha el Enter de los campos de adentro (R-129).
        <div
          className="cuerpo-q"
          id={cuerpo}
          onPaste={alPegar}
          onKeyDown={(e) => {
            // Enter envía y Shift+Enter hace el salto de línea, como en el chat (R-129).
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            if (!(e.target instanceof HTMLTextAreaElement) || !mostrarFormulario) return
            e.preventDefault()
            // La nota de una casilla no envía: da por terminada esa nota y suelta el foco (R-138).
            if (e.target.closest('.punto-q')) {
              e.target.blur()
              return
            }
            if (!guardando && puedeEnviar(b, p)) void enviar()
          }}
        >
          {p.decideHtml !== '' && (
            <div className="decide">
              <span className="rotulo">Qué se decide</span>
              <p
                // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
                dangerouslySetInnerHTML={{ __html: p.decideHtml }}
              />
            </div>
          )}
          {p.seDecide && <LoQueSeDecide s={p.seDecide} abrirDoc={abrirDoc} />}
          {hayDetalles && (
            <button
              type="button"
              className="boton sin-fondo chico detalles-q"
              aria-expanded={detalles}
              onClick={() => setDetalles(!detalles)}
            >
              <Icono nombre="chev" />
              {detalles ? 'Ocultar detalles' : `Mostrar detalles · ${queHay(p)}`}
            </button>
          )}
          {conContexto && !plegable && <Instrucciones html={p.contextoHtml} />}
          {((plegable && p.aProposito && !contextoCorto) || (hayDetalles && detalles)) && (
            <div className={detalles ? 'detalles' : 'detalles cerrados'}>
              {conContexto && (
                <TextoContexto html={p.contextoHtml} oculto={!detalles} alMedir={setRenglones} />
              )}
              {detalles && p.citas.length > 0 && (
                <div className="citas-linea">
                  {p.citas.map((c) => (
                    <Cita key={c.etiqueta} c={c} abrirDoc={abrirDoc} />
                  ))}
                </div>
              )}
            </div>
          )}
          <LoCitado ruta={ruta} citado={p.citado} deAntes={!p.aProposito} abrirDoc={abrirDoc} />
          {p.scripts.length > 0 && <ScriptsCitados ruta={ruta} scripts={p.scripts} />}

          {mostrarFormulario ? (
            <>
              <Formulario ruta={ruta} p={p} b={b} abrirDoc={abrirDoc} cambiar={cambiar} />
              <ImagenesQ rutas={b.imagenes ?? []} urls={{ ...p.imagenes, ...urls }} quitar={quitarImagen} />
            </>
          ) : (
            <Resumen ruta={ruta} p={p} abrirDoc={abrirDoc} />
          )}
          {contextoCorto && <TextoContexto html={p.contextoHtml} alMedir={setRenglones} />}

          {envio.tipo === 'error' && (
            <div className="recuadro error" role="alert">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">
                <strong>No se guardó</strong>
                <span>{envio.mensaje} Lo que escribiste sigue aquí.</span>
                <div className="acciones-recuadro">
                  <button type="button" className="boton secundario chico" onClick={() => void enviar()}>
                    <Icono nombre="reintentar" />
                    Reintentar
                  </button>
                </div>
              </div>
            </div>
          )}
          {envio.tipo === 'aviso' && (
            <div className="recuadro" role="status">
              <span>{envio.mensaje}</span>
            </div>
          )}
          {cambio && (
            <div className="recuadro aviso" role="alert">
              <Icono nombre="espera" />
              <div className="cuerpo-recuadro">
                <span>
                  {cambio.soloArchivo ? (
                    <strong>Esta pregunta ya tiene un archivo de respuesta.</strong>
                  ) : (
                    <>
                      <strong>La respuesta cambió fuera de Iridium.</strong> Alguien la escribió después de
                      que empezaste a responder (por ejemplo, desde el Gestor).
                    </>
                  )}{' '}
                  {cuenta(cambio.afuera) ? 'Esto es lo que dice ahora:' : porQueNoCuenta(cambio.afuera)}
                </span>
                {cuenta(cambio.afuera) ? (
                  <Resumen ruta={ruta} p={cambio.afuera} abrirDoc={abrirDoc} />
                ) : (
                  cambio.afuera.sinContar?.texto.trim() && (
                    <pre className="archivo-q">{cambio.afuera.sinContar.texto.trim()}</pre>
                  )
                )}
                {cambio.soloArchivo && (
                  <span>
                    Para contestar, escribe tu respuesta y toca «Reemplazar con la mía»: Enviar no lo pisa.
                  </span>
                )}
                <div className="acciones-recuadro">
                  {/* Sin nada escrito no hay con qué seguir: dejar el archivo es no tocar nada (T-337). */}
                  {!cambio.soloArchivo && (
                    <button
                      type="button"
                      className="boton secundario chico"
                      disabled={guardando}
                      onClick={() => usarLaDeAfuera(cambio.afuera)}
                    >
                      {cuenta(cambio.afuera)
                        ? 'Dejar la de afuera'
                        : cambio.afuera.sinContar
                          ? 'Dejar el archivo y seguir con lo mío'
                          : 'Seguir con lo mío'}
                    </button>
                  )}
                  {(cuenta(cambio.afuera) || cambio.afuera.sinContar) && (
                    <button
                      type="button"
                      className="boton secundario chico"
                      // Vacía no reemplaza: dejaría el archivo sin respuesta (T-336).
                      disabled={guardando || (!cambio.comoProvisional && !puedeEnviar(b, p))}
                      onClick={() => void enviar(true, cambio.comoProvisional)}
                    >
                      Reemplazar con la mía
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="pie-q">
            {mostrarFormulario ? (
              <>
                {conNota && (
                  <CampoCrece
                    clase="nota-q"
                    valor={b.nota}
                    placeholder={p.puntos.length > 0 ? 'Nota general (opcional)' : 'Nota (opcional)'}
                    aria-label={p.puntos.length > 0 ? 'Nota general' : 'Nota'}
                    alCambiar={(v) => cambiar({ nota: v })}
                  />
                )}
                {p.tipo === 'prueba' && !p.paraProbar && (
                  <button
                    type="button"
                    className="boton sin-fondo"
                    disabled={guardando}
                    title="La IA sigue como si anduviera todo; la prueba queda al final, para probar con el uso"
                    onClick={() => void enviar(false, true)}
                  >
                    Aprobar provisionalmente
                  </button>
                )}
                {corrigiendo && (
                  <button
                    type="button"
                    className="boton secundario"
                    disabled={guardando}
                    onClick={() => void cancelar()}
                  >
                    Cancelar
                  </button>
                )}
                {/* R-73: el Enviar de cada pregunta es principal (verde): es lo que cierra esa pregunta. */}
                <button
                  type="button"
                  className="boton principal"
                  disabled={guardando || !puedeEnviar(b, p)}
                  onClick={() => void enviar()}
                >
                  {guardando ? 'Guardando…' : 'Enviar'}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="boton secundario"
                title="Se puede corregir hasta que la IA la lea, cuando retome el proyecto"
                onClick={() => escribirBorrador(ruta, p.codigo, p.borrador, enFrente)}
              >
                Corregir
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  )
})
