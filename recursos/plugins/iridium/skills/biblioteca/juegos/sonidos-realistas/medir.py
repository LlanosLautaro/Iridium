"""Mide sonidos sin oírlos y arma una página para que el usuario elija de oído.

  python medir.py medir CARPETA_O_ARCHIVOS...           una línea por sonido, con sus avisos
  python medir.py pagina SALIDA.html OPCION OPCION...   una página con A, B, C… al mismo volumen
      [--titulo "El disparo del fusil"] [--cada 0.55]   una opción es un archivo, o una carpeta de tomas
                                                        que se tocan mezcladas, una cada tantos segundos
  python medir.py mezcla GRABACION.wav                  volumen de una partida grabada y de sus momentos

Necesita Python 3.10 o más y: pip install numpy imageio-ffmpeg (corre entero en la PC).
Los avisos son para ir a mirar, no un veredicto: si suena bien lo dice una persona.
"""
import base64, html, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import imageio_ffmpeg
import numpy as np

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
TIPOS = {".wav", ".ogg", ".flac", ".mp3", ".aif", ".aiff", ".opus", ".m4a"}


def ffmpeg(*args, entrada=None):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostdin", *args], input=entrada, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode("utf8", "replace").strip().splitlines()[-1])
    return r.stdout, r.stderr.decode("utf8", "replace")


def db(x):
    return 20 * np.log10(max(float(x), 1e-9))


def leer(ruta):
    """Las muestras (tiempo x canales) y su frecuencia, sin convertir (con más de dos canales, pasadas a dos)."""
    crudo, texto = ffmpeg("-i", str(ruta), "-map", "0:a:0", "-f", "f32le", "-")
    fs, forma = re.search(r"Audio:.*?(\d+) Hz, (\w+)", texto).groups()
    canales = {"mono": 1, "stereo": 2}.get(forma)
    if not canales:
        crudo, _ = ffmpeg("-i", str(ruta), "-map", "0:a:0", "-ac", "2", "-f", "f32le", "-")
    return np.frombuffer(crudo, "<f4").reshape(-1, canales or 2), int(fs)


def volumenes(ruta):
    """Volumen percibido (LUFS) de cada 0,4 s y pico real; con silencio al final, para que valga en sonidos cortos.
    Uno mono cuenta por los dos parlantes, que es como se oye."""
    salida, texto = ffmpeg(
        "-i", str(ruta), "-af",
        "apad=pad_dur=1,ebur128=metadata=1:peak=true:dualmono=true,ametadata=print:key=lavfi.r128.M:file=-", "-f", "null", "-")
    m = [float(x) for x in re.findall(rb"r128\.M=(-?[\d.]+)", salida)]
    resumen = texto[texto.rfind("Summary:"):]
    entero = re.search(r"I:\s+(-?[\d.]+) LUFS", resumen)
    pico = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", resumen)
    return np.array(m or [-120.0]), float(entero[1]) if entero else -70.0, float(pico[1]) if pico else -120.0


def ventanas(x, n):
    n = max(1, n)
    k = len(x) // n
    return np.sqrt((x[: k * n].reshape(k, n) ** 2).mean(1)) if k else np.array([np.sqrt((x**2).mean())])


