// La vista previa de una mascota propia (frente Mascotas, MS-W3 y MS-W4; maquetas diseno/pantallas/mascotas-crear.html
// y mascotas-crear-aviso.html): la sección Mascota de su carpeta, con la conversación a la derecha. Muestra el dibujo
// que acaba de guardar la IA (`mascota.svg`, solo si pasa el repaso) con sus diez animaciones (PZ-22) y cómo se ve en
// el chat (PZ-20); se pone al día sola cada vez que la IA guarda. Lo que no es dibujo no se muestra: se dice qué
// sobra y se le pide a la IA que lo saque, citado en su conversación (D-196).
import { useState } from 'react'
import type { Cita } from '../../../compartido/citas'
import {
  ANIMACIONES,
  type Animacion,
  animacionDeReemplazo,
  DATOS_ANIMACION,
  direccionMascota,
  type MascotaVista,
} from '../../../compartido/mascotas'
import { tarjetaDe, usarEstado } from '../../estado'
import { Cabecera } from '../../ui/Cabecera'
import { Icono } from '../../ui/Icono'
import { useHuellaTema, useMenosMovimiento } from '../../ui/Mascota'

/** El pedido a la IA con la lista exacta de lo que sobra (MS-W4). */
export function citaLoQueSobra(m: MascotaVista): Cita {
  return {
    clave: 'mascota-sobra',
    tipo: 'Mascota',
    nombre: 'Sacar lo que no es dibujo',
    texto: [
      'Iridium no muestra mascota.svg porque trae algo que no es dibujo:',
      ...m.detalle.map((d) => `- ${d}`),
      'Sácalo sin cambiar cómo se ve la mascota; lo que se puede usar está en GUIA.md.',
    ].join('\n'),
  }
}

/** El pedido a la IA cuando el dibujo quedó a medio escribir (MS-9). */
export function citaRoto(): Cita {
  return {
    clave: 'mascota-roto',
    tipo: 'Mascota',
    nombre: 'Arreglar el dibujo',
    texto:
      'Iridium no puede leer mascota.svg: quedó a medio escribir o no es un SVG válido. Arréglalo para que vuelva a verse, sin cambiar cómo se ve la mascota.',
  }
}

/** Lo que dice la línea «En el chat» de cada animación (Dormida va sin texto, como en el chat). */
const textoEnChat = (a: Animacion) => (a === 'dormida' ? '' : DATOS_ANIMACION[a].nombre)

/**
 * Lo que hace falta para elegir una mascota propia desde su carpeta: la vista previa y, al pie de su conversación,
 * «Usar esta mascota» (Q-511). Solo se puede usar con el dibujo limpio.
 */
export function useUsarMascota(ruta: string) {
  const m = usarEstado((s) => s.mascotas?.propias.find((x) => x.carpeta === ruta) ?? null)
  const elegida = usarEstado((s) => s.preferencias.mascota)
  const cambiarAjustes = usarEstado((s) => s.cambiarAjustes)
  const [falla, setFalla] = useState(false)
  const vacia = !m || m.vacia
  const sobra = m !== null && !m.vacia && !m.roto && m.sobra.length > 0
  const roto = m !== null && m.roto
  const limpia = m !== null && !vacia && !sobra && !roto && m.sePuedeMostrar
  const enUso = m !== null && elegida?.de === 'propia' && elegida.id === m.id
  const usar = async () => {
    if (!m) return
    setFalla(!(await cambiarAjustes({ mascota: { de: 'propia', id: m.id } })))
  }
  return { m, vacia, sobra, roto, limpia, enUso, usar, falla }
}

/** Al pie de la conversación de una mascota propia, con el dibujo limpio y sin elegir: usarla sin ir a la vista previa. */
export function UsarDesdeConversacion({ ruta }: { ruta: string }) {
  const { m, limpia, enUso, usar, falla } = useUsarMascota(ruta)
  if (!m || !limpia || enUso) return null
  return (
    <div className="ahora usar-mascota" data-usar-mascota>
      <span>
        {falla ? 'No se pudo guardar; sigue como antes.' : `${m.nombre} ya se puede usar en el chat.`}
      </span>
      <button type="button" className="boton secundario chico" onClick={() => void usar()}>
        <Icono nombre="tilde" />
        Usar esta mascota
      </button>
    </div>
  )
}

