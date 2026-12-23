// Emparejar (maqueta `movil-emparejar`, D-297): la primera vez, el celular escanea el código de Ajustes › Celular o lo
// escribe. La dirección de la PC (la que se ve debajo del código) hace falta solo si la app no la encuentra sola en la
// Wi-Fi (T-209). Si no encuentra la PC, dice qué revisar y deja reintentar.

import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef, useState } from 'react'
import { nombreDelCelular } from '../celular'
import {
  emparejarBuscando,
  leerQr,
  normalizarCodigo,
  normalizarDireccion,
  type ResultadoEmparejar,
  type Vinculo,
} from '../cliente'
import { direccionesConocidas } from '../guardado'

type Motivo = Extract<ResultadoEmparejar, { tipo: 'no' }>['motivo']

const MENSAJES: Record<Motivo, { titulo: string; texto: string }> = {
  'sin-pc': {
    titulo: 'No encuentro tu PC',
    texto:
      'Revisa que la PC esté prendida con Iridium abierto y que los dos estén en la misma Wi-Fi. Si Windows preguntó si Iridium puede usar la red, elige Permitir. Si sigue sin aparecer, escribe la dirección que la PC muestra debajo del código.',
  },
  vencido: { titulo: 'El código venció', texto: 'En la PC, toca Emparejar un celular otra vez.' },
  equivocado: { titulo: 'El código no coincide', texto: 'Revísalo y vuelve a intentarlo.' },
  'sin-codigo': {
    titulo: 'La PC no está mostrando un código',
    texto: 'En la PC, abre Ajustes › Celular y toca Emparejar un celular.',
  },
  'ya-hay-celular': {
    titulo: 'La PC ya tiene un celular',
    texto: 'Para emparejar este, primero quita el otro en Ajustes › Celular.',
  },
  frenado: { titulo: 'Demasiados intentos', texto: 'Espera un minuto y vuelve a intentarlo.' },
}

export function Emparejar({
  hayCompartido,
  alEmparejar,
}: {
  /** Otra app compartió algo (AN-I17): espera a que haya una PC. */
  hayCompartido: boolean
  alEmparejar: (v: Vinculo) => void
}) {
  const [vista, setVista] = useState<'inicio' | 'escribir'>('inicio')
  const [codigo, setCodigo] = useState('')
  const [direccion, setDireccion] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [problema, setProblema] = useState<Motivo | null>(null)
  const [ultimo, setUltimo] = useState<{
    direcciones: string[]
    codigo: string
    certificado: string | null
  } | null>(null)
  const [puedeEscanear, setPuedeEscanear] = useState(true)
  const campoCodigo = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void direccionesConocidas().then((d) => {
      const primera = d[0]
      if (primera) setDireccion(primera.replace(/:47322$/, ''))
    })
  }, [])

  /** `certificado`: la huella del certificado de la PC, si vino en el QR (T-208). */
  const intentar = async (direcciones: string[], cod: string, certificado: string | null = null) => {
    setOcupado(true)
    setProblema(null)
    setUltimo({ direcciones, codigo: cod, certificado })
    try {
      const { nombre, modelo } = await nombreDelCelular()
      const r = await emparejarBuscando(direcciones, cod, nombre, modelo, certificado)
      if (r.tipo === 'ok') alEmparejar(r.vinculo)
      else setProblema(r.motivo)
    } finally {
      setOcupado(false)
    }
  }

  const escanear = async () => {
    setProblema(null)
    try {
      const { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint } = await import(
        '@capacitor/barcode-scanner'
      )
      const r = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
        scanInstructions: 'Apunta al código de Ajustes › Celular',
      })
      const qr = leerQr(r.ScanResult)
      if (!qr) {
        setProblema('equivocado')
        return
      }
      await intentar(qr.direcciones, qr.codigo, qr.certificado)
    } catch {
      // Sin cámara (o se canceló): queda escribirlo.
      setPuedeEscanear(false)
      setVista('escribir')
    }
  }

  const cod = normalizarCodigo(codigo).slice(0, 6)
  const dir = normalizarDireccion(direccion)
  // Vacía, la app busca la PC sola; escrita, tiene que parecer una dirección.
  const dirValida = direccion.trim() === '' || dir !== null
  const aviso = problema && (
    <div className="recuadro error" role="alert">
      <Icono nombre="error" />
      <div className="cuerpo-recuadro">
        <strong>{MENSAJES[problema].titulo}</strong>
        <span>{MENSAJES[problema].texto}</span>
        {problema === 'sin-pc' && ultimo && (
          <div className="acciones-recuadro">
            <button
              type="button"
              className="boton secundario chico"
              disabled={ocupado}
              onClick={() => void intentar(ultimo.direcciones, ultimo.codigo, ultimo.certificado)}
            >
              <Icono nombre="sync" />
              Reintentar
            </button>
          </div>
        )}
      </div>
    </div>
  )

  if (vista === 'inicio')
    return (
      <div className="pantalla">
        <div className="bienvenida">
          <span className="marca">
            <Icono nombre="celular" />
          </span>
          <h1>Empareja con tu PC</h1>
          <ol className="pasos-pc">
            <li>
              En la PC, abre <b>Iridium › Ajustes › Celular</b>
            </li>
            <li>
              Toca <b>Emparejar un celular</b>
            </li>
            <li>Escanea el código o escríbelo aquí</li>
          </ol>
          <p className="gris">El celular tiene que estar en la misma Wi-Fi que la PC.</p>
          {hayCompartido && <p>Lo que compartiste te espera: al emparejar, eliges en qué proyecto va.</p>}
          {aviso}
        </div>
        <div className="acciones-cel">
          {puedeEscanear && (
            <button
              type="button"
              className="boton principal"
              disabled={ocupado}
              onClick={() => void escanear()}
            >
              <Icono nombre="qr" />
              Escanear el código
            </button>
          )}
          <button type="button" className="boton sin-fondo" onClick={() => setVista('escribir')}>
            Escribir el código
          </button>
        </div>
      </div>
    )

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button
          type="button"
          className="boton solo-icono volver"
          aria-label="Volver"
          onClick={() => {
            setProblema(null)
            setVista('inicio')
          }}
        >
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">Escribir el código</h1>
      </header>
      <div className="cuerpo-cel">
        <div className="codigo-cel">
          <p>Las seis letras y números que muestra la PC.</p>
          {/* Seis casillas a la vista; escribe un solo campo encima, transparente. */}
          <label className="casillas-codigo">
            <input
              ref={campoCodigo}
              aria-label="Código"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              value={cod}
              maxLength={7}
              onChange={(e) => setCodigo(e.target.value)}
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={i === Math.min(cod.length, 5) ? 'foco' : undefined}>
                {cod[i] ?? ''}
              </span>
            ))}
          </label>
        </div>
        <label className="etiqueta-campo">
          La dirección de tu PC (si no la encuentra sola)
          <input
            className="campo"
            inputMode="decimal"
            placeholder="192.168.1.34"
            autoComplete="off"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </label>
        {aviso}
      </div>
      <div className="pie-cel">
        <button
          type="button"
          className="boton principal"
          disabled={ocupado || cod.length !== 6 || !dirValida}
          onClick={() => void intentar(dir ? [dir] : [], cod)}
        >
          {ocupado ? 'Emparejando…' : 'Emparejar'}
        </button>
      </div>
    </div>
  )
}
