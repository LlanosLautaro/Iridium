"""Mira un tiro o un golpe cuadro por cuadro, para una IA que no puede sentir el juego en movimiento.

  python cuadros.py tira VIDEO SALIDA.png [--en 2.35] [--antes 60] [--despues 500] [--cuantos 12]
      una imagen con los cuadros de alrededor del tiro, cada uno con sus milisegundos. Sin --en, toma el
      sonido más brusco del video; con --en, ese segundo.
  python cuadros.py tiempos VIDEO [--en 2.35] [--hasta 1000]
      cuándo cambia la imagen y cuándo arranca el sonido, cuánto se llevan y cuánto tarda en calmarse
  python cuadros.py destellos VIDEO
      el segundo con más destellos de pantalla grande (más de tres por segundo puede hacer daño)

Necesita Python 3.10 o más y: pip install numpy pillow imageio-ffmpeg (corre entero en la PC).
El video, de hasta un minuto y a 60 cuadros o más, con su sonido. Dice qué pasó y cuándo; si se siente bien
lo dice una persona jugando.
"""
import argparse, re, subprocess, sys

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FS = 48000
CHICO = (160, 90)


def ffmpeg(*args):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostdin", *args], capture_output=True)
    return r.returncode, r.stdout, r.stderr.decode("utf8", "replace")


def datos(video):
    """Cuadros por segundo, duración y si tiene sonido."""
    _, _, t = ffmpeg("-i", video)
    fps = re.search(r"Video:.*?([\d.]+) fps", t)
    dura = re.search(r"Duration: (\d+):(\d+):([\d.]+)", t)
    if not fps or not dura:
        sys.exit(f"No pude abrir el video: {t.strip().splitlines()[-1]}")
    h, m, s = dura.groups()
    return float(fps[1]), int(h) * 3600 + int(m) * 60 + float(s), "Audio:" in t


def grises(video, fps, desde, largo):
    """Los cuadros en chico y en gris, de 0 a 1."""
    an, al = CHICO
    error, crudo, t = ffmpeg("-ss", f"{desde:.4f}", "-t", f"{largo:.4f}", "-i", video, "-an",
                             "-vf", f"fps={fps},scale={an}:{al}", "-pix_fmt", "gray", "-f", "rawvideo", "-")
    if error:
        sys.exit(t.strip().splitlines()[-1])
    return np.frombuffer(crudo, np.uint8).reshape(-1, al, an).astype(np.float32) / 255