export function VistaMascota({ ruta }: { ruta: string }) {
  const { m, vacia, sobra, roto, limpia, enUso, usar, falla } = useUsarMascota(ruta)
  const nombre = usarEstado((s) => m?.nombre ?? tarjetaDe(s.lista, ruta)?.nombre ?? '')
  const citar = usarEstado((s) => s.citar)
  const huella = useHuellaTema()
  const quieta = useMenosMovimiento()
  const [enChat, setEnChat] = useState<Animacion>('leyendo')

  /** La imagen del dibujo que acaba de guardar la IA, con esa animación (o la de reemplazo si le falta). */
  const imagen = (a: Animacion) => {
    if (!m) return ''
    const anim = m.faltan.includes(a) ? animacionDeReemplazo(m.faltan) : a
    return direccionMascota(m, { animacion: anim, huella, quieta, actual: true, version: m.versionActual })
  }

  return (
    <div className="vista-mascota">
      <Cabecera
        titulo={nombre}
        sub="tu mascota"
        acciones={
          enUso ? (
            <span className="senal">
              <Icono nombre="tilde" />
              En uso en el chat
            </span>
          ) : (
            <button type="button" className="boton principal" disabled={!limpia} onClick={() => void usar()}>
              <Icono nombre="tilde" />
              Usar esta mascota
            </button>
          )
        }
      />
      <div className="contenido-mascota">
        {falla && (
          <span className="senal rojo" role="alert">
            No se pudo guardar; sigue como antes.
          </span>
        )}
        {vacia ? (
          <div className="avisos-mascota">
            <div className="recuadro punteado">
              <div className="cuerpo-recuadro">
                <span>
                  Todavía no hay dibujo. Cuéntale a la IA cómo la quieres; cada vez que lo guarde, se ve acá.
                </span>
              </div>
            </div>
          </div>
        ) : roto ? (
          <div className="avisos-mascota">
            <div className="recuadro error" role="note">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">
                <strong>El dibujo no se puede leer: quedó a medio escribir</strong>
                <span>
                  Iridium no lo muestra hasta que la IA lo arregle; mientras tanto, en el chat se ve la que
                  tenías antes.
                </span>
                <div className="acciones-recuadro">
                  <button
                    type="button"
                    className="boton secundario chico"
                    onClick={() => citar(ruta, citaRoto())}
                  >
                    Pedirle a la IA que lo arregle
                  </button>
                </div>
              </div>
            </div>
            <div className="recuadro punteado">
              <div className="cuerpo-recuadro">
                <span>Las diez animaciones se ven acá cuando el dibujo esté limpio.</span>
              </div>
            </div>
          </div>
        ) : sobra && m ? (
          <div className="avisos-mascota">
            <div className="recuadro aviso" role="note">
              <Icono nombre="espera" />
              <div className="cuerpo-recuadro">
                <strong>{m.nombre} trae algo que no es dibujo</strong>
                <span>
                  {frase(m.sobra)}. Iridium no lo muestra hasta que la IA lo saque; mientras tanto, en el chat
                  se ve la que tenías antes.
                </span>
                <div className="acciones-recuadro">
                  <button
                    type="button"
                    className="boton secundario chico"
                    onClick={() => citar(ruta, citaLoQueSobra(m))}
                  >
                    Pedirle a la IA que lo saque
                  </button>
                </div>
              </div>
            </div>
            <div className="recuadro punteado">
              <div className="cuerpo-recuadro">
                <span>Las diez animaciones se ven acá cuando el dibujo esté limpio.</span>
              </div>
            </div>
          </div>
        ) : m ? (
          <>
            <div className="en-chat">
              <span className="rotulo">En el chat</span>
              <span className="linea-mascota">
                <img className="mascota" src={imagen(enChat)} alt="" aria-hidden="true" draggable={false} />
                <span>{textoEnChat(enChat)}</span>
              </span>
            </div>
            <div className="diez-mascota">
              <div className="animaciones-mascota">
                {ANIMACIONES.map((a) => {
                  const falta = m.faltan.includes(a)
                  return (
                    <button
                      key={a}
                      type="button"
                      className={falta ? 'animacion-mascota falta' : 'animacion-mascota'}
                      aria-pressed={a === enChat}
                      data-animacion={a}
                      onClick={() => setEnChat(a)}
                    >
                      {falta ? (
                        <span className="falta-dibujo">Falta</span>
                      ) : (
                        <img
                          className="mascota"
                          src={imagen(a)}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                        />
                      )}
                      <span>{DATOS_ANIMACION[a].nombre}</span>
                      <span className="cuando">
                        {falta
                          ? `Falta: se ve ${DATOS_ANIMACION[animacionDeReemplazo(m.faltan)].nombre}`
                          : DATOS_ANIMACION[a].cuando}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="pie-vista">
              Cada vez que la IA guarda el dibujo, se ve acá. Toca una animación para verla en el chat.
            </p>
          </>
        ) : null}
      </div>
    </div>
  )
}

/** «Un programa y un enlace a una página de afuera», con la primera en mayúscula. */
export function frase(partes: readonly string[]): string {
  const texto =
    partes.length <= 1
      ? (partes[0] ?? '')
      : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
