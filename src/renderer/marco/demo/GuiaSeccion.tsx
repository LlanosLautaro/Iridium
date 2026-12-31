// La guía de una sección (frente Demo, T-216, D-364; `modulos/demo/ux.md` › Las guías de cada sección): el mismo
// globo de la demo (PZ-18), de uno a cuatro pasos, sobre un proyecto de la persona. No escribe ni manda nada: se lee y
// se sigue con Continuar; el último dice Terminar. Al entrar a cada paso abre donde se mira (la sección del proyecto,
// una del inicio o la pestaña de Ajustes). Lo que se nombra lleva el borde punteado; Continuar, la bolita. Al terminar
// o salir, la persona queda donde está. Con la sección vacía (sin maquetas, sin novedades, sin scripts), un globo solo.
import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { guiaDe, type PasoGuia, pasosDe } from '../../../compartido/guias'
import { usarEstado } from '../../estado'
import { usarDemo } from './estadoDemo'
import { ConNegrita, Resalte, ubicarGlobo, useMedida, useTapado } from './GuiaDemo'

/** Cuánto se espera a que la sección muestre lo suyo antes de decidir que está vacía. */
const ESPERA_VACIA_MS = 2000

const mismaRutaTexto = (a: string | undefined, b: string | null) =>
  !!a && !!b && a.replaceAll('\\', '/').toLowerCase() === b.replaceAll('\\', '/').toLowerCase()

/** Los elementos de una marca; la tarjeta, solo la del proyecto de la guía. */
function conMarca(marca: string, ruta: string | null): HTMLElement[] {
  const todos = [...document.querySelectorAll<HTMLElement>(`[data-demo="${marca}"]`)]
  return marca === 'tarjeta' ? todos.filter((el) => mismaRutaTexto(el.dataset.ruta, ruta)) : todos
}

/** La primera marca del paso que está a la vista. */
export function buscarMarcaGuia(paso: PasoGuia, ruta: string | null): HTMLElement | null {
  for (const marca of paso.marcas)
    for (const el of conMarca(marca, ruta)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) return el
    }
  return null
}