def medir(ruta):
    x, fs = leer(ruta)
    if not len(x) or np.abs(x).max() < 1e-6:
        return {"ruta": ruta, "error": "está en silencio"}
    pico = float(np.abs(x).max())
    mono = x.mean(1)
    if np.abs(mono).max() < 1e-6:  # los dos canales se anulan entre sí
        return {"ruta": ruta, "error": "en mono desaparece: un canal es el otro dado vuelta"}
    m, _, pico_real = volumenes(ruta)
    avisos = []

    # Recorte: la onda queda plana arriba varias muestras seguidas.
    planas = 0
    for c in x.T:
        tope = np.abs(c) >= pico * 0.99997
        cambios = np.flatnonzero(np.diff(np.r_[0, tope.astype(int), 0]))
        planas += int(((cambios[1::2] - cambios[::2]) >= 4).sum())
    if planas >= 2:
        avisos.append(f"recortado ({planas} veces)")

    # Demora: silencio antes de que empiece. Se siente como un botón lento.
    fuerte = np.abs(x).max(1)
    demora = 1000 * int(np.argmax(fuerte >= pico * 0.03)) / fs
    if demora > 20:
        avisos.append(f"empieza {demora:.0f} ms tarde")

    # Un ambiente (viento, lluvia) suena parejo de punta a punta: no tiene final, fondo ni golpes que mirar.
    v = ventanas(mono, fs // 20)
    continuo = len(x) > fs * 3 and db(np.median(v)) > db(v.max()) - 20

    # Final cortado: todavía sonaba cuando se terminó el archivo.
    final = db(np.sqrt((x[-max(1, fs // 100):] ** 2).mean())) - db(pico)
    if final > -45 and not continuo:
        avisos.append(f"final cortado ({final:.0f} dB)")

    # Fondo: el rato más callado contra el más fuerte.
    fondo = db(v.min()) - db(v.max()) if len(v) >= 6 else None
    if fondo is not None and fondo > -25 and not continuo:
        avisos.append(f"fondo alto ({fondo:.0f} dB)")

    # Hasta dónde llegan los agudos: un tope bajo delata un original muy comprimido.
    n = 4096
    trozo = mono if len(mono) >= n else np.pad(mono, (0, n - len(mono)))
    cuadros = np.lib.stride_tricks.sliding_window_view(trozo, n)[:: n // 2]
    esp = (np.abs(np.fft.rfft(cuadros * np.hanning(n), axis=1)) ** 2).mean(0)
    agudos = np.flatnonzero(esp > esp.max() * 1e-7)[-1] * fs / n / 1000
    if fs < 44100 or agudos < 12:
        avisos.append(f"pocos agudos (hasta {agudos:.0f} kHz)")

    # Cuántos golpes trae: un archivo con varios pasos hay que separarlo.
    e = ventanas(mono, fs // 100)
    golpes, valle, ultimo = 0, True, -99
    for i, a in enumerate(e):
        if valle and a > e.max() * 0.25 and i - ultimo >= 25:
            golpes, valle, ultimo = golpes + 1, False, i
        elif a < e.max() * 0.08:
            valle = True
    if golpes > 1 and not continuo:
        avisos.append(f"trae {golpes} golpes")

    # La huella: el primer segundo hasta 3 kHz, para encontrar tomas repetidas.
    huella = np.fft.rfft(mono[:fs], 2 * fs)[:6000]
    return {"ruta": ruta, "seg": len(x) / fs, "fs": fs, "canales": x.shape[1], "volumen": float(m.max()),
            "pico": pico_real, "agudos": agudos, "avisos": avisos, "huella": huella / np.linalg.norm(huella)}


def parecido(a, b):
    """1 = la misma toma (aunque esté corrida o a otro volumen); tomas distintas suelen quedar lejos de 1."""
    n = 32768
    return float(np.abs(np.fft.irfft(a * np.conj(b), n)).max() * n / 2)


def juntar(rutas):
    r = []
    for p in map(Path, rutas):
        if not p.exists():
            sys.exit(f"No existe: {p}")
        r += sorted(q for q in p.rglob("*") if q.suffix.lower() in TIPOS) if p.is_dir() else [p]
    return r or sys.exit("No hay sonidos ahí.")


def intentar(ruta):
    try:
        return medir(ruta)
    except Exception as e:  # un archivo roto no frena a los demás
        return {"ruta": ruta, "error": str(e)}


def orden_medir(rutas):
    with ThreadPoolExecutor(4) as grupo:
        todo = list(grupo.map(intentar, juntar(rutas)))
    print("  LUFS   pico   seg  kHz can agudos  archivo")
    for d in todo:
        if "error" in d:
            print(f"  NO SIRVE: {d['error']}  {d['ruta']}")
            continue
        print(f"{d['volumen']:6.1f} {d['pico']:6.1f} {d['seg']:5.2f} {d['fs'] / 1000:4.0f} {d['canales']:3d} "
              f"{d['agudos']:6.0f}  {d['ruta'].name}" + (f"  ! {'; '.join(d['avisos'])}" if d["avisos"] else ""))
    bien = [d for d in todo if "error" not in d]
    if len(bien) > 1:
        v = np.array([d["volumen"] for d in bien])
        print(f"\nVolumen: de {v.min():.1f} a {v.max():.1f} LUFS ({v.max() - v.min():.1f} dB de diferencia).")
    if len(bien) > 300:
        print("Más de 300 sonidos: las tomas repetidas se buscan carpeta por carpeta.")
        return
    for i, a in enumerate(bien):
        for b in bien[i + 1:]:
            p = parecido(a["huella"], b["huella"])
            if p > 0.95:
                print(f"Es la misma toma ({p:.2f}): {a['ruta'].name} y {b['ruta'].name}")


def orden_mezcla(rutas):
    m, entero, pico = volumenes(rutas[0])
    oidos = m[m > -70]
    if not len(oidos):
        sys.exit("La grabación está en silencio.")
    print(f"Volumen de toda la grabación: {entero:.1f} LUFS · pico real: {pico:.1f} dBTP")
    print(f"Momentos callados (10 % más bajo): {np.percentile(oidos, 10):.1f} · fuertes (1 % más alto): "
          f"{np.percentile(oidos, 99):.1f} · entre los dos: {np.percentile(oidos, 99) - np.percentile(oidos, 10):.0f} dB")
    if pico > -1:
        print("! El pico pasa de -1 dBTP: puede distorsionar en algunos parlantes.")


def orden_pagina(args):
    cada, titulo = 0.55, "Elegir de oído"
    libres = []
    while args:
        a = args.pop(0)
        if a == "--cada":
            cada = float(args.pop(0))
        elif a == "--titulo":
            titulo = args.pop(0)
        else:
            libres.append(a)
    if len(libres) < 3:
        sys.exit("Hace falta la página de salida y por lo menos dos opciones.")
    if Path(libres[0]).suffix.lower() != ".html":
        sys.exit("Lo primero es la página de salida, un .html (así no se pisa un sonido).")
    grupos = [juntar([o]) for o in libres[1:]]
    # Todas al mismo volumen percibido, sin pasar de -1 dB: si no, siempre gana la más fuerte.
    datos = [[(float(m.max()), p) for m, _, p in map(volumenes, g)] for g in grupos]
    medio = [sum(v for v, _ in d) / len(d) for d in datos]
    meta = min(v - max(p for _, p in d) - 1 for v, d in zip(medio, datos))
    opciones = []
    for g, v in zip(grupos, medio):
        sonidos = []
        for r in g:
            crudo, _ = ffmpeg("-i", str(r), "-af", f"volume={meta - v:.2f}dB", "-c:a", "pcm_s16le", "-f", "wav", "-")
            sonidos.append(base64.b64encode(crudo).decode())
        opciones.append(sonidos)
    filas = "".join(
        f'<li><button data-i="{i}">Escuchar {chr(65 + i)}</button> '
        f'<details><summary>Cuál es</summary>{html.escape(o)}</details></li>'
        for i, o in enumerate(libres[1:]))
    Path(libres[0]).write_text(PAGINA.replace("@TITULO@", html.escape(titulo)).replace("@FILAS@", filas)
                               .replace("@CADA@", str(cada)).replace("@SONIDOS@", json.dumps(opciones)), "utf8")
    print(f"{libres[0]}: {len(opciones)} opciones, todas a {meta:.1f} LUFS.")


PAGINA = """<!doctype html><html lang="es"><meta charset="utf-8"><title>@TITULO@</title>
<style>body{background:#101214;color:#e8eaec;font:18px/1.5 system-ui;max-width:42rem;margin:3rem auto;padding:0 1rem}
li{display:flex;gap:1rem;align-items:center;margin:1rem 0}button{font:inherit;padding:.6rem 1.2rem;cursor:pointer}
button[aria-pressed=true]{outline:3px solid #7fb4ff}ul{padding:0}</style>
<h1>@TITULO@</h1><p>Con auriculares, si puedes. Todas suenan al mismo volumen: elige por cómo suenan. Tocar de nuevo la corta.</p>
<ul>@FILAS@</ul><script>
const sonidos=@SONIDOS@,cada=@CADA@,ctx=new AudioContext();let activos=[],boton=null,fin=0
const listos=sonidos.map(g=>Promise.all(g.map(s=>ctx.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer))))
function parar(){clearTimeout(fin);activos.forEach(a=>a.stop());activos=[];boton?.setAttribute('aria-pressed','false');boton=null}
document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const era=boton===b;parar();if(era)return
boton=b;b.setAttribute('aria-pressed','true');await ctx.resume();const g=await listos[b.dataset.i];if(boton!==b)return
let antes=-1,t=ctx.currentTime+.05,ultimo=0;for(let n=0;n<(g.length>1?12:1);n++){let i;do i=Math.floor(Math.random()*g.length);while(g.length>1&&i===antes)
antes=i;const a=ctx.createBufferSource();a.buffer=g[i];a.connect(ctx.destination);a.start(t+n*cada);activos.push(a);ultimo=Math.max(ultimo,n*cada+g[i].duration)}
fin=setTimeout(parar,ultimo*1000+100)})
</script></html>"""

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    ordenes = {"medir": orden_medir, "mezcla": orden_mezcla, "pagina": orden_pagina}
    if len(sys.argv) < 3 or sys.argv[1] not in ordenes:
        sys.exit(__doc__)
    ordenes[sys.argv[1]](sys.argv[2:])
