// La app del celular (frente Android, AN-I1): sin emparejar, Emparejar; después, Proyectos y un proyecto. Lo último
// visto se muestra enseguida y se pide lo nuevo a la PC; abierta, escucha lo que cambia. Si la PC dice que este celular
// ya no está emparejado (lo quitaron en Ajustes › Celular), vuelve a Emparejar.
import type { ProyectoAbierto, ProyectoCelular, ProyectosCelular } from '@iridium/src/compartido/celular'
import { useCallback, useEffect, useRef, useState } from 'react'
import { escucharCambios, NoEmparejado, pedirProyecto, pedirProyectos, SinPc, type Vinculo } from './cliente'
import { guardarVinculo, guardarVisto, leerVinculo, leerVisto, olvidarVinculo } from './guardado'
import { Emparejar } from './pantallas/Emparejar'
import { Proyecto } from './pantallas/Proyecto'
import { Proyectos } from './pantallas/Proyectos'

type Estado = { tipo: 'arrancando' } | { tipo: 'emparejar' } | { tipo: 'emparejado'; vinculo: Vinculo }

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'arrancando' })
  const [proyectos, setProyectos] = useState<ProyectoCelular[] | null>(null)
  const [abierto, setAbierto] = useState<{ fila: ProyectoCelular; datos: ProyectoAbierto | null } | null>(
    null,
  )
  /** La hora de lo que se ve si la PC no responde (0 si no hay nada visto); null si respondió. */
  const [sinPc, setSinPc] = useState<number | null>(null)
  const [cargando, setCargando] = useState(false)
  const vinculo = estado.tipo === 'emparejado' ? estado.vinculo : null
  const abiertoId = useRef<string | null>(null)
  abiertoId.current = abierto?.fila.id ?? null

  useEffect(() => {
    void leerVinculo().then((v) => setEstado(v ? { tipo: 'emparejado', vinculo: v } : { tipo: 'emparejar' }))
  }, [])

  const quitado = useCallback(async () => {
    await olvidarVinculo()
    setProyectos(null)
    setAbierto(null)
    setSinPc(null)
    setEstado({ tipo: 'emparejar' })
  }, [])

  /** Pide a la PC lo que se ve (la lista y, si hay uno abierto, ese proyecto). */
  const actualizar = useCallback(
    async (v: Vinculo) => {
      setCargando(true)
      try {
        const r = await pedirProyectos(v)
        setProyectos(r.datos.proyectos)
        setSinPc(null)
        void guardarVisto<ProyectosCelular>('proyectos', r.datos)
        if (r.vinculo !== v) {
          await guardarVinculo(r.vinculo)
          setEstado({ tipo: 'emparejado', vinculo: r.vinculo })
        }
        const id = abiertoId.current
        if (id) {
          const p = await pedirProyecto(r.vinculo, id)
          setAbierto((a) => (a?.fila.id === id ? { fila: p.datos.proyecto, datos: p.datos } : a))
          void guardarVisto(`proyecto:${id}`, p.datos)
        }
      } catch (e) {
        if (e instanceof NoEmparejado) await quitado()
        else if (e instanceof SinPc) {
          const visto = await leerVisto<ProyectosCelular>('proyectos')
          setSinPc(visto?.hora ?? 0)
        } else setSinPc(0)
      } finally {
        setCargando(false)
      }
    },
    [quitado],
  )

  // Al emparejar o abrir la app: lo último visto enseguida, lo nuevo de la PC y, mientras esté abierta, sus cambios.
  const ultimoVinculo = useRef(vinculo)
  ultimoVinculo.current = vinculo
  const clave = vinculo?.clave ?? null
  useEffect(() => {
    const vinculo = ultimoVinculo.current
    if (!clave || !vinculo) return
    let vivo = true
    void leerVisto<ProyectosCelular>('proyectos').then((v) => {
      if (vivo && v) setProyectos((p) => p ?? v.datos.proyectos)
    })
    void actualizar(vinculo)
    const dejar = escucharCambios(
      vinculo,
      () => void actualizar(vinculo),
      () => void quitado(),
    )
    // Al volver a la app (el celular la tenía en segundo plano), se pide lo nuevo.
    const alVolver = () => document.visibilityState === 'visible' && void actualizar(vinculo)
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      vivo = false
      dejar()
      document.removeEventListener('visibilitychange', alVolver)
    }
    // Solo al cambiar la clave: un cambio de dirección no vuelve a abrir la escucha.
  }, [clave, actualizar, quitado])

  // El botón Atrás de Android: abrir un proyecto suma un paso a la historia, y Atrás lo cierra.
  useEffect(() => {
    const atras = () => setAbierto(null)
    window.addEventListener('popstate', atras)
    return () => window.removeEventListener('popstate', atras)
  }, [])

  const abrir = async (fila: ProyectoCelular) => {
    if (!vinculo) return
    history.pushState({ proyecto: fila.id }, '')
    const visto = await leerVisto<ProyectoAbierto>(`proyecto:${fila.id}`)
    setAbierto({ fila, datos: visto?.datos ?? null })
    setCargando(true)
    try {
      const p = await pedirProyecto(vinculo, fila.id)
      setAbierto((a) => (a?.fila.id === fila.id ? { fila: p.datos.proyecto, datos: p.datos } : a))
      setSinPc(null)
      void guardarVisto(`proyecto:${fila.id}`, p.datos)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else setSinPc(visto?.hora ?? 0)
    } finally {
      setCargando(false)
    }
  }

  if (estado.tipo === 'arrancando') return null
  if (estado.tipo === 'emparejar')
    return (
      <Emparejar
        alEmparejar={(v) => {
          void guardarVinculo(v).then(() => setEstado({ tipo: 'emparejado', vinculo: v }))
        }}
      />
    )
  if (abierto)
    return (
      <Proyecto
        fila={abierto.fila}
        abierto={abierto.datos}
        sinPc={sinPc}
        cargando={cargando}
        alVolver={() => history.back()}
        alReintentar={() => vinculo && void actualizar(vinculo)}
      />
    )
  return (
    <Proyectos
      proyectos={proyectos}
      sinPc={sinPc}
      cargando={cargando}
      alAbrir={(p) => void abrir(p)}
      alReintentar={() => vinculo && void actualizar(vinculo)}
    />
  )
}
