// Las escenas de los catálogos vivos (T-289): lo que se dibuja dentro de cada muestra. Todo lo que se ve sale del archivo
// del catálogo (los tokens de un estilo, la pieza de un movimiento); acá solo está a qué se le aplica.

/** La tarjeta de ejemplo de un estilo: la misma en todos, hecha solo con los roles (`estilos.md` › Los roles). */
export const TARJETA = `
<div class="hoja"><div class="panel">
  <div class="titulo">Proyecto Alfa</div>
  <div class="fila activa"><i></i><b>Editor de notas</b><span>en curso</span></div>
  <div class="fila"><i></i><b>Exportar a PDF</b><span>pendiente</span></div>
  <div class="boton">Seguir</div>
</div></div>`

export const CSS_TARJETA = `
:host { display: block; container-type: inline-size; }
.hoja { position: absolute; inset: 0; box-sizing: border-box; display: flex; align-items: center; padding: 16px;
  background: var(--fondo-imagen), var(--fondo); color: var(--texto); font: var(--estilo-cuerpo); }
.panel { flex: 1; min-width: 0; box-sizing: border-box; padding: 12px; background: var(--superficie);
  border: var(--ancho-borde) solid var(--borde); border-radius: var(--radio-bloque); backdrop-filter: var(--desenfoque);
  clip-path: polygon(var(--corte) 0, 100% 0, 100% calc(100% - var(--corte)), calc(100% - var(--corte)) 100%, 0 100%, 0 var(--corte)); }
.titulo { font: var(--estilo-titulo); text-transform: var(--mayusculas-titulo); letter-spacing: var(--espaciado-titulo);
  margin-bottom: 4px; }
.fila { display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: var(--radio-control);
  white-space: nowrap; }
.fila.activa { background: var(--acento-tenue); }
.fila i { width: 7px; height: 7px; border-radius: 50%; background: var(--borde-control); flex: none; }
.fila.activa i { background: var(--acento); box-shadow: var(--brillo-acento); }
.fila b { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-weight: inherit; }
.fila span { flex: none; margin-left: auto; font: var(--estilo-meta); color: var(--texto-3); }
.fila.activa span { color: var(--texto-2); }
.boton { width: fit-content; margin-top: 8px; padding: 4px 14px; border-radius: var(--radio-control);
  background: var(--principal); color: var(--sobre-principal); }
/* Con la ventana chica y la letra agrandada, menos aire: los nombres se leen enteros. */
@container (max-width: 280px) {
  .hoja { padding: 6px; }
  .panel { padding: 10px 6px; }
  .titulo { padding-left: 4px; }
  .fila { gap: 5px; padding: 4px; }
}
`

/** En grande (T-318), un estilo se ve sobre una pantalla entera: la barra, la lista, los botones, un campo y los avisos. */
export const PANTALLA = `
<div class="pantalla">
  <div class="panel lado">
    <div class="titulo">Proyecto Alfa</div>
    <div class="fila activa"><i></i><b>Editor de notas</b></div>
    <div class="fila"><i></i><b>Exportar a PDF</b></div>
    <div class="fila"><i></i><b>Buscar en todo</b></div>
    <div class="fila"><i></i><b>Compartir</b></div>
  </div>
  <div class="panel centro">
    <div class="titulo">Editor de notas</div>
    <p>Una nota se guarda sola mientras la escribes, y vuelve a donde la dejaste.</p>
    <p class="segundo">La cambiaste hoy. Tiene tres versiones guardadas.</p>
    <div class="campo">Buscar en la nota</div>
    <div class="avisos"><span class="bien">Guardada</span><span class="espera">Falta un título</span><span class="error">Sin conexión</span></div>
    <code>nota-0042 · 1.284 palabras</code>
    <div class="botones"><div class="boton">Seguir</div><div class="boton otro">Ver versiones</div></div>
  </div>
</div>`

export const CSS_PANTALLA = `
.pantalla { position: absolute; inset: 0; box-sizing: border-box; display: grid; overflow: hidden;
  grid-template-columns: minmax(190px, 1fr) minmax(0, 2.4fr); gap: 16px; padding: 24px; align-items: stretch;
  background: var(--fondo-imagen), var(--fondo); color: var(--texto); font: var(--estilo-cuerpo); }
.pantalla .panel { display: flex; flex-direction: column; gap: 8px; padding: 20px; box-shadow: var(--sombra);
  overflow: hidden; }
.pantalla .lado { padding: 20px 12px; }
.pantalla .lado .titulo { padding-left: 8px; }
.pantalla .centro { gap: 12px; }
.pantalla .fila { flex: none; padding: 6px 8px; }
.pantalla p { margin: 0; }
.pantalla .segundo { color: var(--texto-2); }
.campo { max-width: 320px; padding: 6px 12px; color: var(--texto-3); border: var(--ancho-borde) solid var(--borde-control);
  border-radius: var(--radio-control); }
.avisos { display: flex; flex-wrap: wrap; gap: 4px 16px; font: var(--estilo-meta); }
.bien { color: var(--bien); }
.espera { color: var(--espera); }
.error { color: var(--error); }
code { font: var(--estilo-codigo); color: var(--texto-3); }
.botones { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
.botones .boton { margin: 0; border: var(--ancho-borde) solid var(--principal); }
.botones .otro { background: none; color: var(--texto); border-color: var(--borde-control); }
@container (max-width: 520px) {
  .pantalla { grid-template-columns: minmax(0, 1fr); padding: 12px; }
  .pantalla .lado { display: none; }
  .pantalla .panel { padding: 14px; }
}
`

/** En grande, un movimiento se ve agrandado entero: también sus líneas y su letra. */
export const CSS_AGRANDADO = '.escena { zoom: 2.4; }'

const LINEAS = ['0x3F2A  ok', 'sync 12/40', 'leer  docs/', '0x91C0  ok', 'armar  1.4', 'sync 13/40'].join(
  '<br>',
)

/** A qué se le aplica cada movimiento, por el nombre de su archivo (que es el de su clase). */
export const ESCENAS: Record<string, string> = {
  pulso: '<div class="pulso"></div>',
  brillo: '<div class="brillo"></div>',
  'luz-que-cruza': '<div class="luz-que-cruza"></div><p>Cargando…</p>',
  'entrada-escalonada':
    '<div class="entrada-escalonada"><div></div><div></div><div></div><div></div><div></div></div>',
  'barrido-de-radar': '<div class="barrido-de-radar"></div><p>Buscando…</p>',
  'datos-que-corren': `<div class="datos-que-corren"><div>${LINEAS}<br>${LINEAS}<br></div></div>`,
}

/** Las medidas de cada escena; la palabra solo sale en la versión quieta, que es cuando avisa ella. */
export const CSS_ESCENA = `
:host { display: block; }
.escena { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; align-items: center;
  justify-content: center; background: var(--fondo); color: var(--texto-2); }
p { display: none; margin: 0; font: var(--estilo-meta); }
.quieta p { display: block; }
.pulso { width: 14px; height: 14px; }
.brillo { width: 46%; height: 10px; box-sizing: border-box; border-radius: 5px; background: var(--acento-tenue);
  border: var(--ancho-borde) solid var(--acento); }
.luz-que-cruza { width: 60%; height: 24px; }
.entrada-escalonada { width: 60%; display: flex; flex-direction: column; gap: 7px; }
.entrada-escalonada > * { height: 8px; border-radius: 4px; background: var(--borde-control); }
.entrada-escalonada > :nth-child(even) { width: 75%; }
.barrido-de-radar { width: 72px; }
.datos-que-corren { height: 72%; }
`
