// La ventana: el marco y la sección elegida. Al abrir pide la lista de proyectos y escucha sus cambios.
import { useEffect, useRef } from 'react'
import { usarEstado } from './estado'
import { esAtajoConsolas } from './marco/Consolas'
import { CopiarRuta } from './marco/CopiarRuta'
import { ImagenEnGrande } from './marco/ImagenEnGrande'
import { Marco } from './marco/Marco'
import { tocarSonido } from './marco/sonido'
import { SECCIONES } from './secciones'
import { VistaProyecto } from './secciones/proyecto/VistaProyecto'
import { guardarTodoYa } from './ui/guardarLuego'

function useConexion() {
  const ponerLista = usarEstado((s) => s.ponerLista)
  const ponerMotor = usarEstado((s) => s.ponerMotor)
  const ponerPreferencias = usarEstado((s) => s.ponerPreferencias)
  const aplicarCambio = usarEstado((s) => s.aplicarCambio)
  const ponerUso = usarEstado((s) => s.ponerUso)
  const ponerArranque = usarEstado((s) => s.ponerArranque)
  const ponerApagar = usarEstado((s) => s.ponerApagar)
  const ponerCerrarAlTerminar = usarEstado((s) => s.ponerCerrarAlTerminar)
  const ponerActualizaciones = usarEstado((s) => s.ponerActualizaciones)
  const ponerCierre = usarEstado((s) => s.ponerCierre)
  const ponerVersionNueva = usarEstado((s) => s.ponerVersionNueva)
  const ponerNoSalio = usarEstado((s) => s.ponerNoSalio)
  const ponerSinArmar = usarEstado((s) => s.ponerSinArmar)
  const ponerTema = usarEstado((s) => s.ponerTema)
  const ponerEscritos = usarEstado((s) => s.ponerEscritos)
  const volverAlAbierto = usarEstado((s) => s.volverAlAbierto)
  const ponerConsolas = usarEstado((s) => s.ponerConsolas)
  const consolaAbierta = usarEstado((s) => s.consolaAbierta)
  useEffect(() => {
    const api = window.iridium
    // Mientras se lee la lista (de 5 a 20 s con muchos proyectos), la del último uso, con el nombre y el ícono de cada
    // ficha en su lugar (T-196); la de verdad la reemplaza al llegar.
    const preferencias = api.leerPreferencias().then(ponerPreferencias)
    api
      .hayTienda()
      .then((hay) => usarEstado.getState().ponerHayTienda(hay))
      .catch(() => {})
    const recordada = api
      .listaRecordada()
      .then((l) => {
        if (l && usarEstado.getState().lista === null) ponerLista(l)
      })
      .catch(() => {})
    // Con las preferencias y la lista, se vuelve al proyecto que estaba abierto al cerrar (D-060): ya con la recordada,
    // si está en ella, sin esperar la de verdad (T-187).
    void Promise.all([preferencias, recordada]).then(() => volverAlAbierto(true))
    void Promise.all([preferencias, api.listarProyectos().then(ponerLista)]).then(() => volverAlAbierto())
    void api.leerEscritos().then(ponerEscritos)
    // Lo que se escribió recién y todavía esperaba para guardarse, se guarda al cerrar.
    window.addEventListener('beforeunload', guardarTodoYa)
    void api.estadoMotor().then(ponerMotor)
    void api.uso().then((u) => u && ponerUso(u))
    void api.arranque().then(ponerArranque)
    void api.apagar().then(ponerApagar)
    void api.cerrarAlTerminar().then(ponerCerrarAlTerminar)
    void api.actualizaciones().then(ponerActualizaciones)
    void api.versionNueva().then(ponerVersionNueva)
    void api.noSalio().then(ponerNoSalio)
    void api.entrada().then((entrada) => usarEstado.setState({ entrada }))
    void api.esperaReinicio().then((esperaReinicio) => usarEstado.setState({ esperaReinicio }))
    void api.sinArmar().then(ponerSinArmar)
    void api.tema().then(ponerTema)
    void api
      .mascotas()
      .then((m) => usarEstado.getState().ponerMascotas(m))
      .catch(() => {})
    void api.consolas().then(ponerConsolas)
    void api.programasEncargos().then((programas) => usarEstado.setState({ programas }))
    void api
      .resumenEncargos()
      .then((encargos) => usarEstado.setState({ encargos }))
      .catch(() => {})
    const quitar = [
      api.alCambiarConsolas(ponerConsolas),
      api.alAbrirConsola(consolaAbierta),
      api.alCambiarProyectos(ponerLista),
      api.alCambiarTema(ponerTema),
      api.alCambiarMascotas((m) => usarEstado.getState().ponerMascotas(m)),
      api.alCambiarMotor(ponerMotor),
      api.alCambiarConversacion(aplicarCambio),
      api.alCambiarAjustesIa((ajustesIa) =>
        usarEstado.setState((s) => ({ preferencias: { ...s.preferencias, ajustesIa } })),
      ),
      api.alCambiarAvanceApagado((avanceApagado) =>
        usarEstado.setState((s) => ({ preferencias: { ...s.preferencias, avanceApagado } })),
      ),
      api.alCambiarProgramasEncargos((programas) => usarEstado.setState({ programas })),
      api.alCambiarEncargos((encargos) => usarEstado.setState({ encargos })),
      api.alCambiarPorEncargos((p) =>
        usarEstado.setState((s) => ({ preferencias: { ...s.preferencias, ...p } })),
      ),
      // Desde el celular se siguió otra conversación: la ventana la muestra, como al elegirla en el reloj (T-320).
      api.alElegirConversacion((c) => {
        const s = usarEstado.getState()
        s.cambiarVista(c.ruta, { enBlanco: false })
        s.ponerConversacion(c)
      }),
      api.alCambiarUso(ponerUso),
      api.alCambiarArranque(ponerArranque),
      api.alCambiarApagar(ponerApagar),
      api.alCambiarCerrarAlTerminar(ponerCerrarAlTerminar),
      api.alTerminarTrabajo(tocarSonido),
      api.alCambiarActualizaciones(ponerActualizaciones),
      api.alPedirCierre(ponerCierre),
      api.alCambiarVersionNueva(ponerVersionNueva),
      api.alCambiarNoSalio(ponerNoSalio),
      api.alCambiarEntrada((entrada) => usarEstado.setState({ entrada })),
      api.alCambiarEsperaReinicio((esperaReinicio) => usarEstado.setState({ esperaReinicio })),
      api.alCambiarSinArmar(ponerSinArmar),
    ]
    return () => {
      window.removeEventListener('beforeunload', guardarTodoYa)
      for (const q of quitar) q()
    }
  }, [
    ponerLista,
    ponerMotor,
    ponerPreferencias,
    aplicarCambio,
    ponerUso,
    ponerArranque,
    ponerApagar,
    ponerCerrarAlTerminar,
    ponerActualizaciones,
    ponerCierre,
    ponerVersionNueva,
    ponerNoSalio,
    ponerSinArmar,
    ponerTema,
    ponerEscritos,
    volverAlAbierto,
    ponerConsolas,
    consolaAbierta,
  ])
}

