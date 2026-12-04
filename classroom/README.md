# Puki Playground · Interfaz táctil 16:9

SPA en HTML5 + CSS3 + JavaScript puro (sin frameworks ni build) para kiosco,
pizarra interactiva o tablet Android en horizontal.

## Archivos

```
index.html           · estructura de las 4 vistas (Patio · Estante · Calendario · Lightbox)
styles.css           · estilos, calibración de coordenadas y micro-interacciones
app.js               · catálogo, estados, sonidos, lightbox, instalación
version-config.js    · configuración del detector compartido de versiones
version.json         · versión activa publicada (sin caché)
manifest.webmanifest · datos de la app instalable (PWA)
sw.js                · Service Worker (caché del patio para uso sin internet)
recursos/            · arte, iconos, video y iconos de la app
```

## Ejecutar

- **Doble clic** en `index.html` funciona para el patio y los estantes.
  (Las tipografías de Google y las apps externas necesitan internet; la
  instalación PWA y el Service Worker necesitan HTTPS o localhost).
- Recomendado en el aula: servir la carpeta por HTTP para evitar restricciones
  del navegador con archivos locales:

```powershell
python -m http.server 8765
# abrir http://127.0.0.1:8765/
```

Las prácticas activas se cargan dentro de un `<iframe>`, por lo que las apps
de `puki-blue.vercel.app` deben permitir ser embebidas (sin `X-Frame-Options: DENY`).

## Calibración (todo en % del escenario 16:9)

Las variables viven en `styles.css` → bloque `:root`:

| Qué | Variables | Valor actual |
|---|---|---|
| Hueco de la casita (video) | `--door-x/y/w/h` | 45.55 / 59.35 / 10.30 / 30.00 |
| Caja táctil del slot (icono + repisa) | `--shelf-y`, `--shelf-h` | 74.00 / 8.00 |
| Franja blanca real de las píldoras | `.slot__pill` | top 54,4% / alto 53,9% del slot |
| Píldora 1 (borde rojo) | `--pill-1-x/w` | 13.00 / 21.95 |
| Píldora 2 (borde azul) | `--pill-2-x/w` | 38.80 / 22.40 |
| Píldora 3 (borde verde) | `--pill-3-x/w` | 65.00 / 22.25 |
| Flechas dibujadas | `--arrow-*` | ver bloque |

Los cuatro **hotspots del arco** están definidos más abajo con `left/top/
width/height` + `clip-path: polygon(...)`, calcados de la silueta de cada bloque.

Si algún día se regenera el arte, basta con volver a medir esos valores:
el resto de la interfaz (iconos, títulos y flechas) se recoloca solo porque
todo se posiciona en porcentajes y unidades de contenedor (`cqw`/`cqh`).

## Catálogo y enlaces

Todo está en `app.js` → `CATALOGO_PUKI`. Para activar una práctica:

```js
{ id: 'mayor-y-menor', titulo: 'Mayor y Menor',
  icono: 'recursos/icon-mayor-y-menor.webp',
  url: 'https://…' }   // ← null = insignia "Pronto" + aviso amigable
```

Las páginas del estante se calculan solas: 3 slots por página y flechas/dots
automáticos cuando hay más de 3 prácticas (Matemática tiene 4, Proyectos 4 y
Efemérides 5; Lenguaje 1 no pagina).

## Interacción

- **Arco**: hover con destello diagonal + etiqueta de materia; tap para entrar.
- **Casita/Yellow**: efecto de saludo, chispas y sonido (el video se pausa al
  salir del patio y se reanuda al volver).
- **Estante**: icono y píldora son la misma zona táctil; las flechas paginan
  con deslizamiento y las prácticas sin URL muestran "¡Muy pronto!".
- **Lightbox**: flecha circular discreta arriba a la izquierda; cierra y limpia
  el `src` del iframe.
- **HUD**: pantalla completa y silencio (se guarda en `localStorage`); botones de
  2,8 cqw con un mínimo de 40 px para pantallas pequeñas.
- **Teclado**: `Esc` vuelve/cierra, `←`/`→` cambian de página.

## Instalación como app (PWA)

