// La versión grabada de la demo (frente Demo, D-264 › El motor grabado, DE-I2): un tercer motor, sin IA ni cuenta, que
// hace lo que hizo Haiku con la idea de ejemplo (la página de una panadería, `corrida/libres/claude-panaderia/`). Mira
// el proyecto, no el mensaje: el primer turno deja la propuesta y las dos preguntas; con las dos contestadas, el que
// sigue las procesa, arma la página según lo elegido (cuatro combinaciones de una plantilla) y deja la prueba. Lo mismo
// escribe la demo al pasar a la grabada a mitad (`escribirPreguntasGrabadas`, `escribirPaginaGrabada`). El guion viaja
// dentro de la app: no se lee del proyecto ni de internet.
import { existsSync } from 'node:fs'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { esDeGrabada, PREFIJO_GRABADA } from '../../compartido/puente'
import { bloques, numeroMayor, sumarPreguntas } from './demo-falsa'
import { crearMotorFalso, type EventoMotor, type Motor, type SesionMotor } from './motor'

/** Da el número que sigue de las preguntas del proyecto (el numerador de Iridium, como la IA: `Q-3`). */
export type Numerar = (carpeta: string) => Promise<string>

type Letra = 'A' | 'B'

const PROPUESTA =
  'Propuesta (versión grabada, con una idea de ejemplo): una página de un solo archivo para la panadería del barrio, sin instalar nada. Arriba, el nombre con el horario y la dirección o lo que hay hoy; después, el contacto. Que se vea bien en el celular y que cualquier vecino la entienda en segundos.'

const PREGUNTAS = (a: string, b: string) => [
  `- **${a} — ¿Qué se ve primero en la página?**`,
  '  Tipo: decisión · frena',
  '  Contexto: cambia el primer bloque que ve quien entra: con la A, el horario y la dirección; con la B, los productos del día.',
  '  Opciones: A) Horario y dirección (recomendada: es lo que más buscan los vecinos al entrar) · B) Productos del día, con sus precios',
  '',
  `- **${b} — ¿Qué tiene que poder hacer quien entra?**`,
  '  Tipo: decisión · frena',
  '  Contexto: con la A la página solo muestra la información; con la B suma armar un pedido que se manda por WhatsApp.',
  '  Opciones: A) Ver la información: horario, productos y contacto (recomendada: es lo más simple y después se puede ampliar) · B) Armar un pedido y mandarlo por WhatsApp (más útil, pero más trabajo)',
  '',
]

const PRUEBA = (n: string, primero: Letra, pedido: Letra) => [
  `- **${n} — Prueba la página de la panadería**`,
  '  Tipo: prueba',
  '  Contexto: abre index.html con doble clic. Fíjate:',
  '  - [ ] Se abre sin errores y se lee bien también en una ventana angosta, como en el celular.',
  primero === 'A'
    ? '  - [ ] Lo primero que se ve, arriba, es el horario y la dirección.'
    : '  - [ ] Lo primero que se ve, arriba, son los productos del día con sus precios.',
  pedido === 'A'
    ? '  - [ ] Abajo están los productos y el contacto, para leer sin pedir nada.'
    : '  - [ ] Con + y − cambian la cantidad y el total, y «Mandar el pedido por WhatsApp» lo abre con el pedido escrito.',
]

const PRODUCTOS = [
  ['Pan francés (1 kg)', 2400],
  ['Medialunas (docena)', 4800],
  ['Facturas surtidas (docena)', 5200],
  ['Pan de campo', 3100],
  ['Torta de ricota', 6900],
] as const

const precio = (n: number) => `$ ${n.toLocaleString('es-AR')}`

