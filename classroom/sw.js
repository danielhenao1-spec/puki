/* =====================================================================
   PUKI PLAYGROUND · Service Worker
   ---------------------------------------------------------------------
   Objetivo: cumplir los requisitos de instalación PWA y que el patio
   abra rápido (y sin internet) en el kiosco o la tablet del aula.

   Estrategia:
   - Navegación .......... red primero, caché como respaldo.
   - Estáticos propios ... caché primero + actualización en segundo plano.
   - Terceros (apps del lightbox, Google Fonts) ... no se interceptan.
   ===================================================================== */

const CACHE_NAME = 'puki-patio-v14';

/* Recursos principales del patio (se cachean al instalar). */
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './version-config.js',
  '../lib/version-checker/version-checker.js',
  '../lib/version-checker/version-checker.css',
  './manifest.webmanifest',

  './recursos/puki-fondo-classroom.webp',
  './recursos/puki-fondo-classroom-navidad-hd.webp',
  './recursos/puki-fondo-classroom-clases.webp',
  './recursos/puki-fondo-classroom-carnaval.webp',
  './recursos/puki-fondo-classroom-guacamayos.webp',
  './recursos/puki-fondo-classroom-lluvias.webp',
  './recursos/yellow_default.mp4',
  './recursos/fondo-matematica.webp',
  './recursos/fondo-lenguaje.webp',
  './recursos/fondo-proyectos.webp',
  './recursos/fondo-efemerides.webp',
  './recursos/fondo-calendario.webp',

  './recursos/icon-centena-decena-unidad.webp',
  './recursos/icon-mayor-y-menor.webp',
  './recursos/icon-aprendiendo-a-sumar.webp',
  './recursos/icon-separando-en-silabas.webp',
  './recursos/icon-cocina-magica.webp',
  './recursos/icon-meet-the-masters.webp',
  './recursos/icon-meet-the-masters-carrusel.webp',
  './recursos/icon-5-sentidos.webp',
  './recursos/icon-conociendo-los-numeros.webp',
  './recursos/icon-los-elfos-de-santa.webp',
  './recursos/icon-dia-mundial-de-la-amabilidad.webp',
  './recursos/icon-dia-de-gracias.webp',
  './recursos/icon-dia-de-la-alimentacion.webp',
  './recursos/icon-la-noche-del-nacimiento.webp',

  './recursos/icono-32x32.png',
  './recursos/icono-192x192.png',
  './recursos/icono-512x512.png',
  './recursos/icono-512x512.webp'
];

/* ------------------------------ INSTALL ------------------------------ */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Cada archivo se cachea por separado: si uno falla, la instalación sigue.
    await Promise.all(
      CORE_ASSETS.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
      )
    );

    await self.skipWaiting();
  })());
});

/* ------------------------------ ACTIVATE ----------------------------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

/* -------------------------------- FETCH ------------------------------ */
self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // No interceptar iframes de las prácticas ni tipografías externas.
  if (url.origin !== self.location.origin) return;

  // version.json siempre va a la red y nunca se cachea.
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(() => Response.error())
    );
    return;
  }

  // Navegación: red primero para recibir actualizaciones; si falla, caché.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE_NAME);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch (error) {
        return (await caches.match(request))
          || (await caches.match('./index.html'))
          || Response.error();
      }
    })());
    return;
  }

  // Estáticos: respuesta inmediata desde caché y refresco en segundo plano.
  event.respondWith((async () => {
    const cached = await caches.match(request);

    const network = fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => null);

    return cached || (await network) || Response.error();
  })());
});

/* ------------------------------ MESSAGE ------------------------------ */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