- `manifest.webmanifest` declara `Puki Playground` / `Puki`, `standalone`,
  `start_url: "./"`, colores del patio e iconos 192 y 512 (PNG + WebP).
- `sw.js` precarga el patio (fondos de temporada, fondo del calendario, iconos,
  video y app) y sirve
  los estáticos desde caché con refresco en segundo plano. Si se cambia el
  contenido, sube `CACHE_NAME` (`puki-patio-v14`) y la `version` de
  `version.json` para invalidar caché y avisar a las apps abiertas.
- El botón de instalar aparece **sólo en el patio** y si `estaInstalada()` es
  `false`. Se oculta al entrar a una materia, al abrir el lightbox y para
  siempre cuando se instala.
- **Prioridad del diálogo nativo**: si existe `beforeinstallprompt`, el botón
  llama a `prompt()` y espera `userChoice`; no abre ningún modal. El modal de
  instrucciones paso a paso aparece **únicamente** si no hay prompt disponible
  (Safari/iOS o navegadores sin esa API).
- Si el usuario acepta, se marca `puki_app_installed=1` y el botón desaparece;
  si rechaza, puede reintentar más tarde. Si la app se **desinstala**, en la
  siguiente visita el navegador vuelve a ofrecer la instalación, se limpia la
  marca vieja y el botón reaparece.

## Compartir en WhatsApp (Open Graph)

En el `<head>` de `index.html` están `og:title`, `og:description`, `og:url`,
`og:image` (512×512 WebP) con `og:image:width/height/type` y las etiquetas
`twitter:*`. El patio se publica en `https://puki-blue.vercel.app/classroom/`;
si cambia el dominio o la ruta, actualiza `canonical`, `og:url`, `og:image`,
`og:image:secure_url` y `twitter:image`.

## Temporadas del patio

El botón de la esquina superior izquierda, junto al de **Calendario** (píldora
con la temporada activa), abre un panel táctil con 6 ambientes. Cambia **solo** la imagen del escenario; el
hueco transparente de la casita, el video de Yellow y los hotspots del arco
quedan intactos.

| Temporada | Archivo |
|---|---|
| Día Soleado (clásico) | `recursos/puki-fondo-classroom.webp` |
| Navidad | `recursos/puki-fondo-classroom-navidad-hd.webp` |
| Vuelta a Clases | `recursos/puki-fondo-classroom-clases.webp` |
| Carnaval | `recursos/puki-fondo-classroom-carnaval.webp` |
| Guacamayos (Caracas) | `recursos/puki-fondo-classroom-guacamayos.webp` |
| Temporada de Lluvias | `recursos/puki-fondo-classroom-lluvias.webp` |

- **Por defecto:** sin preferencia guardada, el patio abre con **Día Soleado**
  (clásico). El modo automático se activa desde el panel de temporadas.
- **Automático por fecha:** dic → Navidad; feb → Carnaval; sep–oct → Vuelta a
  Clases; may–ago → Lluvias; ene y nov → Guacamayos; mar–abr → Soleado.
- **Persistencia:** se guarda en `localStorage` con la clave
  `puki_season_theme` (`auto` o el id de la temporada). Una elección manual
  desactiva el automático; el interruptor «Automático» lo vuelve a activar.
- **Transición:** crossfade de 420 ms entre dos capas `<img>`; las 6 portadas
  se precargan en segundo plano y el Service Worker las cachea.
- Las 6 imágenes comparten exactamente el mismo hueco alpha (45,6–55,7 % x,
  59,9–88,7 % y) para que el video de Yellow siga viéndose por la puerta.

## Calendario bilingüe de rutina diaria

La píldora **Calendario** del patio abre una vista con el fondo
`recursos/fondo-calendario.webp` (registrado en el Service Worker). No lleva
título superior grande; los sonidos de interacción son sintetizados con WebAudio
(sin archivos externos) y respetan el botón global de silencio.

![Calendario bilingüe](capturas/10-calendario.jpg)

- Selector **ES / EN** persistido en `localStorage` (`puki_calendar_lang`).
- De arriba a abajo: **meses** (2×6, tinte cálido y un emoji por mes), **días de
  la semana** (1×7, tinte celeste, encabezados de columna) y **días reales**
  (6×7, fichas blancas alineadas bajo su columna).
