// Un texto corto de `trabajo.md` como se lee (T-312): la negrita, la cursiva, el código, los títulos y los enlaces, sin
// sus marcas. Los renglones quedan como están escritos. Para un documento entero está el HTML de Docs.
import { Fragment, type ReactNode } from 'react'
import { partesDe, type Tramo, tramosDe } from '../../compartido/notas'

function verTramo(t: Tramo, n: number): ReactNode {
  if (t.tipo === 'texto') return <Fragment key={n}>{t.texto}</Fragment>
  const adentro = t.adentro.map(verTramo)
  if (t.tipo === 'codigo') return <code key={n}>{adentro}</code>
  if (t.tipo === 'cursiva') return <em key={n}>{adentro}</em>
  return <strong key={n}>{adentro}</strong>
}

export function ConFormato({ texto }: { texto: string }) {
  return partesDe(texto).map((p, n) =>
    p.tipo === 'enlace' ? (
      <a
        // biome-ignore lint/suspicious/noArrayIndexKey: el texto se vuelve a partir entero cuando cambia.
        key={n}
        href={p.url}
        title={p.url}
        onClick={(e) => {
          e.preventDefault()
          window.open(p.url)
        }}
      >
        {p.texto ?? p.url}
      </a>
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: el texto se vuelve a partir entero cuando cambia.
      <Fragment key={n}>
        {p.texto.split('\n').map((linea, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: ídem.
          <Fragment key={i}>
            {i > 0 && '\n'}
            {tramosDe(linea).map(verTramo)}
          </Fragment>
        ))}
      </Fragment>
    ),
  )
}
