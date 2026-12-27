"""Crea, mide y mira un relieve (un mapa de alturas) antes de llevarlo al motor.

  python relieve.py crear SALIDA.png [--lado 505] [--celda 8] [--alto 400] [--semilla 1] [--solo-ruido]
      un relieve de partida con valles y ríos que bajan: el terreno sube y el agua lo gasta. Con
      --solo-ruido, el mismo sin agua, para comparar
  python relieve.py medir ALTURAS [--celda 8] [--alto 400] [--camina 45]
      pendientes, pozos sin salida, cuánto se recorre a pie y si las alturas vienen en escalones
  python relieve.py mirar ALTURAS SALIDA.png [--celda 8] [--alto 400] [--camina 45] [--rio 0.5]
      el relieve con luz de costado: por dónde corre el agua (celeste; --rio son los km2 que juntan un
      río), dónde se estanca (azul) y lo que no se sube a pie (rojo)
  python relieve.py camino ALTURAS SALIDA.png --de X,Y --a X,Y [--pendiente 8] [--agua 60] [...]
      el camino más barato entre dos puntos (en píxeles) sin pasar esa pendiente (en %); --agua es cuánto
      cuesta cada cruce de río, en metros de rodeo

ALTURAS es un PNG de grises de 16 bits o un .r16/.raw cuadrado. --celda son los metros de cada píxel y --alto,
los metros entre el negro y el blanco. Necesita Python 3.10 o más y: pip install numpy pillow (corre entero en
la PC). Dice si el agua y los pies pueden pasar; si el lugar da ganas de recorrerlo lo dice una persona.
"""
import argparse, heapq, math, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

VECINOS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
# Para los caminos, también los saltos de caballo: con ocho rumbos salen en escalera.
RUMBOS = VECINOS + [(a, b) for a in (-2, -1, 1, 2) for b in (-2, -1, 1, 2) if abs(a) != abs(b)]


def abrir(ruta, alto):
    """Las alturas en metros y las distintas que trae el archivo."""
    if Path(ruta).suffix.lower() in (".r16", ".raw"):
        crudo = np.fromfile(ruta, dtype="<u2")
        lado = math.isqrt(crudo.size)
        if lado * lado != crudo.size:
            sys.exit("El .r16 no es cuadrado: pasalo a PNG de 16 bits.")
        crudo = crudo.reshape(lado, lado)
    else:
        imagen = Image.open(ruta)
        if imagen.mode in ("RGB", "RGBA", "P", "LA"):
            sys.exit("Es una imagen en color: hace falta un PNG de grises de 16 bits.")
        crudo = np.array(imagen)
    if min(crudo.shape) < 16:
        sys.exit("Es demasiado chico para medirlo.")
    tope = 255 if crudo.dtype == np.uint8 else 65535
    return crudo.astype(np.float64) / tope * alto, np.unique(crudo) / tope * alto


def guardar(h, ruta):
    rango = max(float(np.ptp(h)), 1e-9)
    Image.fromarray(np.round((h - h.min()) / rango * 65535).astype(np.uint16)).save(ruta)


def llenar(h):
    """Llena cada pozo hasta que rebalsa, con una caída mínima: así toda el agua llega al borde del mapa."""
    filas, cols = h.shape
    alturas, lleno = h.ravel().tolist(), [None] * h.size
    cola = []
    for i in range(h.size):
        f, c = divmod(i, cols)
        if f in (0, filas - 1) or c in (0, cols - 1):
            lleno[i] = alturas[i]
            cola.append((alturas[i], i))
    heapq.heapify(cola)
    while cola:
        z, i = heapq.heappop(cola)
        f, c = divmod(i, cols)
        for df, dc in VECINOS:
            nf, nc = f + df, c + dc
            if 0 <= nf < filas and 0 <= nc < cols:
                j = nf * cols + nc
                if lleno[j] is None:
                    lleno[j] = max(alturas[j], z + 1e-6)
                    heapq.heappush(cola, (lleno[j], j))
    return np.array(lleno).reshape(h.shape)