/** Ctrl+1 Proyectos, Ctrl+2 Skills, Ctrl+3 Ideas, Ctrl+4 Biblioteca (04-ux.md › Principios de interacción, D-111, D-236); Ctrl+, los Ajustes (AJ-W1); Ctrl+= y Ctrl+- el tamaño; Ctrl+ñ las consolas (I-10). */
function useAtajos() {
  const irA = usarEstado((s) => s.irA)
  const abrirAjustes = usarEstado((s) => s.abrirAjustes)
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey) return
      // Agrandar la letra (Defecto 17): la ventana no tiene menú, que es el que trae estos atajos. `+` llega con Shift.
      const paso = e.key === '=' || e.key === '+' ? 1 : e.key === '-' ? -1 : e.key === '0' ? 0 : null
      if (paso !== null) {
        e.preventDefault()
        void window.iridium.zoom(paso)
        return
      }
      if (e.shiftKey) return
      if (esAtajoConsolas(e)) {
        e.preventDefault()
        const s = usarEstado.getState()
        s.plegarConsolas(!s.panelConsolas)
        return
      }
      if (e.key === ',') {
        e.preventDefault()
        abrirAjustes()
        return
      }
      const s = SECCIONES.find((x) => x.atajo === e.key)
      if (!s || (s.soloConTienda && !usarEstado.getState().hayTienda)) return
      e.preventDefault()
      irA(s.id)
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [irA, abrirAjustes])
}

