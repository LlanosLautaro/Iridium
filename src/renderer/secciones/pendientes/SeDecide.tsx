// Lo que se decide, a la vista (T-161, R-119; pieza «Lo que se decide» en `piezas.css`): debajo de «Qué se decide», el
// documento o la sección que cita `Decide:` (lo que se aprueba), entero y en su forma: el texto, sus tablas y su
// diagrama dibujado (el vigía de `ui/diagramas.ts` lo dibuja como en Docs). El cuadro llega hasta una altura; «Mostrar
// todo» lo abre ahí mismo y «Abrir en Docs» lo lleva a su lugar.
import { useLayoutEffect, useRef, useState } from 'react'
import type { Destino, SeDecideVista } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'

export function LoQueSeDecide({ s, abrirDoc }: { s: SeDecideVista; abrirDoc: (d: Destino) => void }) {
  const cuadro = useRef<HTMLDivElement>(null)
  const [abierto, setAbierto] = useState(false)
  const [desborda, setDesborda] = useState(false)
  // Si el texto no llega a la altura del cuadro, no hace falta «Mostrar todo». Se vuelve a medir si cambia de tamaño
  // (un diagrama que se dibuja, la ventana que se achica).
  // biome-ignore lint/correctness/useExhaustiveDependencies: con otro texto cambian los hijos que hay que mirar.
  useLayoutEffect(() => {
    const el = cuadro.current
    if (!el) return
    const medir = () => {
      if (!el.classList.contains('abierto')) setDesborda(el.scrollHeight > el.clientHeight + 1)
    }
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    for (const hijo of Array.from(el.children)) o.observe(hijo)
    return () => o.disconnect()
  }, [s.html])
  const abrir = () => abrirDoc({ documento: s.ruta, ancla: s.ancla ?? '' })
  const clase = ['cuadro-se-decide', 'texto-doc', abierto ? 'abierto' : desborda ? 'cerrado' : '']
    .join(' ')
    .trim()
  return (
    <div className="se-decide">
      <div className="cab-citado">
        <span className="que">{s.titulo || 'Lo que se aprueba'}</span>
        {/* El título ya está al lado: del lugar, solo el documento. */}
        <code title={s.etiqueta} data-copiar={s.ruta}>
          {s.ruta.replace(/^docs\//, '')}
        </code>
        <button type="button" className="boton sin-fondo chico" onClick={abrir}>
          <Icono nombre="abrir" />
          Abrir en Docs
        </button>
      </div>
      <div
        ref={cuadro}
        className={clase}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
        dangerouslySetInnerHTML={{ __html: s.html }}
      />
      {(desborda || abierto || s.cortado) && (
        <div className="pie-se-decide">
          {(desborda || abierto) && (
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-expanded={abierto}
              onClick={() => setAbierto(!abierto)}
            >
              <Icono nombre="chev" style={abierto ? { transform: 'rotate(90deg)' } : {}} />
              {abierto ? 'Mostrar menos' : 'Mostrar todo'}
            </button>
          )}
          {s.cortado && abierto && <span>Es largo: lo que sigue, en Docs.</span>}
        </div>
      )}
    </div>
  )
}