def desagua(lleno, celda):
    """A qué vecino baja cada punto, a qué distancia queda, y cuántos puntos juntan su agua en cada uno."""
    filas, cols = lleno.shape
    borde = np.pad(lleno, 1, constant_values=np.inf)
    mejor, a, dist = np.zeros(lleno.shape), np.arange(lleno.size).reshape(lleno.shape), np.full(lleno.shape, celda)
    for df, dc in VECINOS:
        d = celda * math.hypot(df, dc)
        caida = (lleno - borde[1 + df:1 + df + filas, 1 + dc:1 + dc + cols]) / d
        gana = caida > mejor
        mejor[gana], dist[gana] = caida[gana], d
        a[gana] = (np.arange(lleno.size).reshape(lleno.shape) + df * cols + dc)[gana]
    a[0, :], a[-1, :] = np.arange(cols), np.arange(cols) + (filas - 1) * cols
    a[:, 0], a[:, -1] = np.arange(filas) * cols, np.arange(filas) * cols + cols - 1
    orden = np.argsort(lleno, axis=None, kind="stable")
    destino, junta = a.ravel().tolist(), [1] * lleno.size
    for i in orden[::-1].tolist():
        if destino[i] != i:
            junta[destino[i]] += junta[i]
    return destino, dist.ravel(), np.array(junta).reshape(lleno.shape), orden.tolist()


def pendientes(h, celda):
    gf, gc = np.gradient(h, celda)
    return np.degrees(np.arctan(np.hypot(gf, gc)))


def ruido(lado, azar, desde=2, octavas=6):
    """Ruido suave en capas: cada una con el doble de detalle y la mitad de fuerza."""
    total = np.zeros((lado, lado))
    for o in range(octavas):
        n = desde * 2 ** o
        if n >= lado:
            break
        puntos = azar.standard_normal((n + 3, n + 3)).astype(np.float32)
        paso = np.array(Image.fromarray(puntos).resize((lado, lado), Image.BICUBIC), dtype=np.float64)
        total += paso / 2 ** o
    return (total - total.min()) / np.ptp(total)


def agrandar(h, lado):
    return np.array(Image.fromarray(h.astype(np.float32)).resize((lado, lado), Image.BICUBIC), dtype=np.float64)


