// La app del celular: los mismos tokens y piezas que la ventana de la PC (D-260), con las medidas del dedo encima.
import '@iridium/docs/diseno/tokens.css'
import '@iridium/src/renderer/estilos/base.css'
import '@iridium/src/renderer/estilos/piezas.css'
import './celular.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

const raiz = document.getElementById('raiz')
if (raiz)
  createRoot(raiz).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