/**
 * Al cambiar de pantalla (un atajo, abrir un proyecto con Enter), el foco va a su título: el próximo Tab sigue desde
 * ahí y no desde las pestañas de arriba (Defecto 19). No se lo saca a un campo donde se está escribiendo.
 */
function useFocoAlCambiar(seccion: string, ruta: string | null) {
  const primera = useRef(true)
  // biome-ignore lint/correctness/useExhaustiveDependencies: corre cuando cambia la pantalla, no lee los valores.
  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    const enfocar = () => {
      // El título de la pantalla (en un proyecto, el de la sección a la vista: el h1 del proyecto es solo para el lector de pantalla, D-125); sin
      // él (Pendientes vacío), el primero que tenga.
      const raiz =
        document.querySelector('main .seccion-vista:not([hidden])') ?? document.querySelector('main')
      const titulo = raiz?.querySelector<HTMLElement>('h1') ?? raiz?.querySelector<HTMLElement>('h2')
      if (!titulo) return
      titulo.tabIndex = -1
      titulo.focus({ preventScroll: true })
    }
    const cuadro = requestAnimationFrame(() => {
      const activo = document.activeElement
      if (activo instanceof HTMLTextAreaElement || activo instanceof HTMLInputElement) return
      enfocar()
    })
    // La pantalla puede cambiar enseguida (Pendientes carga y se rearma): si el título se fue y el foco quedó en el
    // aire, va al nuevo. Solo el primer segundo; después lo mueve el usuario.
    const vigia = new MutationObserver(() => {
      if (document.activeElement === document.body) enfocar()
    })
    vigia.observe(document.body, { childList: true, subtree: true })
    const fin = setTimeout(() => vigia.disconnect(), 1000)
    return () => {
      cancelAnimationFrame(cuadro)
      clearTimeout(fin)
      vigia.disconnect()
    }
  }, [seccion, ruta])
}

/**
 * El acento elegido en Ajustes › Apariencia (Pulido, D-197): todo lo demás (el brillo, el fondo tenue) sale de `--acento`.
 * Con el tema propio prendido (T-75, D-298), sus tokens van después de los de Iridium y lo pisan; si elige el acento,
 * manda el suyo.
 */
function useApariencia() {
  const acento = usarEstado((s) => s.preferencias.acento)
  const prendido = usarEstado((s) => s.preferencias.temaPropio)
  const css = usarEstado((s) => s.tema?.css ?? '')
  const cambiaAcento = usarEstado((s) => s.tema?.cambiaAcento ?? false)
  useEffect(() => {
    const raiz = document.documentElement
    const conTema = prendido && css !== ''
    let estilo = document.getElementById(ID_TEMA)
    if (conTema) {
      if (!estilo) {
        estilo = document.createElement('style')
        estilo.id = ID_TEMA
      }
      // Siempre al final: después de los estilos de la app, aunque se sume uno.
      document.head.appendChild(estilo)
      estilo.textContent = css
      raiz.dataset.temaPropio = ''
    } else {
      estilo?.remove()
      delete raiz.dataset.temaPropio
    }
    if (conTema && cambiaAcento) raiz.style.removeProperty('--acento')
    else raiz.style.setProperty('--acento', `var(--acento-${acento})`)
  }, [acento, prendido, css, cambiaAcento])
}

const ID_TEMA = 'tema-propio'

export function App() {
  useConexion()
  useAtajos()
  useApariencia()
  const seccion = usarEstado((s) => s.seccion)
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const Vista = SECCIONES.find((s) => s.id === seccion)?.Vista
  useFocoAlCambiar(seccion, ruta)

  return (
    <>
      <Marco>{seccion === 'proyecto' ? <VistaProyecto /> : Vista ? <Vista /> : null}</Marco>
      <ImagenEnGrande />
      <CopiarRuta />
    </>
  )
}