/** La página de la panadería con lo elegido: qué va primero y si se puede armar un pedido. */
export function paginaPanaderia(primero: Letra, pedido: Letra): string {
  const datos = `<section class="datos">
  <h1>Panadería del Barrio</h1>
  <p class="horario">Lunes a sábado, de 7 a 13 y de 16 a 20</p>
  <p>Av. Siempre Viva 742 · Tel. 11 5555-0101</p>
</section>`
  const filas = PRODUCTOS.map(([nombre, valor], i) =>
    pedido === 'B'
      ? `  <li data-precio="${valor}"><span><b>${nombre}</b><small>${precio(valor)}</small></span><span class="cantidad"><button type="button" aria-label="Uno menos de ${nombre}" data-i="${i}" data-d="-1">−</button><output id="c${i}">0</output><button type="button" aria-label="Uno más de ${nombre}" data-i="${i}" data-d="1">+</button></span></li>`
      : `  <li><span><b>${nombre}</b></span><span>${precio(valor)}</span></li>`,
  ).join('\n')
  const productos = `<section>
  <h2>Hoy en el mostrador</h2>
  <ul class="productos">
${filas}
  </ul>${
    pedido === 'B'
      ? `
  <label for="nombre">Tu nombre</label>
  <input id="nombre" type="text" autocomplete="name">
  <p class="total">Total: <output id="total">$ 0</output></p>
  <button type="button" id="mandar" class="mandar" disabled>Mandar el pedido por WhatsApp</button>`
      : ''
  }
</section>`
  const contacto = `<section>
  <h2>Contacto</h2>
  <p>Escríbenos al 11 5555-0101 o pasa por el local. Hacemos tortas por encargo con dos días de aviso.</p>
</section>`
  const script =
    pedido === 'B'
      ? `
<script>
  const cantidades = [${PRODUCTOS.map(() => 0).join(', ')}]
  const items = [...document.querySelectorAll('.productos li')]
  const mandar = document.getElementById('mandar')
  function actualizar() {
    let total = 0
    items.forEach((li, i) => {
      document.getElementById('c' + i).value = cantidades[i]
      total += cantidades[i] * Number(li.dataset.precio)
    })
    document.getElementById('total').value = '$ ' + total.toLocaleString('es-AR')
    mandar.disabled = total === 0
  }
  document.querySelectorAll('.cantidad button').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.i)
      cantidades[i] = Math.max(0, cantidades[i] + Number(b.dataset.d))
      actualizar()
    }),
  )
  mandar.addEventListener('click', () => {
    const lineas = items
      .map((li, i) => (cantidades[i] ? cantidades[i] + ' × ' + li.querySelector('b').textContent : null))
      .filter(Boolean)
    const nombre = document.getElementById('nombre').value.trim()
    const texto = 'Hola, quiero pedir:\\n' + lineas.join('\\n') + '\\n' + document.getElementById('total').value + (nombre ? '\\nSoy ' + nombre : '')
    window.open('https://wa.me/5491155550101?text=' + encodeURIComponent(texto))
  })
  actualizar()
</script>`
      : ''
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Panadería del Barrio</title>
<style>
  body { margin: 0; font-family: system-ui, "Segoe UI", sans-serif; background: #f6efe6; color: #3b2a1e; line-height: 1.5; }
  main { max-width: 640px; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
  section { background: #fffdf9; border: 1px solid #ead9c3; border-radius: 16px; padding: 20px; }
  .datos { background: #a4501f; color: #fff; border: 0; text-align: center; }
  h1 { margin: 0 0 8px; font-size: 1.9rem; }
  h2 { margin: 0 0 12px; font-size: 1.3rem; color: #7e3a12; }
  .horario { font-weight: 600; font-size: 1.1rem; }
  p { margin: 0; }
  .productos { list-style: none; margin: 0; padding: 0; }
  .productos li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #ead9c3; }
  .productos li:last-child { border-bottom: 0; }
  .productos small { display: block; color: #6b5444; }
  .cantidad { display: flex; align-items: center; gap: 8px; }
  .cantidad button { width: 40px; height: 40px; border-radius: 50%; border: 2px solid #a4501f; background: #fff; color: #7e3a12; font-size: 1.3rem; cursor: pointer; }
  .cantidad output { min-width: 24px; text-align: center; font-weight: 700; }
  label { display: block; font-weight: 600; margin: 16px 0 6px; }
  input { width: 100%; box-sizing: border-box; font: inherit; padding: 10px; border: 1px solid #ead9c3; border-radius: 10px; }
  .total { margin-top: 16px; font-size: 1.2rem; font-weight: 700; }
  .mandar { width: 100%; margin-top: 16px; padding: 14px; border: 0; border-radius: 12px; background: #2f6b3a; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
  .mandar:disabled { background: #b9b0a6; cursor: default; }
</style>
</head>
<body>
<main>
${primero === 'A' ? `${datos}\n${productos}` : `${productos}\n${datos}`}
${contacto}
</main>${script}
</body>
</html>
`
}

const letraDe = async (carpeta: string, codigo: string | undefined): Promise<Letra> => {
  if (!codigo) return 'A'
  const texto = await readFile(join(carpeta, 'docs', 'respuestas', `${codigo}.md`), 'utf8').catch(() => '')
  return /\*\*Opci[oó]n:\*\*\s*B\)/.test(texto) ? 'B' : 'A'
}

const numero = async (numerar: Numerar | undefined, carpeta: string, minimo: number): Promise<string> => {
  const dado = await numerar?.(carpeta).catch(() => null)
  return dado ?? `Q-${minimo}`
}

const rutaEstado = (carpeta: string) => join(carpeta, 'docs', 'estado.md')

/** Cambia la primera línea de «En qué estamos ahora». */
const ponerAhora = (estado: string, texto: string) =>
  estado.replace(/(## En qué estamos ahora\r?\n)[^\n]*\n/, `$1${texto}\n`)

/**
 * Lo del primer turno: la propuesta y las dos preguntas sobre la panadería, encima de lo que haya. Devuelve los
 * códigos de las dos preguntas.
 */
export async function escribirPreguntasGrabadas(carpeta: string, numerar?: Numerar): Promise<string[]> {
  const estado = await readFile(rutaEstado(carpeta), 'utf8')
  const n = numeroMayor(estado)
  const a = await numero(numerar, carpeta, n + 1)
  const b = await numero(numerar, carpeta, Math.max(n + 2, Number(a.slice(2)) + 1))
  await writeFile(rutaEstado(carpeta), sumarPreguntas(ponerAhora(estado, PROPUESTA), PREGUNTAS(a, b)))
  return [a, b]
}

/**
 * Lo del segundo turno: procesa las respuestas (la primera dice qué va primero; la segunda, si se arma un pedido), saca
 * las preguntas de «Preguntas abiertas», arma `index.html` y deja la prueba. `codigos`: las decisiones, en orden; si no
 * se dan, las que estén en el estado. Lo que contestó la persona no se toca: solo se le suma la línea «Procesada».
 */
export async function escribirPaginaGrabada(
  carpeta: string,
  numerar?: Numerar,
  codigos?: readonly string[],
): Promise<string> {
  const estado = await readFile(rutaEstado(carpeta), 'utf8')
  const decisiones = bloques(estado).filter((b) => /^decisi/i.test(b.tipo))
  const lista = codigos?.length ? [...codigos] : decisiones.map((d) => d.codigo)
  const primero = await letraDe(carpeta, lista[0])
  const pedido = await letraDe(carpeta, lista[1])
  const hoy = new Date().toISOString().slice(0, 10)
  for (const c of lista) {
    const ruta = join(carpeta, 'docs', 'respuestas', `${c}.md`)
    const texto = await readFile(ruta, 'utf8').catch(() => null)
    if (texto !== null && !/Procesada/.test(texto))
      await appendFile(ruta, `\n> Procesada el ${hoy} → index.html\n`)
  }
  const quitar = new Set(
    decisiones
      .filter((d) => lista.includes(d.codigo))
      .flatMap((d) => Array.from({ length: d.hasta - d.desde }, (_, i) => d.desde + i)),
  )
  const lineas = estado.split('\n')
  // La línea en blanco que separaba una pregunta quitada de la siguiente también se va.
  const sin = lineas.filter((l, i) => !quitar.has(i) && !(l.trim() === '' && quitar.has(i - 1))).join('\n')
  const ahora = `Página de un solo archivo (\`index.html\`) para la panadería del barrio, con datos de ejemplo. ${
    primero === 'A' ? 'Arriba, el horario y la dirección' : 'Arriba, los productos del día'
  }; ${pedido === 'A' ? 'se ve la información, sin pedidos' : 'se arma un pedido que se manda por WhatsApp'}. Falta la prueba.`
  const prueba = await numero(numerar, carpeta, numeroMayor(estado) + 1)
  await writeFile(join(carpeta, 'index.html'), paginaPanaderia(primero, pedido))
  await writeFile(
    rutaEstado(carpeta),
    sumarPreguntas(ponerAhora(sin, ahora), PRUEBA(prueba, primero, pedido)),
  )
  return prueba
}

/** Lo que toca en este turno, mirando el proyecto. */
async function queToca(carpeta: string): Promise<'preguntas' | 'pagina' | 'nada'> {
  const estado = await readFile(rutaEstado(carpeta), 'utf8').catch(() => null)
  if (estado === null || existsSync(join(carpeta, 'index.html'))) return 'nada'
  const decisiones = bloques(estado).filter((b) => /^decisi/i.test(b.tipo))
  if (decisiones.length === 0) return 'preguntas'
  const contestadas = decisiones.every((d) =>
    existsSync(join(carpeta, 'docs', 'respuestas', `${d.codigo}.md`)),
  )
  return contestadas ? 'pagina' : 'nada'
}

const FRASES = {
  preguntas: {
    inicio:
      'Esta es la versión grabada: sigo con una idea de ejemplo, una página para la panadería del barrio, de un solo archivo y sin instalar nada.',
    final:
      'Te dejé la propuesta y dos preguntas en la Bandeja: qué se ve primero y qué puede hacer quien entra. Con lo que elijas, armo la página.',
  },
  pagina: {
    inicio: 'Leí tus respuestas. Armo la página con lo que elegiste.',
    final:
      'Listo: armé `index.html` con lo que elegiste y te dejé una prueba en la Bandeja. Ábrela con doble clic y marca lo que anda.',
  },
  nada: {
    inicio: 'Esta es la versión grabada de la demo: no tengo una IA para seguir más allá del ejemplo.',
    final: 'Sigue lo que dice el globo de la demo.',
  },
} as const

/** Lo que hace la versión grabada en un turno (lo usa su motor). */
export async function turnoGrabado(carpeta: string, numerar?: Numerar): Promise<void> {
  const toca = await queToca(carpeta)
  if (toca === 'preguntas') await escribirPreguntasGrabadas(carpeta, numerar)
  else if (toca === 'pagina') await escribirPaginaGrabada(carpeta, numerar)
}

/**
 * El motor grabado: un motor falso con el guion de la panadería, unos segundos por paso para que se vea trabajar. Sin
 * cuenta, sin uso y sin red; sus conversaciones llevan el prefijo `grabada:` y viven mientras Iridium está abierto.
 */
export function crearMotorGrabado(o: { numerar?: Numerar; pasoMs?: number } = {}): Motor {
  const base = crearMotorFalso({
    pasoMs: o.pasoMs ?? 2_500,
    comandos: false,
    capacidades: false,
    sinDisparadores: true,
    frases: async (carpeta) => FRASES[await queToca(carpeta)],
    alTurno: (carpeta) => turnoGrabado(carpeta, o.numerar),
  })
  const con = (id: string) => `${PREFIJO_GRABADA}${id}`
  const sin = (id: string) => (esDeGrabada(id) ? id.slice(PREFIJO_GRABADA.length) : id)
  return {
    ...base,
    abrir: (op, alEvento) =>
      base.abrir(
        // Una conversación de otra IA no se retoma: la grabada empieza la suya.
        {
          ...op,
          conversacion: esDeGrabada(op.conversacion) && op.conversacion ? sin(op.conversacion) : null,
        },
        (e: EventoMotor) => {
          // La grabada no gasta: no avisa uso.
          if (e.tipo === 'uso') return
          alEvento(e.tipo === 'conversacion' ? { tipo: 'conversacion', id: con(e.id) } : e)
        },
      ),
    conversaciones: async (c) => (await base.conversaciones(c)).map((x) => ({ ...x, id: con(x.id) })),
    mensajes: (c, id) => base.mensajes(c, sin(id)),
    contexto: (c, id) => base.contexto(c, sin(id)),
  }
}

/**
 * Suma la versión grabada a un motor: una sesión va a la grabada si su modelo es `grabada:demo` (lo pone la demo en su
 * proyecto) o si retoma una conversación grabada con ese modelo. Lo demás sigue igual.
 */
export function conGrabada(motor: Motor, grabado: Motor): Motor {
  const aLaGrabada = (o: { conversacion: string | null; ajuste: { modelo: string | null } }) =>
    esDeGrabada(o.ajuste.modelo)
  return {
    ...motor,
    abrir(o, alEvento): SesionMotor {
      if (aLaGrabada(o)) return grabado.abrir(o, alEvento)
      // Una conversación grabada con otro modelo elegido: empieza una nueva con la IA de ese modelo.
      return motor.abrir(esDeGrabada(o.conversacion) ? { ...o, conversacion: null } : o, alEvento)
    },
    async conversaciones(carpeta) {
      const [de, dg] = await Promise.all([motor.conversaciones(carpeta), grabado.conversaciones(carpeta)])
      return [...de, ...dg].sort((a, b) => b.modificada - a.modificada)
    },
    mensajes: (carpeta, id) =>
      esDeGrabada(id) ? grabado.mensajes(carpeta, id) : motor.mensajes(carpeta, id),
    contexto: (carpeta, id) =>
      esDeGrabada(id) ? grabado.contexto(carpeta, id) : motor.contexto(carpeta, id),
  }
}
