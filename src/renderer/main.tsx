import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../docs/diseno/tokens.css'
import './estilos/base.css'
import './estilos/piezas.css'
import './estilos/marco.css'
import './estilos/proyectos.css'
import './estilos/proyecto.css'
import './estilos/conversacion.css'
import './estilos/pendientes.css'
import './estilos/revision.css'
import './estilos/git.css'
import './estilos/detalle-uso.css'
import './estilos/uso.css'
import './estilos/ajustes.css'
import './estilos/skills.css'
import './estilos/biblioteca.css'
import './estilos/enlaces.css'
import './estilos/tienda.css'
import './estilos/ideas.css'
import './estilos/ideas-proyecto.css'
import './estilos/diseno.css'
import './estilos/consolas.css'
import { App } from './App'
import { vigilarDiagramas } from './ui/diagramas'
import { FallaPantalla } from './ui/FallaPantalla'

// Los bloques de Mermaid se ven dibujados en toda la ventana (R-191).
vigilarDiagramas()

const raiz = document.getElementById('raiz')
if (raiz)
  createRoot(raiz).render(
    <StrictMode>
      <FallaPantalla>
        <App />
      </FallaPantalla>
    </StrictMode>,
  )
