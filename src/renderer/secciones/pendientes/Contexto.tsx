// El contexto de una pregunta (T-401, PR-I10): en una prueba o una tarea son las instrucciones y van a la vista, hasta
// ocho renglones y con «Mostrar todo» si siguen; en una decisión, a la vista debajo de las opciones si entra en tres y, si
// no, en «Mostrar detalles» como siempre. Los renglones se miden en la pantalla: dependen del ancho de la tarjeta.
import { useRef, useState } from 'react'
import { Icono } from '../../ui/Icono'
import { RENGLONES_INSTRUCCIONES, useRenglones } from '../../ui/renglones'

/** El texto del contexto. `oculto`: no se ve, pero se sigue midiendo por si la tarjeta cambia de ancho. */
export function TextoContexto({
  html,
  oculto = false,
  clase = '',
  alMedir,
}: {
  html: string
  oculto?: boolean
  clase?: string
  alMedir: (renglones: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useRenglones(ref, html, alMedir)
  return (
    <div className={oculto ? 'contexto-oculto' : undefined} inert={oculto}>
      <div
        ref={ref}
        className={`texto-doc conversacion contexto ${clase}`.trim()}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}

/** Las instrucciones de una prueba o una tarea, a la vista. */
export function Instrucciones({ html }: { html: string }) {
  const [renglones, setRenglones] = useState(0)
  const [abierto, setAbierto] = useState(false)
  const largo = renglones > RENGLONES_INSTRUCCIONES
  return (
    <div>
      <TextoContexto
        html={html}
        clase={largo && !abierto ? 'instrucciones-pz cerrado' : 'instrucciones-pz'}
        alMedir={setRenglones}
      />
      {largo && (
        <button
          type="button"
          className="boton sin-fondo chico detalles-q"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <Icono nombre="chev" />
          {abierto ? 'Mostrar menos' : 'Mostrar todo'}
        </button>
      )}
    </div>
  )
}
