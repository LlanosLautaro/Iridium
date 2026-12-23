// Spike S-16 (T-298): pasar una grabación larga a texto en la PC, sin nube, con el Electron de Iridium.
// Uso: ELECTRON_RUN_AS_NODE=1 electron main.cjs <carpeta de sherpa-onnx-node> <modelo> <silero_vad.onnx> <wav> <salida>
const fs = require('node:fs')
const path = require('node:path')
const [, , nodo, modelo, vadModelo, wav, salida] = process.argv
const sherpa = require(path.resolve(nodo))
const HZ = 16000
const JUNTAR = HZ * 25 // Lo hablado se junta hasta 25 s: en trozos de una frase, el modelo a veces cambia de idioma.

const t0 = Date.now()
const m = (n) => path.join(modelo, n)
const lector = new sherpa.OfflineRecognizer({
  featConfig: { sampleRate: HZ, featureDim: 80 },
  modelConfig: {
    transducer: { encoder: m('encoder.int8.onnx'), decoder: m('decoder.int8.onnx'), joiner: m('joiner.int8.onnx') },
    tokens: m('tokens.txt'),
    modelType: 'nemo_transducer',
    numThreads: 6,
    provider: 'cpu',
  },
})
const vad = new sherpa.Vad(
  {
    sileroVad: { model: vadModelo, threshold: 0.5, minSilenceDuration: 0.5, minSpeechDuration: 0.25, maxSpeechDuration: 25, windowSize: 512 },
    sampleRate: HZ,
    numThreads: 1,
  },
  60,
)
const t1 = Date.now()
const parrafos = []
let juntos = []
let largo = 0
function pasar() {
  if (!largo) return
  const todo = new Float32Array(largo)
  let en = 0
  for (const s of juntos) {
    todo.set(s, en)
    en += s.length
  }
  juntos = []
  largo = 0
  const s = lector.createStream()
  s.acceptWaveform({ samples: todo, sampleRate: HZ })
  lector.decode(s)
  parrafos.push(lector.getResult(s).text.trim())
}
function sacar() {
  while (!vad.isEmpty()) {
    // false: Electron no admite memoria de afuera (enableExternalBuffer).
    const { samples } = vad.front(false)
    vad.pop()
    if (largo + samples.length > JUNTAR) pasar()
    juntos.push(samples, new Float32Array(HZ / 2))
    largo += samples.length + HZ / 2
  }
}
// Se lee de a pedazos: una hora no entra entera en memoria.
const f = fs.openSync(wav, 'r')
const b = Buffer.alloc(1024)
let pos = 44
let leido = 0
while ((leido = fs.readSync(f, b, 0, 1024, pos)) === 1024) {
  pos += leido
  const x = new Float32Array(512)
  for (let i = 0; i < 512; i++) x[i] = b.readInt16LE(i * 2) / 32768
  vad.acceptWaveform(x)
  sacar()
}
vad.flush()
sacar()
pasar()
fs.writeFileSync(salida, parrafos.join('\n\n'))
console.log(
  JSON.stringify({
    electron: process.versions.electron ?? null,
    audio_s: Math.round(pos / 2 / HZ),
    carga_s: (t1 - t0) / 1000,
    pasar_s: (Date.now() - t1) / 1000,
    memoria_MB: Math.round(process.resourceUsage().maxRSS / 1024),
  }),
)
