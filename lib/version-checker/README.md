# Puki Version Checker

Librería reutilizable para detectar si una app publicó una nueva versión y
mostrar un aviso con **Recargar**, sin recargar automáticamente ni interrumpir
la actividad en curso.

La usan todas las apps del repo desde `lib/version-checker/` y cada app solo
aporta su `version.json` y unas líneas de configuración.

> Guía paso a paso para integrarla en otra app:
> [`INTEGRACION.md`](./INTEGRACION.md).

## Archivos

```
lib/version-checker/
├── version-checker.js    · lógica + aviso (API global PukiVersionChecker)
├── version-checker.css   · estilos por defecto, con variables de tema
└── README.md
```

## Inicio rápido

### 1. Incluir la librería

```html
<script src="../lib/version-checker/version-checker.js" defer></script>
<script src="version-config.js" defer></script>
```

### 2. Configurar la app

`version-config.js`:

```js
window.PukiVersionChecker.init({
  versionUrl: './version.json',
  checkIntervalMs: 180000,   // 3 min; en pruebas: 15000
  storagePrefix: 'mi-app',   // evita claves compartidas entre apps
  texts: {
    title: 'Nueva versión disponible',
    message: 'Recarga para ver los últimos cambios.',
    reload: 'Recargar',
    later: 'Ahora no',
    reloading: 'Recargando…'
  }
});
```

### 3. Publicar el archivo de versión

`version.json` en la carpeta de la app:

```json
{
  "version": "1.0.0",
  "updatedAt": "2026-12-03T12:00:00Z"
}
```

Cada release debe cambiar `version`. El aviso aparece cuando la versión remota
es distinta de la activa y todavía no se descartó esa misma versión.

## Requisitos de caché y Service Worker

`version.json` **no debe cachearse**:

- En Vercel, `vercel.json` ya aplica `Cache-Control: no-store` a
  `/(.*)/version.json`.
- En otros servidores, añadir `Cache-Control: no-store`.
- La librería añade además un parámetro `?t=` y usa `cache: 'no-store'`.

Si la app tiene Service Worker, excluir `version.json` de la caché:

```js
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }
  // ...resto del SW
});
```

Y responder a `SKIP_WAITING` (la librería lo envía si hay un worker esperando):

```js
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
```

La librería y su CSS conviene incluirlos en el `CORE_ASSETS` del SW de cada app.

## Opciones de `init(options)`

| Opción | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `versionUrl` | string | `'./version.json'` | URL del archivo de versión, relativa a la página. |
| `checkIntervalMs` | number | `180000` | Intervalo de consulta. Pruebas: `15000`. |
| `storagePrefix` | string | `'puki'` | Prefijo de `localStorage`. Usar uno único por app. |
| `mount` | string/elemento | `document.body` | Dónde montar el aviso. |
| `zIndex` | number | `11000` | z-index del aviso. |
| `injectStyles` | boolean | `true` | Inyecta `version-checker.css` automáticamente. |
| `cssUrl` | string | `''` | URL alternativa del CSS. |
| `autoStart` | boolean | `true` | Inicia el intervalo al crear la instancia. |
| `showBanner` | boolean | `true` | Aviso visual incluido. Desactivar para UI propia. |
| `dismissible` | boolean | `true` | Muestra "Ahora no". |
| `swEnabled` | boolean | `true` | Actualiza/negocia con el Service Worker. |
| `texts` | object | Español | `title`, `message`, `reload`, `later`, `reloading`. |
| `onUpdateAvailable` | function | `null` | `(version, instance)` al detectar una versión nueva. |
| `onDismiss` | function | `null` | `(version, instance)` al posponer. |
| `onReload` | function | `null` | `(instance)` antes de recargar. |

## API

```js
const checker = PukiVersionChecker.init({ /* opciones */ });

checker.checkNow();          // consulta inmediata
checker.getActiveVersion();  // versión activa en esta página
checker.getPendingVersion(); // versión nueva detectada
checker.getIntervalMs();
checker.start();
checker.stop();
checker.destroy();           // limpia intervalo, listeners y aviso

// Instancia por defecto (atajos):
PukiVersionChecker.checkNow();
PukiVersionChecker.getActiveVersion();
PukiVersionChecker.getPendingVersion();
PukiVersionChecker.destroy();

// Varias instancias en una misma página:
const otra = PukiVersionChecker.create({ storagePrefix: 'otra-app', versionUrl: '/otra/version.json' });

PukiVersionChecker.LIB_VERSION; // versión de la librería
```

## Comportamiento

- Guarda la versión activa en `${storagePrefix}_active_version`.
- Guarda la versión pospuesta en `${storagePrefix}_update_dismissed`.
- No consulta si `document.hidden`; al volver visible consulta de inmediato.
- El aviso no es modal, no roba foco y no recarga solo.
- **Recargar**: actualiza el SW; si hay un worker `waiting` envía `SKIP_WAITING`
  y espera `controllerchange` (con recarga de respaldo a los 2.5 s).
- Si la app no usa Service Worker, recarga directamente.

## Tema

Sobrescribe las variables en la hoja de estilos de tu app (la librería usa
`:where()` para que tus reglas ganen):

```css
.puki-update {
  --puki-update-border: #7dd3fc;
  --puki-update-bg: linear-gradient(180deg, #f0f9ff, #dbeafe);
  --puki-update-title: #0c4a6e;
  --puki-update-text: #334155;
  --puki-update-button-bg: linear-gradient(180deg, #fff, #bae6fd);
  --puki-update-button-shadow: #0284c7;
}
```

## Publicación

Al publicar cambios de una app:

1. Cambia `version` en su `version.json`.
2. Sube el `CACHE_NAME` de su `sw.js`.
3. Mantén `version-checker.js`/`.css` en el `CORE_ASSETS` del SW.

Las apps que ya estén abiertas recibirán el aviso en el siguiente intervalo.
