// Cambiar el modelo de la demo (frente Demo, D-250): los modelos que hay en la PC, por IA, con lo que gasta cada uno.
// Lo usan el cartel de Proyectos y la fila de Ajustes › Capacidades › Demo (DE-I3). Vale solo para el proyecto de la demo.
import type { ModeloDemo } from '../../../compartido/demo'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'

export const nombreIa = (m: ModeloDemo) => (m.ia === 'claude' ? 'Claude' : 'Codex')

export function MenuModeloDemo({
  modelos,
  actual,
  elegir,
  claseBoton,
}: {
  modelos: readonly ModeloDemo[]
  actual: ModeloDemo
  elegir: (id: string) => void
  /** Las clases del botón Cambiar; si no se dice, las del menú. */
  claseBoton?: string
}) {
  const grupos = (['claude', 'codex'] as const)
    .map((ia) => modelos.filter((m) => m.ia === ia))
    .filter((g) => g.length > 0)
  return (
    <Menu
      boton="Cambiar"
      titulo="Elegir el modelo de la demo"
      enLista
      {...(claseBoton ? { claseBoton } : {})}
    >
      {(cerrar) => (
        <>
          {grupos.map((g) => (
            <div key={g[0]?.ia}>
              <p className="titulo-menu">{g[0] && nombreIa(g[0])}</p>
              {g.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="menuitem"
                  className={m.id === actual.id ? 'actual' : undefined}
                  onClick={() => {
                    elegir(m.id)
                    cerrar()
                  }}
                >
                  <span className="principal-fila">
                    <span className="titulo-fila">{m.nombre}</span>
                    <span className="detalle">{m.estimado}</span>
                  </span>
                  {m.id === actual.id && (
                    <span className="meta">
                      <Icono nombre="check" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
          <p className="titulo-menu">Vale solo para el proyecto de la demo.</p>
        </>
      )}
    </Menu>
  )
}