export function GuiaSeccion() {
  const guia = usarDemo((s) => s.guia)
  const pasoGuia = usarDemo((s) => s.pasoGuia)
  const guiaVacia = usarDemo((s) => s.guiaVacia)
  const salirGuia = usarDemo((s) => s.salirGuia)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const irASeccion = usarEstado((s) => s.irASeccion)
  const irA = usarEstado((s) => s.irA)
  const abrirAjustes = usarEstado((s) => s.abrirAjustes)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const def = guia ? guiaDe(guia.id) : null
  const pasos = def && guia ? pasosDe(def, guia.vacia === true) : []
  const n = guia?.paso ?? 0
  const paso = pasos[n - 1] ?? null
  const ruta = guia?.ruta ?? null
  // Una guía que puede estar vacía espera a saberlo antes de mostrar el primer globo.
  const decidiendo = !!def?.vacia && guia?.vacia === null

  // Al entrar a cada paso, abrir donde se mira.
  const donde = paso?.donde
  const clave = donde ? JSON.stringify(donde) : ''
  // Dos pasos seguidos en la misma sección no la vuelven a abrir: se redibujaría y el globo perdería lo que señala.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` resume `donde`; se abre una vez por lugar.
  useEffect(() => {
    if (!donde) return
    if (donde.tipo === 'ajustes') {
      abrirAjustes(donde.pestana)
      return
    }
    cerrarAjustes()
    if (donde.tipo === 'inicio') irA(donde.seccion)
    else if (ruta) {
      abrirProyecto(ruta)
      if (donde.seccion) irASeccion(ruta, donde.seccion)
    }
  }, [clave, ruta])

  // ¿La sección está vacía? Con la sección abierta, si no aparece la marca del segundo paso.
  useEffect(() => {
    if (!def?.vacia || !guia || guia.vacia !== null) return
    const segundo = def.pasos[1]
    if (!segundo) return
    let desde = Date.now()
    const reloj = setInterval(() => {
      // Todavía cargando (la Tienda lee de internet): no se sabe si está vacía.
      if (document.querySelector('[data-guia-espera]')) {
        desde = Date.now()
        return
      }
      const hay = segundo.marcas.some((m) => conMarca(m, ruta).length > 0)
      if (hay) guiaVacia(false)
      else if (Date.now() - desde >= ESPERA_VACIA_MS) guiaVacia(true)
      if (hay || Date.now() - desde >= ESPERA_VACIA_MS) clearInterval(reloj)
    }, 120)
    return () => clearInterval(reloj)
  }, [def, guia, ruta, guiaVacia])

  const buscar = useCallback(() => (paso ? buscarMarcaGuia(paso, ruta) : null), [paso, ruta])
  const enMarcha = paso !== null && !decidiendo
  // Lo que señala el paso puede estar más abajo en su lista: se trae a la vista al entrar.
  useEffect(() => {
    if (!enMarcha || !paso) return
    const primero = paso.marcas
      .flatMap((m) => conMarca(m, ruta))
      .find((e) => e.getBoundingClientRect().height > 0)
    primero?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [enMarcha, paso, ruta])
  const tapado = useTapado(buscar, enMarcha)
  const activo = enMarcha && !tapado
  const { el, r } = useMedida(buscar, activo)
  const globo = useRef<HTMLElement>(null)
  const [alto, setAlto] = useState(140)
  useLayoutEffect(() => {
    const h = globo.current?.offsetHeight
    if (h && h !== alto) setAlto(h)
  })
  // Lo que se nombra, punteado; lo que aparece al pasar el mouse (Mandar a la IA), a la vista mientras se señala.
  const suave = paso?.suave === true
  useEffect(() => {
    if (!el) return
    const acciones = el.closest('.acciones')
    if (suave) el.classList.add('senalado-suave')
    acciones?.classList.add('siempre')
    return () => {
      el.classList.remove('senalado-suave')
      acciones?.classList.remove('siempre')
    }
  }, [el, suave])
  const boton = useRef<HTMLButtonElement>(null)
  const botonMedido = useMedida(
    useCallback(() => boton.current, []),
    activo,
  )

  if (!guia || !def || !paso || !activo) return null
  const total = pasos.length
  const ultimo = n >= total
  const lugar = r ? ubicarGlobo(r, alto, paso.lados) : null
  const estilo = (
    lugar
      ? {
          left: lugar.left,
          top: lugar.top,
          [lugar.punta === 'izquierda' || lugar.punta === 'derecha' ? '--punta-y' : '--punta-x']:
            `${lugar.puntaEn}px`,
        }
      : { right: 24, bottom: 48 }
  ) as CSSProperties
  const terminar = () => {
    void window.iridium.demoGuiaVista(def.id)
    salirGuia()
  }
  return (
    <>
      <section
        ref={globo}
        className={el?.closest('.velo') ? 'globo-guia sobre-ventana' : 'globo-guia'}
        data-punta={lugar?.punta ?? undefined}
        data-guia={def.id}
        data-guia-paso={n}
        data-guia-ubicado={lugar ? 'si' : 'esquina'}
        style={estilo}
        aria-label={`Guía de ${def.nombre}, paso ${n} de ${total}`}
      >
        <div className="cab-globo">
          <b>Guía · {def.corto ?? def.nombre}</b> · {n} de {total}
          <span className="puntos-pasos" aria-hidden="true">
            {pasos.map((p, i) => (
              <i key={p.accion} className={i + 1 < n ? 'hecho' : i + 1 === n ? 'ahora' : undefined} />
            ))}
          </span>
        </div>
        <p>
          <ConNegrita texto={paso.accion} />
        </p>
        <p>
          <ConNegrita texto={paso.detalle} />
        </p>
        <div className="pie-globo">
          <button type="button" className="boton sin-fondo chico" onClick={salirGuia}>
            Salir de la guía
          </button>
          <span className="derecha">
            <button
              ref={boton}
              type="button"
              className="boton principal chico"
              data-demo={ultimo ? 'terminar-guia' : 'continuar-guia'}
              onClick={() => (ultimo ? terminar() : pasoGuia(n + 1))}
            >
              {ultimo ? 'Terminar' : 'Continuar'}
            </button>
          </span>
        </div>
      </section>
      {/* Después del globo: sobre una ventana van a la misma altura y la bolita queda encima. */}
      {botonMedido.el && botonMedido.r && <Resalte el={botonMedido.el} r={botonMedido.r} />}
    </>
  )
}
