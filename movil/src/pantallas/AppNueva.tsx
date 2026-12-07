// El aviso de la versión nueva de la app (AN-I4, `ux.md` › La app se pone al día), arriba de Proyectos: la PC tiene una
// más nueva que la instalada. Actualizar la baja por la Wi-Fi y abre el instalador de Android; la primera vez, Android
// pide permitir que Iridium instale apps, y al volver de ese permiso la instalación sigue sola.
import type { AppCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import type { FalloBajar } from '../actualizar'

export type EstadoActualizacion =
  | { tipo: 'nada' }
  | { tipo: 'hay'; app: AppCelular; instalada: string }
  | { tipo: 'bajando'; app: AppCelular; instalada: string; porcentaje: number }
  | { tipo: 'lista'; app: AppCelular; instalada: string }
  | { tipo: 'permiso'; app: AppCelular; instalada: string }
  | { tipo: 'error'; app: AppCelular; instalada: string; motivo: FalloBajar; detalle?: string | undefined }

const MOTIVOS: Record<FalloBajar, string> = {
  'sin-pc': 'Se cortó la conexión con tu PC. Revisa que siga en la misma Wi-Fi.',
  distinto: 'Llegó distinta de la que tiene tu PC, así que no se instaló.',
  'no-emparejado': 'Este celular ya no está emparejado con tu PC.',
  otro: 'Algo falló al bajarla.',
}

export function AppNueva({
  estado,
  alActualizar,
  alInstalar,
}: {
  estado: EstadoActualizacion
  alActualizar: () => void
  alInstalar: () => void
}) {
  if (estado.tipo === 'nada') return null
  const { app, instalada } = estado
  if (estado.tipo === 'error')
    return (
      <div className="recuadro error app-nueva" role="status">
        <Icono nombre="error" />
        <div className="cuerpo-recuadro">
          <strong>No se pudo bajar la versión {app.version}</strong>
          <span>{MOTIVOS[estado.motivo]}</span>
          {estado.detalle && <span className="detalle-fallo">Detalle: {estado.detalle}</span>}
          <div className="acciones-recuadro">
            <button type="button" className="boton secundario chico" onClick={alActualizar}>
              <Icono nombre="reintentar" />
              Reintentar
            </button>
          </div>
        </div>
      </div>
    )
  if (estado.tipo === 'permiso')
    return (
      <div className="recuadro aviso app-nueva" role="status">
        <Icono nombre="espera" />
        <div className="cuerpo-recuadro">
          <strong>Falta un permiso para actualizar</strong>
          <span>
            Android pide permitir que Iridium instale apps. Activa «Permitir de esta fuente» y vuelve: la
            instalación sigue sola.
          </span>
          <div className="acciones-recuadro">
            <button type="button" className="boton secundario chico" onClick={alInstalar}>
              Abrir el permiso
            </button>
          </div>
        </div>
      </div>
    )
  return (
    <div className="recuadro app-nueva" role="status">
      <Icono nombre={estado.tipo === 'bajando' ? 'sync' : 'bajar'} gira={estado.tipo === 'bajando'} />
      <div className="cuerpo-recuadro">
        <strong>
          {estado.tipo === 'lista'
            ? `La versión ${app.version} está lista`
            : 'Hay una versión nueva de la app'}
        </strong>
        <span>
          {estado.tipo === 'bajando'
            ? `Bajándola de tu PC… ${estado.porcentaje} %`
            : estado.tipo === 'lista'
              ? 'Android te pregunta si quieres actualizar la app. Tus proyectos y el emparejamiento quedan.'
              : `Tu PC tiene la ${app.version} (esta es la ${instalada}).`}
        </span>
        {estado.tipo !== 'bajando' && (
          <div className="acciones-recuadro">
            <button
              type="button"
              className="boton principal chico"
              onClick={estado.tipo === 'lista' ? alInstalar : alActualizar}
            >
              {estado.tipo === 'lista' ? 'Instalar' : 'Actualizar'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
