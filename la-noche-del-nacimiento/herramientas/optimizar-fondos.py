"""Genera los fondos "ya difuminados" que usa la app.

Motivo: el CSS pedía `filter: blur(28px)` sobre una imagen de 2752x1536
pintada a pantalla completa. En un panel Android eso son ~8 megapíxeles de
desenfoque gaussiano y una superficie de capa enorme. Difuminar la imagen
una sola vez, en pequeño, y dejar que el navegador la escale sale gratis y
se ve igual: siempre está detrás, oscurecida y cubierta por el velo.

Uso (desde la raíz del proyecto):
    python herramientas/optimizar-fondos.py
"""

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
RECURSOS = RAIZ / "recursos"


def fondo_ambiental() -> None:
    """Relleno de los bordes en pantallas que no son 16:9."""
    # La imagen maestra tiene el hueco del establo en alfa: hay que
    # rellenarlo con un tono oscuro, no dejarlo blanco.
    origen = Image.open(RECURSOS / "fondo-genral.webp").convert("RGBA")
    fondo = Image.new("RGBA", origen.size, (11, 8, 6, 255))
    origen = Image.alpha_composite(fondo, origen).convert("RGB")
    ancho = 480
    alto = round(origen.height * ancho / origen.width)

    imagen = origen.resize((ancho, alto), Image.LANCZOS)
    imagen = imagen.filter(ImageFilter.GaussianBlur(radius=6))
    imagen = ImageEnhance.Brightness(imagen).enhance(0.34)
    imagen = ImageEnhance.Color(imagen).enhance(1.15)

    destino = RECURSOS / "fondo-ambiental.webp"
    imagen.save(destino, "WEBP", quality=82, method=6)
    print(f"{destino.name}: {imagen.size[0]}x{imagen.size[1]} · {destino.stat().st_size / 1024:.0f} KB")


def fondo_bambalina() -> None:
    """Fondo del lightbox: 4K no aporta nada detrás de un velo al 90 %."""
    origen = Image.open(RECURSOS / "fondo-bambalina.jpg").convert("RGB")
    ancho = 1920
    alto = round(origen.height * ancho / origen.width)

    imagen = origen.resize((ancho, alto), Image.LANCZOS)
    imagen = imagen.filter(ImageFilter.GaussianBlur(radius=1.2))
    imagen = ImageEnhance.Color(imagen).enhance(1.06)
    imagen = ImageEnhance.Brightness(imagen).enhance(1.02)

    destino = RECURSOS / "fondo-bambalina-suave.webp"
    imagen.save(destino, "WEBP", quality=80, method=6)
    print(f"{destino.name}: {imagen.size[0]}x{imagen.size[1]} · {destino.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    fondo_ambiental()
    fondo_bambalina()