- Alineación real de calendario con `new Date(año, mes, 1)` y
  `new Date(año, mes + 1, 0)`: el 1 cae bajo su día de la semana y los meses
  muestran 28/29/30/31 días; las celdas vacías iniciales son invisibles.
- Al cambiar de mes se ajusta el día si excede el total y se sincroniza el día
  de la semana; al tocar un número también se recalcula el día de la semana.
  Tocar un día de la semana lo resalta para la práctica oral.
- Frase dinámica:
  - ES: `Hoy es Miércoles, 2 de Diciembre`
  - EN: `Today is Wednesday, December 2`
- Botón **Hoy/Today** para volver a la fecha real; **Patio/Playground** para
  regresar al patio.
- Sonidos: mes (pop cálido), día de la semana (tono medio), número (blip) y
  **Hoy/idioma** (acorde ascendente de dos notas), todos con WebAudio y
  silenciados por el control global.
- Datos en `CALENDARIO` (días y meses con campo `audio: null`) preparados para
  conectar locuciones en el futuro sin reescribir la vista.

## Actualizaciones automáticas de la app

Esta app es la primera consumidora de la librería compartida
[`lib/version-checker`](../lib/version-checker/README.md). La lógica vive una
sola vez en `../lib/version-checker/version-checker.js` y su CSS en
`../lib/version-checker/version-checker.css`; cada app solo aporta su
`version-config.js` y su `version.json`.

`version-config.js` revisa `version.json` cada 15 s en pruebas (`180000` o
`300000` en producción). Al iniciar guarda la versión activa en `localStorage`
(`puki_active_version`) y, si la versión remota cambia, muestra un aviso no
modal con **Recargar** y **Ahora no**. No recarga por su cuenta.

- La versión descartada se guarda en `puki_update_dismissed`; no vuelve a
  molestar por esa misma versión, pero sí por una nueva.
- **Recargar** actualiza el Service Worker, envía `SKIP_WAITING` si hay un worker
  esperando y recarga al recibir `controllerchange` (con recarga normal como
  respaldo).
- `version.json` se sirve con `Cache-Control: no-store` y el Service Worker lo
  excluye de la caché; el chequeo añade además un parámetro anti-caché.
- Si la pestaña está oculta no se consulta; al volver a ser visible se revisa
  de inmediato.

Para probar un ciclo: cambiar `version` en `version.json`, esperar el intervalo
(o ejecutar `PukiVersionChecker.checkNow()` en la consola) y ver el aviso.
Después subir `CACHE_NAME` y la versión al publicar.

Para incorporar la librería en otra app: incluir
`<script src="../lib/version-checker/version-checker.js" defer></script>`,
crear su `version-config.js` con `PukiVersionChecker.init({...})` y registrar
el `.js`/`.css` en el `CORE_ASSETS` de su Service Worker. Opciones, API y temas
en [`lib/version-checker/README.md`](../lib/version-checker/README.md).

![Aviso de nueva versión](capturas/11-actualizacion.jpg)

## Publicar en Vercel

El repo es `danielhenao1-spec/puki`; esta app vive en la carpeta `classroom/`
y se publica en `https://puki-blue.vercel.app/classroom/`.

1. Confirmar que `classroom/` está commiteada y subida a `main`.
2. En Vercel el proyecto ya existe (preset **Other**, sin build, raíz = repo).
   No hace falta crear otro proyecto.
3. La PWA necesita **HTTPS** (Vercel lo da por defecto); el Service Worker se
   registra solo en `/classroom/`.
4. En el `vercel.json` de la raíz conviene añadir las cabeceras de
   `/classroom/sw.js` (`Cache-Control: no-cache`), `/classroom/manifest.webmanifest`,
   `/classroom/index.html` y `/classroom/recursos/(.*)`.
5. Tras cada cambio de contenido, subir `CACHE_NAME` en `sw.js` para que los
   kioscos reciban la versión nueva.

## Notas

- El recurso local del Día de Gracias es `icon-dia-de-gracias.webp`
  (equivalente al `icon-thanksgiving.webp` del brief).
- Sonidos de interfaz sintetizados con WebAudio (no hay archivos de audio).
- `prefers-reduced-motion` respeta la configuración del sistema.
