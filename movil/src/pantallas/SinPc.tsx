// El aviso de una línea de cada pantalla cuando la PC no responde (`ux.md` › Sin la PC): desde cuándo es lo que se ve.
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { horaDe } from '../celular'

export function SinPc({
  hora,
  ocupado,
  alReintentar,
}: {
  hora: number
  ocupado: boolean
  alReintentar: () => void
}) {
  return (
    <div className="recuadro aviso sin-pc" role="status">
      <Icono nombre="espera" />
      <div className="cuerpo-recuadro">
        <strong>Tu PC no responde</strong>
        <span>
          {hora > 0 ? `Lo que ves es de las ${horaDe(hora)}. ` : ''}Revisa que esté prendida con Iridium
          abierto y en la misma Wi-Fi.
        </span>
        <div className="acciones-recuadro">
          <button type="button" className="boton secundario chico" disabled={ocupado} onClick={alReintentar}>
            <Icono nombre="sync" gira={ocupado} />
            Reintentar
          </button>
        </div>
      </div>
    </div>
  )
}
