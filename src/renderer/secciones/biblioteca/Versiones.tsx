// Las versiones de una entrada y la nueva que espera (PL-I29, D-447; maquetas `biblioteca-versiones.html` y
// `biblioteca-version-nueva.html`): volver a cualquiera sin perder la de ahora, también de una borrada; y ante una
// publicada que cambió lo mismo que tú, en qué se distinguen y las tres salidas.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  cuandoCambio,
  fraseDeCambio,
  type ParDeVersiones,
  type VersionesDeEntrada,
  type VersionNuevaBiblioteca,
  type VersionVista,
} from '../../../compartido/biblioteca'
import { citaJuntar, claveJuntar } from '../../../compartido/citas'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import type { Acciones } from './acciones'
import { Renglon, TextoLargo } from './Cambios'
import { seguirDespuesDe, useLugar, useTanda } from './lugar'

const TANDA = 14
/** Pares que se ven de entrada. */
const PARES = 6
const mayuscula = (t: string) => (t[0]?.toUpperCase() ?? '') + t.slice(1)

/** Las versiones de una entrada; se releen con cada lectura de la carpeta. `null` sin ruta. */
export function useVersiones(ruta: string | null, lectura: number): VersionesDeEntrada | null {
  const [versiones, setVersiones] = useState<VersionesDeEntrada | null>(null)
  useEffect(() => {
    if (!ruta) return
    void lectura
    let vigente = true
    window.iridium
      .versionesBiblioteca(ruta)
      .then((v) => {
        if (vigente) setVersiones((antes) => (JSON.stringify(antes) === JSON.stringify(v) ? antes : v))
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [ruta, lectura])
  return versiones
}

function detalleDeVersion(v: VersionVista, hoy: Date): string {
  if (!v.primera || v.de !== 'publicada') return fraseDeCambio(v, hoy)
  return v.deAhora ? 'Llegó con Iridium' : 'La primera, llegó con Iridium'
}

export function Versiones({
  datos,
  ruta,
  borrada,
  titulo,
  acciones,
}: {
  datos: VersionesDeEntrada
  ruta: string
  borrada: boolean
  titulo: ReactNode
  acciones: Acciones
}) {
  const hoy = new Date()
  const cuerpo = useLugar(datos)
  const deshacer = useRef<HTMLButtonElement>(null)
  const { visibles, quedan, mas } = useTanda(datos.versiones, TANDA)
  const ultima = datos.versiones[0]
  const entrada = { ruta, titulo: datos.titulo }
  // Se acaba de borrar: el botón que se tocó ya no está.
  useEffect(() => {
    if (borrada) deshacer.current?.focus()
  }, [borrada])
  const una = datos.versiones.length === 1 && !borrada
  return (
    <div ref={cuerpo} className="bi-cuerpo bi-ancho" tabIndex={-1}>
      {titulo}
      {borrada && ultima ? (
        <div className="recuadro" role="status">
          <Icono nombre="eliminar" />
          <div className="cuerpo-recuadro">
            <strong>
              {ultima.de === 'usuario' ? 'Borraste esta entrada' : 'Esta entrada ya no está'}{' '}
              {ultima.de === 'usuario' ? '' : 'desde '}
              {cuandoCambio(ultima.fecha, hoy)}
            </strong>
            <span>Tus IA ya no la usan. Sus versiones siguen guardadas.</span>
            <div className="acciones-recuadro">
              <button
                ref={deshacer}
                type="button"
                className="boton secundario chico"
                onClick={() => void acciones.volver(entrada, ultima.id, 'antes', ultima.id)}
              >
                {ultima.de === 'usuario' ? 'Deshacer' : 'Recuperarla'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {datos.fija && (
            <p className="bi-nota">
              Esta no se puede borrar: el método de Iridium la usa. Sí se puede corregir y volver a otra
              versión.
            </p>
          )}
          {!una && !datos.fija && (
            <p className="bi-nota">Volver a una no borra las demás: la de ahora queda guardada aquí.</p>
          )}
        </>
      )}
      <div className="filas con-lineas">
        {visibles.map((v) => (
          <Renglon
            key={v.id}
            id={v.id}
            titulo={mayuscula(cuandoCambio(v.fecha, hoy))}
            detalle={detalleDeVersion(v, hoy)}
            porque={v.porque}
            // La primera no tiene con qué compararse, y una borrada no dice nada.
            verCambio={!v.primera && v.que !== 'borrada'}
            senal={
              v.deAhora ? (
                <span className="senal blanco bi-senal">La de ahora</span>
              ) : v.igual ? (
                <span className="senal bi-senal">Igual a la de ahora</span>
              ) : undefined
            }
          >
            {!v.deAhora && !v.igual && v.que !== 'borrada' && ultima && (
              <button
                type="button"
                className="boton sin-fondo chico"
                aria-label={`Volver a la versión de: ${cuandoCambio(v.fecha, hoy)}`}
                onClick={() => void acciones.volver(entrada, v.id, 'despues', ultima.id)}
              >
                Volver a esta
              </button>
            )}
          </Renglon>
        ))}
      </div>
      {una && (
        <p className="bi-nota">
          Es la única: nadie la cambió todavía. Cada cambio va a dejar aquí la versión anterior.
        </p>
      )}
      {quedan > 0 && (
        <div className="bi-mas">
          <button
            type="button"
            className="boton secundario"
            onClick={(ev) => {
              seguirDespuesDe(ev.currentTarget)
              mas(quedan)
            }}
          >
            Mostrar {quedan} más viejas
          </button>
        </div>
      )}
      <div className="bi-relleno" />
    </div>
  )
}

/** Cada par, por lo que dice: uno que cambió mientras se leía no sirve de guía. Dos iguales llevan su número. */
function conAncla(pares: readonly ParDeVersiones[]) {
  const veces = new Map<string, number>()
  return pares.map((p) => {
    const base = JSON.stringify([p.archivo, p.tuya, p.nueva])
    const n = veces.get(base) ?? 0
    veces.set(base, n + 1)
    return { p, ancla: `${n} ${base}` }
  })
}

function Par({ p, ancla }: { p: ParDeVersiones; ancla: string }) {
  const lado = (nombre: string, texto: string | null, cambio: boolean) => (
    <div className={cambio ? 'bi-lado cambio-aca' : 'bi-lado'}>
      <b>{nombre}</b>
      {texto === null ? <span className="bi-no-esta">No está</span> : <TextoLargo texto={texto} />}
    </div>
  )
  return (
    <div className="bi-par" data-ancla={ancla}>
      <h3>
        {p.titulo}
        {p.archivo && `, en su archivo ${p.archivo}`}
      </h3>
      <div className="bi-lados">
        {lado('La tuya', p.tuya, p.de !== 'nueva')}
        {lado('La nueva', p.nueva, p.de !== 'tuya')}
      </div>
    </div>
  )
}

/** Hay una versión nueva: en qué se distinguen y las tres salidas. */
export function VersionNueva({
  ruta,
  nombre,
  lectura,
  ultimo,
  titulo,
  acciones,
  chat,
}: {
  ruta: string
  nombre: string
  lectura: number
  /** El último cambio de la entrada que se ve; null si no se sabe todavía. */
  ultimo: string | null
  titulo: ReactNode
  acciones: Acciones
  /** La conversación de al lado, donde queda el pedido; null si no hay. */
  chat: string | null
}) {
  const [datos, setDatos] = useState<VersionNuevaBiblioteca | null>(null)
  const [todos, setTodos] = useState(false)
  const pedido = usarEstado(
    (s) => chat !== null && (s.citas[chat] ?? []).some((c) => c.clave === claveJuntar(ruta)),
  )
  const citar = usarEstado((s) => s.citar)
  const quitarCita = usarEstado((s) => s.quitarCita)
  const cuerpo = useLugar(datos)
  const juntar = useRef<HTMLButtonElement>(null)
  // Al pedirlo, el foco va al chat, que es donde sigue. Al volver a elegir, vuelve acá; si se sacó desde el chat, no.
  const tocado = useRef(false)
  useEffect(() => {
    if (tocado.current && !pedido) juntar.current?.focus()
    tocado.current = false
  }, [pedido])
  useEffect(() => {
    void lectura
    let vigente = true
    window.iridium
      .nuevaBiblioteca(ruta)
      .catch((): VersionNuevaBiblioteca => ({ tipo: 'no' }))
      .then((d) => {
        if (vigente) setDatos((antes) => (JSON.stringify(antes) === JSON.stringify(d) ? antes : d))
      })
    return () => {
      vigente = false
    }
  }, [ruta, lectura])
  const e = { ruta, titulo: nombre }
  const listo = datos?.tipo === 'ok' && ultimo !== null ? { huella: datos.huella, ultimo } : null
  const pares = datos?.tipo === 'ok' ? datos.pares : []
  const visibles = todos ? pares : pares.slice(0, PARES)
  return (
    <div ref={cuerpo} className="bi-cuerpo bi-ancho" tabIndex={-1}>
      {titulo}
      {pedido && chat !== null ? (
        <div className="recuadro" role="status">
          <Icono nombre="comentar" />
          <div className="cuerpo-recuadro">
            <strong>El pedido está en el chat, sin enviar</strong>
            <span>
              Envíalo cuando quieras. Mientras tanto tus IA usan la tuya, y lo que junte la IA lo vas a ver en
              Cambios.
            </span>
            <div className="acciones-recuadro">
              <button
                type="button"
                className="boton secundario chico"
                onClick={() => {
                  tocado.current = true
                  quitarCita(chat, claveJuntar(ruta))
                }}
              >
                Volver a elegir
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="recuadro aviso" role="status">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>Hay una versión nueva</strong>
            <span>
              {datos?.tipo === 'ok' && datos.laSumaste
                ? 'Sumaste esta entrada y la biblioteca publicada trajo otra con el mismo nombre. '
                : 'Cambiaste esta entrada y también cambió en la biblioteca publicada. '}
              Tus IA usan la tuya hasta que elijas.
            </span>
            <div className="bi-salidas">
              <button
                type="button"
                className="boton secundario"
                disabled={!listo}
                onClick={() => listo && void acciones.elegir(e, 'mia', listo.ultimo, listo.huella)}
              >
                Quedarme con la mía
              </button>
              <span>Te vuelve a avisar solo si sale otra.</span>
              <button
                type="button"
                className="boton secundario"
                disabled={!listo}
                onClick={() => listo && void acciones.elegir(e, 'nueva', listo.ultimo, listo.huella)}
              >
                Usar la nueva
              </button>
              <span>La tuya queda en sus versiones.</span>
              <button
                ref={juntar}
                type="button"
                className="boton secundario"
                disabled={!listo || chat === null}
                onClick={() => {
                  if (chat !== null) citar(chat, citaJuntar(e))
                }}
              >
                Pedir que las junte
              </button>
              <span>El pedido queda en el chat y lo envías tú.</span>
            </div>
          </div>
        </div>
      )}
      {datos?.tipo === 'ok' && (
        <section className="bloque bi-bloque">
          <h2 className="bloque-titulo">
            {datos.dosTextos ? (
              'Son dos textos distintos'
            ) : (
              <>
                En qué se distinguen <span className="cuenta">{pares.length}</span>
              </>
            )}
          </h2>
          {pares.length === 0 && (
            <p className="bi-nota">Dicen lo mismo: solo cambian espacios o renglones en blanco.</p>
          )}
          <div className="bi-pares">
            {conAncla(visibles).map(({ p, ancla }) => (
              <Par key={ancla} p={p} ancla={ancla} />
            ))}
          </div>
          {pares.length > visibles.length && (
            <div className="bi-mas">
              <button
                type="button"
                className="boton secundario"
                onClick={(ev) => {
                  seguirDespuesDe(ev.currentTarget)
                  setTodos(true)
                }}
              >
                Mostrar {pares.length - visibles.length} más
              </button>
            </div>
          )}
        </section>
      )}
      <div className="bi-relleno" />
    </div>
  )
}
