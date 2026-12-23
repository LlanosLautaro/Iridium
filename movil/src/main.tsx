// La app del celular: los mismos tokens y piezas que la ventana de la PC (D-260), con las medidas del dedo encima.
import '@iridium/docs/diseno/tokens.css'
import '@iridium/src/renderer/estilos/base.css'
import '@iridium/src/renderer/estilos/piezas.css'
import '@iridium/src/renderer/estilos/detalle-uso.css'
import './celular.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { contarError, escucharErroresSueltos } from './errores'

// Lo que se rompe sin que nadie lo atrape también se le cuenta a la PC (T-226).
escucharErroresSueltos()
const raiz = document.getElementById('raiz')
if (raiz)
  createRoot(raiz, {
    onUncaughtError: (e, info) => {
      console.error(e)
      void contarError('pantalla', e, info.componentStack ?? undefined)
    },
  }).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