def sonido(video, desde, largo):
    """El volumen de cada milisegundo."""
    error, crudo, _ = ffmpeg("-ss", f"{desde:.4f}", "-t", f"{largo:.4f}", "-i", video, "-vn", "-ac", "1",
                             "-ar", str(FS), "-f", "f32le", "-")
    x = np.frombuffer(crudo, "<f4") if not error else np.zeros(0, np.float32)
    n = FS // 1000
    x = x[: len(x) // n * n].reshape(-1, n)
    return np.sqrt((x**2).mean(1)) if len(x) else np.zeros(1)


def arranque(v):
    """El milisegundo donde el sonido sube de golpe: el mayor salto contra los 50 ms de antes."""
    if len(v) < 60 or v.max() < 1e-3:
        return None
    suma = np.concatenate([[0], np.cumsum(v)])
    antes = (suma[50:-1] - suma[:-51]) / 50
    salto = v[50:] - antes
    pico = int(np.argmax(salto)) + 50
    piso = antes[pico - 50]
    i = pico  # del pico, para atrás hasta donde empezó a subir
    while i > 0 and v[i - 1] > piso + (v[pico] - piso) * 0.1:
        i -= 1
    return i


def momento(video, dura, hay, en):
    if en is not None:
        return en
    a = arranque(sonido(video, 0, dura)) if hay else None
    if a is None:
        sys.exit("No encuentro un sonido brusco: di el segundo del tiro con --en.")
    return a / 1000


def orden_tira(o):
    fps, dura, hay = datos(o.video)
    en = momento(o.video, dura, hay, o.en)
    desde = max(0.0, en - o.antes / 1000)
    largo = min(dura - desde, (o.antes + o.despues) / 1000)
    total = max(1, int(largo * fps))
    # Dos de antes y el resto después, más juntos cerca del tiro, que es donde pasa casi todo.
    tiro = min(total - 1, int((en - desde) * fps + 0.5))
    despues = max(2, o.cuantos - 2)
    elegidos = sorted({max(0, tiro - 2), max(0, tiro - 1)} | {
        tiro + max(i, int((total - 1 - tiro) * (i / (despues - 1)) ** 1.8)) for i in range(despues)})
    an, al = 480, 270
    error, crudo, t = ffmpeg("-ss", f"{desde:.4f}", "-t", f"{largo:.4f}", "-i", o.video, "-an", "-vf",
                             f"fps={fps},scale={an}:{al}:force_original_aspect_ratio=decrease,pad={an}:{al}:-1:-1",
                             "-pix_fmt", "rgb24", "-f", "rawvideo", "-")
    if error:
        sys.exit(t.strip().splitlines()[-1])
    cuadros = np.frombuffer(crudo, np.uint8).reshape(-1, al, an, 3)
    elegidos = [i for i in elegidos if i < len(cuadros)]  # al final del video puede faltar alguno
    col = 4
    hoja = Image.new("RGB", (col * an, -(-len(elegidos) // col) * al))
    dibujo, letra = ImageDraw.Draw(hoja), ImageFont.load_default(22)
    for n, i in enumerate(elegidos):
        x, y = n % col * an, n // col * al
        hoja.paste(Image.fromarray(cuadros[i]), (x, y))
        dibujo.text((x + 8, y + 6), f"{(desde + i / fps - en) * 1000:+.0f} ms", font=letra, fill="white",
                    stroke_width=3, stroke_fill="black")
    hoja.save(o.salida)
    print(f"{o.salida}: {len(elegidos)} cuadros alrededor del segundo {en:.3f} ({fps:g} cuadros por segundo)")


def orden_tiempos(o):
    fps, dura, hay = datos(o.video)
    en = momento(o.video, dura, hay, o.en)
    desde = max(0.0, en - 0.3)
    largo = min(dura - desde, 0.3 + o.hasta / 1000)
    g = grises(o.video, fps, desde, largo)
    if len(g) < 5:
        sys.exit("Hay muy pocos cuadros alrededor de ese momento.")
    cambio = np.abs(np.diff(g, axis=0)).mean((1, 2))
    ms = (desde + np.arange(1, len(g)) / fps - en) * 1000
    quieto = np.median(cambio[: max(2, int(0.15 * fps))])
    corte = max(quieto * 3, quieto + 0.004)
    movido = np.flatnonzero(cambio > corte)
    print(f"Momento tomado: segundo {en:.3f} · un cuadro dura {1000 / fps:.1f} ms")
    if not len(movido):
        print("La imagen casi no cambia: o no se ve nada al tirar, o el momento es otro (--en).")
        return
    pico = int(np.argmax(cambio))
    print(f"La imagen empieza a cambiar: {ms[movido[0]]:+.0f} ms · cambia más: {ms[pico]:+.0f} ms")
    if movido[-1] == len(cambio) - 1:
        print(f"Sigue moviéndose después de {ms[-1]:.0f} ms (puede ser el jugador, no el tiro)")
    else:
        print(f"Se calma: {ms[movido[-1]]:+.0f} ms")
    a = arranque(sonido(o.video, desde, largo)) if hay else None
    if a is None:
        print("Sin un sonido brusco en ese rato.")
        return
    a = (desde - en) * 1000 + a
    dif = a - ms[movido[0]]
    cuanto = "a la vez que la imagen" if abs(dif) < 1000 / fps else f"{abs(dif):.0f} ms {'después' if dif > 0 else 'antes'} que la imagen"
    print(f"El sonido arranca: {round(a) + 0:+d} ms, {cuanto}")
    if abs(dif) > 2000 / fps:
        print("  ! Más de dos cuadros de diferencia: de cerca se nota; de lejos está bien que el sonido llegue tarde")


def orden_destellos(o):
    fps, dura, _ = datos(o.video)
    g = grises(o.video, fps, 0, min(dura, 60))
    luz = np.where(g <= 0.04045, g / 12.92, ((g + 0.055) / 1.055) ** 2.4)
    # Un destello es una subida y una bajada de 10 % de luz, con lo oscuro por debajo de 0,8, en un quinto de la
    # pantalla (guía 118 de Xbox). Aproximado: no mira el rojo ni las tramas.
    ref, lado, giros = luz[0].copy(), np.zeros(luz[0].shape, np.int8), []
    for c in luz[1:]:
        sube, baja = (c - ref >= 0.1) & (ref < 0.8), (ref - c >= 0.1) & (c < 0.8)
        giros.append(max(((sube & (lado != 1)).mean()), ((baja & (lado != -1)).mean())) >= 0.2)
        lado[sube], lado[baja] = 1, -1
        ref = np.where(sube | baja, c, np.where(lado == 1, np.maximum(ref, c), np.where(lado == -1, np.minimum(ref, c), ref)))
    giros = np.array(giros, int)
    if not giros.any():
        print("Sin destellos grandes.")
        return
    n = max(1, int(round(fps)))
    por = np.convolve(giros, np.ones(n, int))[: len(giros)]
    peor = int(np.argmax(por))
    veces = por[peor] / 2
    print(f"El peor segundo termina en {(peor + 1) / fps:.1f} s: {veces:g} destellos de pantalla grande")
    if veces > 3:
        print("  ! Más de tres por segundo: hay que suavizarlos o achicarlos. Confirmalo con una herramienta de verdad")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="orden", required=True)
    ordenes = {"tira": orden_tira, "tiempos": orden_tiempos, "destellos": orden_destellos}
    for nombre in ordenes:
        q = s.add_parser(nombre)
        q.add_argument("video")
        if nombre == "tira":
            q.add_argument("salida")
            q.add_argument("--antes", type=float, default=60)
            q.add_argument("--despues", type=float, default=500)
            q.add_argument("--cuantos", type=int, default=12)
        if nombre == "tiempos":
            q.add_argument("--hasta", type=float, default=1000)
        if nombre != "destellos":
            q.add_argument("--en", type=float)
    o = p.parse_args()
    ordenes[o.orden](o)
