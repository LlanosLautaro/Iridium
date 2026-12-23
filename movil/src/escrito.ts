// Lo escrito y no mandado en un campo (una idea, el chat de un proyecto): queda guardado en el celular.
import { useEffect, useState } from 'react'
import { guardarEscrito, leerEscrito } from './guardado'

/** Un campo que guarda en el celular lo que se escribe; `null`, todavía no se tocó. */
export function useEscrito(clave: string): [string | null, (t: string | null) => void] {
  const [escrito, setEscrito] = useState<string | null>(null)
  useEffect(() => {
    let vivo = true
    void leerEscrito(clave).then((t) => {
      if (vivo && t) setEscrito((x) => x ?? t)
    })
    return () => {
      vivo = false
    }
  }, [clave])
  return [
    escrito,
    (t) => {
      setEscrito(t)
      void guardarEscrito(clave, t ?? '')
    },
  ]
}