def orden_crear(o):
    azar = np.random.default_rng(o.semilla)
    if o.lado < 64:
        sys.exit("El lado tiene que ser de 64 o más.")
    base = ruido(o.lado, azar)
    if o.solo_ruido:
        guardar(base, o.salida)
        print(f"Listo: {o.salida}, solo ruido")
        return
    # dh/dt = lo que sube - k * raíz(agua que junta) * pendiente. De grueso a fino: los valles grandes salen
    # rápido en chico y el detalle se suma al agrandar. Las medidas son relativas: al final se lleva a --alto.
    # Al cuadrado: pocas zonas suben mucho (las sierras) y el resto casi nada (los llanos).
    sube = 0.02 + base ** 2
    h = None
    for parte, vueltas in ((4, 60), (2, 20), (1, 6)):
        lado = max(o.lado // parte, 32) if parte > 1 else o.lado
        u = agrandar(sube, lado)
        h = ruido(lado, azar, 8, 4) * 0.02 if h is None else agrandar(h, lado) + azar.random((lado, lado)) * 1e-3
        celda = 1.0 / lado
        for _ in range(vueltas):
            lleno = llenar(h)
            destino, dist, junta, orden = desagua(lleno, celda)
            paso = 0.05
            nuevo = (lleno + paso * u).ravel().tolist()
            gasto = (8.0 * paso * np.sqrt(junta.ravel() * celda * celda) / dist).tolist()
            viejo = lleno.ravel().tolist()
            for i in orden:
                r = destino[i]
                nuevo[i] = viejo[i] if r == i else (nuevo[i] + gasto[i] * nuevo[r]) / (1 + gasto[i])
            h = np.array(nuevo).reshape(h.shape)
            # La tierra de las laderas se corre de a poco y las redondea: sin esto quedan todas filosas.
            for _ in range(max(1, round(lado / 64))):
                b = np.pad(h, 1, mode="edge")
                h += 0.2 * (b[:-2, 1:-1] + b[2:, 1:-1] + b[1:-1, :-2] + b[1:-1, 2:] - 4 * h)
    # Las laderas se desmoronan: ninguna queda más empinada que un pedregal.
    h = (h - h.min()) / np.ptp(h) * o.alto
    tope = math.tan(math.radians(38))
    for _ in range(80):
        borde = np.pad(h, 1, mode="edge")
        mueve = np.zeros_like(h)
        for df, dc in VECINOS:
            salto = h - borde[1 + df:1 + df + o.lado, 1 + dc:1 + dc + o.lado]
            sobra = np.abs(salto) - tope * o.celda * math.hypot(df, dc)
            mueve -= np.sign(salto) * np.maximum(sobra, 0) / 10
        h += mueve
    guardar(llenar(h), o.salida)
    print(f"Listo: {o.salida}, {o.lado} x {o.lado} puntos ({(o.lado - 1) * o.celda / 1000:.1f} km de lado)")


def pozos(h, lleno, minimo=0.5):
    """Cada zona donde el agua no tiene salida: su superficie en puntos y su hondura."""
    hondo = lleno - h
    return sorted(((len(z), max(hondo.ravel()[i] for i in z)) for z in zonas(hondo > minimo)), reverse=True)


def zonas(mascara):
    filas, cols = mascara.shape
    falta, lista = mascara.ravel().tolist(), []
    for inicio in np.flatnonzero(mascara).tolist():
        if not falta[inicio]:
            continue
        falta[inicio] = False
        zona = [inicio]
        for i in zona:
            f, c = divmod(i, cols)
            for df, dc in VECINOS:
                nf, nc = f + df, c + dc
                if 0 <= nf < filas and 0 <= nc < cols and falta[nf * cols + nc]:
                    falta[nf * cols + nc] = False
                    zona.append(nf * cols + nc)
        lista.append(zona)
    return lista


def orden_medir(o):
    h, valores = abrir(o.alturas, o.alto)
    grados, lleno = pendientes(h, o.celda), llenar(h)
    filas, cols = h.shape
    print(f"Tamaño: {cols} x {filas} puntos, {(cols - 1) * o.celda / 1000:.2f} x {(filas - 1) * o.celda / 1000:.2f} km")
    print(f"Alturas: de {h.min():.0f} a {h.max():.0f} m")
    print("Pendiente: la mitad del mapa, menos de {:.0f} grados; el 90 %, menos de {:.0f}; la mayor, {:.0f}".format(
        *np.percentile(grados, (50, 90, 100))))
    print(f"Llano (menos de 5 grados, donde entra un pueblo): {np.mean(grados < 5):.0%}")
    a_pie = zonas(grados <= o.camina)
    mayor = max((len(z) for z in a_pie), default=0) / h.size
    print(f"A pie (hasta {o.camina:g} grados): {np.mean(grados <= o.camina):.0%} del mapa; la zona unida más grande, {mayor:.0%}")
    hay = pozos(h, lleno)
    area = sum(n for n, _ in hay) / h.size
    print(f"Pozos sin salida de más de medio metro: {len(hay)}, el {area:.1%} del mapa")
    for n, hondo in hay[:3]:
        print(f"  uno de {n * o.celda ** 2 / 10000:.1f} hectáreas y {hondo:.1f} m de hondo")
    escalon = np.diff(valores).min() if len(valores) > 1 else 0
    if len(valores) <= 256 and np.ptp(h) > 0:
        print(f"AVISO: solo {len(valores)} alturas distintas, escalones de {escalon:.2f} m. Exportalo en 16 bits.")
    if len(hay) > 20:
        print("AVISO: muchos pozos. Es ruido sin agua: gastalo con erosión antes de poner ríos.")
    if mayor < 0.5:
        print("AVISO: menos de la mitad del mapa se recorre a pie de corrido.")


def dibujo(h, o):
    gf, gc = np.gradient(h, o.celda)
    luz = (gc + gf) * -0.5
    luz = np.clip(0.62 - luz / np.sqrt(1 + gf ** 2 + gc ** 2) * 0.9, 0.08, 1)
    alto = ((h - h.min()) / max(np.ptp(h), 1e-9))[..., None]
    color = np.array([118, 134, 92]) * (1 - alto) + np.array([226, 220, 208]) * alto
    lleno = llenar(h)
    _, _, junta, _ = desagua(lleno, o.celda)
    rio = junta * o.celda ** 2 / 1e6 >= o.rio
    color = color * luz[..., None]
    empinado = np.degrees(np.arctan(np.hypot(gf, gc))) > o.camina
    color[empinado] = color[empinado] * 0.45 + np.array([200, 40, 30]) * 0.55
    color[rio] = (90, 200, 255)
    color[lleno - h > 0.5] = (20, 60, 190)
    escala = max(1, round(1000 / max(h.shape)))
    chica = Image.fromarray(color.clip(0, 255).astype(np.uint8))
    return chica.resize((chica.width * escala, chica.height * escala), Image.NEAREST), escala, rio


def orden_mirar(o):
    h, _ = abrir(o.alturas, o.alto)
    imagen, escala, _ = dibujo(h, o)
    largo = 10 ** math.floor(math.log10(h.shape[1] * o.celda / 3))
    y = imagen.height - 20
    lapiz = ImageDraw.Draw(imagen)
    lapiz.rectangle((14, y - 18, 26 + max(largo / o.celda * escala, 60), y + 10), fill=(0, 0, 0))
    lapiz.line((20, y, 20 + largo / o.celda * escala, y), fill=(255, 255, 255), width=4)
    lapiz.text((20, y - 15), f"{largo} m", fill=(255, 255, 255))
    imagen.save(o.salida)
    print(f"Listo: {o.salida}")


def punto(texto, h):
    try:
        x, y = (int(p) for p in texto.split(","))
    except ValueError:
        sys.exit(f"«{texto}» no es un punto: va X,Y en píxeles.")
    if not (0 <= x < h.shape[1] and 0 <= y < h.shape[0]):
        sys.exit(f"El punto {texto} queda afuera del mapa.")
    return y, x


def orden_camino(o):
    h, _ = abrir(o.alturas, o.alto)
    de, a = punto(o.de, h), punto(o.a, h)
    imagen, escala, rio = dibujo(h, o)
    filas, cols = h.shape
    # Tres puntos de ancho: con uno solo, los pasos en diagonal lo saltan y el cruce no se cuenta.
    ancho = np.pad(rio, 1)
    rio = np.any([ancho[1 + df:1 + df + filas, 1 + dc:1 + dc + cols] for df, dc in VECINOS + [(0, 0)]], axis=0)
    z, moja = h.tolist(), rio.tolist()
    tope = o.pendiente / 100
    costo, viene, cola = {de: 0.0}, {}, [(0.0, de)]
    while cola:
        c, p = heapq.heappop(cola)
        if p == a:
            break
        if c > costo[p]:
            continue
        f, k = p
        for df, dc in RUMBOS:
            nf, nk = f + df, k + dc
            if not (0 <= nf < filas and 0 <= nk < cols):
                continue
            largo = o.celda * math.hypot(df, dc)
            sube = abs(z[nf][nk] - z[f][k]) / largo
            if sube > tope:
                continue
            nuevo = c + largo * (1 + 2 * (sube / tope) ** 2) + (o.agua if moja[nf][nk] and not moja[f][k] else 0)
            if nuevo < costo.get((nf, nk), math.inf):
                costo[(nf, nk)], viene[(nf, nk)] = nuevo, p
                heapq.heappush(cola, (nuevo, (nf, nk)))
    if a not in costo:
        sys.exit(f"No hay camino que no pase el {o.pendiente:g} %: hace falta un corte, un túnel, un puente u otro destino.")
    ruta = [a]
    while ruta[-1] != de:
        ruta.append(viene[ruta[-1]])
    ruta.reverse()
    tramos = [(math.hypot(q[0] - p[0], q[1] - p[1]) * o.celda, abs(h[q] - h[p])) for p, q in zip(ruta, ruta[1:])]
    largo = sum(t for t, _ in tramos)
    recto = math.hypot(a[0] - de[0], a[1] - de[1]) * o.celda
    cruces = sum(1 for p, q in zip(ruta, ruta[1:]) if rio[q] and not rio[p])
    lapiz = ImageDraw.Draw(imagen)
    lapiz.line([((c + 0.5) * escala, (f + 0.5) * escala) for f, c in ruta], fill=(255, 230, 0), width=max(3, escala * 2))
    imagen.save(o.salida)
    print(f"Largo: {largo:.0f} m, {largo / max(recto, 1e-9):.2f} veces la línea recta")
    print(f"Pendiente mayor: {max((s / t for t, s in tramos), default=0):.1%}; cruza {cruces} veces un río")
    print(f"Listo: {o.salida}")


ORDENES = {"crear": orden_crear, "medir": orden_medir, "mirar": orden_mirar, "camino": orden_camino}


def main():
    for salida in (sys.stdout, sys.stderr):
        if hasattr(salida, "reconfigure"):
            salida.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    partes = p.add_subparsers(dest="orden", required=True)
    for nombre in ORDENES:
        q = partes.add_parser(nombre)
        if nombre != "crear":
            q.add_argument("alturas")
        if nombre != "medir":
            q.add_argument("salida")
        q.add_argument("--celda", type=float, default=8)
        q.add_argument("--alto", type=float, default=400)
        if nombre == "crear":
            q.add_argument("--lado", type=int, default=505)
            q.add_argument("--semilla", type=int, default=1)
            q.add_argument("--solo-ruido", action="store_true")
            continue
        q.add_argument("--camina", type=float, default=45)
        q.add_argument("--rio", type=float, default=0.5)
        if nombre == "camino":
            q.add_argument("--de", required=True)
            q.add_argument("--a", required=True)
            q.add_argument("--pendiente", type=float, default=8)
            q.add_argument("--agua", type=float, default=60)
    o = p.parse_args()
    if o.celda <= 0 or o.alto <= 0:
        sys.exit("--celda y --alto van en metros y son mayores que cero.")
    ORDENES[o.orden](o)


if __name__ == "__main__":
    main()
