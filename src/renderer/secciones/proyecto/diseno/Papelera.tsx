// La papelera de Diseño (T-260): lo que la sección sacó de `docs/diseno/` (la maqueta de antes, las versiones que no
// se eligieron, las direcciones elegidas o descartadas) queda un mes. El menú de la cabecera la muestra, con cuántos
// días le quedan a cada cosa, y un clic la recupera.
import type { EnPapelera } from '../../../../compartido/diseno'
import { Icono } from '../../../ui/Icono'
import { Menu } from '../../../ui/Menu'
import { nombreDe } from './Direccion'

/** El nombre como se muestra: una dirección, como en Probar una dirección (`azul-apagado` → `azul apagado`). */
export function nombreEnLista(e: EnPapelera): string {
  return e.tipo === 'direccion' ? nombreDe(e) : e.nombre
}

const QUE_ES: Record<EnPapelera['tipo'], string> = {
  maqueta: 'Maqueta de antes',
  version: 'Versión',
  direccion: 'Dirección',
}

/** «se borra mañana», «se borra en 12 días». */
export function cuandoSeBorra(dias: number): string {
  if (dias <= 0) return 'se borra hoy'
  if (dias === 1) return 'se borra mañana'
  return `se borra en ${dias} días`
}

/** Adónde vuelve, dicho antes del clic. */
function queHace(e: EnPapelera): string {
  if (e.tipo === 'maqueta')
    return 'Recuperarla: vuelve a su lugar o, si hay otra en su lugar, como una versión para mirarlas lado a lado'
  if (e.tipo === 'version') return 'Recuperarla: vuelve con las versiones de su maqueta'
  return 'Recuperarla: vuelve con las direcciones guardadas'
}

export function MenuPapelera({
  papelera,
  trabajando,
  recuperar,
}: {
  papelera: readonly EnPapelera[]
  trabajando: boolean
  recuperar: (e: EnPapelera) => void
}) {
  return (
    <Menu
      enLista
      clase="di-menu-papelera"
      titulo="Lo que Diseño sacó en el último mes: se recupera desde acá y se borra solo a los 30 días"
      boton={
        <>
          <Icono nombre="eliminar" />
          Papelera · {papelera.length}
        </>
      }
    >
      {(cerrar) => (
        <>
          <h4 className="titulo-menu">Papelera de Diseño</h4>
          <p className="di-menu-vacio">
            Las versiones y direcciones sin abrir en 30 días llegan solas. Cada cosa se borra a los 30 días;
            un clic la recupera.
          </p>
          {papelera.map((e) => (
            <button
              key={e.id}
              type="button"
              role="menuitem"
              disabled={trabajando}
              title={trabajando ? 'Su IA está trabajando' : queHace(e)}
              onClick={() => {
                cerrar()
                recuperar(e)
              }}
            >
              <span className="principal-fila">
                <span className="titulo-fila">{nombreEnLista(e)}</span>
                <span className="detalle">
                  {QUE_ES[e.tipo]}
                  {e.frase ? ` · ${e.frase}` : ''}
                  {e.sola ? ' · sin abrir en 30 días' : ''} · {cuandoSeBorra(e.dias)}
                </span>
              </span>
            </button>
          ))}
        </>
      )}
    </Menu>
  )
}
