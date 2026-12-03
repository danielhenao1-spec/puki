# Integración de Puki Version Checker en otra app

> **Pega este documento completo en la sesión de la otra app.** Está escrito
> para que un agente de código lo entienda y lo implemente sin reescribir la
> librería.

## 0. Contexto y objetivo

La app **Puki Playground** ya tiene una librería compartida que detecta cuándo
se publicó una versión nueva, muestra un aviso no modal con **Recargar** y
actualiza el Service Worker. No recarga sola ni interrumpe la actividad.

La librería vive en el repo, en:

```
lib/version-checker/
├── version-checker.js    · lógica + API global PukiVersionChecker
├── version-checker.css   · estilos del aviso (variables de tema)
└── README.md             · documentación de opciones/API
```

**No copies ni reescribas la lógica dentro de la app.** La app solo aporta su
configuración y su archivo de versión.

## 1. Antes de tocar código

1. Localiza la app objetivo (`<APP_DIR>`, por ejemplo `cocina-magica/`).
2. Revisa su `index.html`, su script principal, su `sw.js` y si ya tiene
   `version.json`.
3. Comprueba que existe `lib/version-checker/` en la raíz del repo.
   - Si la app está en este mismo repo/Vercel: úsala desde `../lib/...`.
   - Si es un proyecto separado: copia la carpeta `lib/version-checker/` tal
     cual (JS + CSS + README). No cambies su lógica.
4. No modifiques la lógica de la app; solo agrega la configuración, el archivo
   de versión y los cambios necesarios en el Service Worker.

## 2. Cómo funciona

- La librería consulta `<APP_DIR>/version.json` cada `checkIntervalMs`.
- Guarda la versión activa en `${storagePrefix}_active_version`.
- Si la versión remota cambia y no fue descartada, muestra el aviso.
- “Ahora no” guarda `${storagePrefix}_update_dismissed`.
- “Recargar” actualiza el Service Worker, envía `SKIP_WAITING` si hay un worker
  esperando y recarga al recibir `controllerchange` (con recarga normal de
  respaldo).
- No consulta si `document.hidden`; al volver visible consulta de inmediato.
- La hoja de estilos se inyecta automáticamente desde la misma carpeta de la
  librería.

## 3. Integración paso a paso

### 3.1 Incluir los scripts

Al final del `<body>`, **después** del script principal de la app:

```html
<script src="../lib/version-checker/version-checker.js" defer></script>
<script src="version-config.js" defer></script>
```

Ajusta `../` según la profundidad:

- App en `/cocina-magica/` → `../lib/version-checker/...`
- App en la raíz `/` → `./lib/version-checker/...`
- App en `/apps/mi-app/` → `../../lib/version-checker/...`

El orden importa: primero la librería, después la configuración.

### 3.2 Crear `version-config.js`

En la carpeta de la app:

```js
/* Configuración del detector de versiones */
(() => {
  'use strict';

  if (!window.PukiVersionChecker) return;

  window.miAppVersionChecker = window.PukiVersionChecker.init({
    versionUrl: './version.json',
    checkIntervalMs: 180000,   // 3 min; pruebas: 15000
    storagePrefix: 'mi-app',   // único por app; sin espacios
    // texts: { ... }         // opcional para cambiar textos
  });
})();
```

Reglas:

- `versionUrl` es relativo a la página de la app.
- `storagePrefix` debe ser único por app (`cocina-magica`, `dia-amabilidad`,
  etc.). Evita que dos apps compartan “versión activa” o “descartada”.
- `checkIntervalMs`: producción `180000` o `300000`; pruebas `15000`.
- No uses `document.body` como `mount` salvo que quieras mover el aviso.
- Si la app ya tiene un archivo parecido, adáptalo; no dupliques instancias.

### 3.3 Crear `version.json`

En la carpeta de la app:

```json
{
  "version": "1.0.0",
  "updatedAt": "2026-12-03T00:00:00Z"
}
```

- Cada publicación debe cambiar `version`.
- `updatedAt` es informativo; la comparación usa solo `version`.
- Guarda el archivo en UTF-8 **sin BOM**.
- Debe servirse con `Cache-Control: no-store`.

### 3.4 Service Worker (si la app tiene PWA)

En `<APP_DIR>/sw.js`:

1. Agrega al `CORE_ASSETS`:

```js
'./version-config.js',
'../lib/version-checker/version-checker.js',
'../lib/version-checker/version-checker.css',
```

Ajusta `../` según la ubicación del SW. El CSS se inyecta solo, pero debe
quedar cacheado para que el aviso se vea también sin conexión.

2. Excluye `version.json` de la caché, antes del manejo normal de estáticos:

```js
const url = new URL(event.request.url);

if (url.pathname.endsWith('/version.json')) {
  event.respondWith(fetch(event.request, { cache: 'no-store' }));
  return;
}
```

3. Responde a `SKIP_WAITING`:

```js
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
```

4. Sube `CACHE_NAME` (por ejemplo `mi-app-v2`) en cada publicación. La librería
   no puede invalidar por ti la caché de la app.

Si el SW no existe, omite este paso; la librería funciona igual, solo que sin
soporte offline.

### 3.5 Caché en Vercel

En el deployment actual de Puki, `vercel.json` ya aplica:

- `Cache-Control: no-store` a `/(.*)/version.json`.
- `Cache-Control: public, max-age=0, must-revalidate` a
  `/lib/version-checker/(.*)`.

Si la app está en este mismo deployment, **no tienes que tocar `vercel.json`**.
Verifícalo con:

```bash
curl -I https://TU-DOMINIO/<APP_DIR>/version.json
```

Si es un proyecto Vercel separado, agrega esas dos reglas a su `vercel.json`.
En otro servidor, configura `no-store` para el archivo de versión.

### 3.6 Apps fuera de este repo

Copia la carpeta `lib/version-checker/` completa dentro del nuevo proyecto y
mantén la misma estructura relativa. La librería no necesita build ni
dependencias.

Si prefieres usar la copia desplegada:

```html
<script src="https://puki-blue.vercel.app/lib/version-checker/version-checker.js" defer></script>
```

No es lo recomendado para PWA: el SW de la app no cachea bien recursos de otro
origen. Para producción, copia la carpeta.

## 4. Opciones y API

### Opciones de `PukiVersionChecker.init(options)`

| Opción | Por defecto | Uso |
|---|---|---|
| `versionUrl` | `'./version.json'` | URL del archivo de versión. |
| `checkIntervalMs` | `180000` | Frecuencia de consulta. |
| `storagePrefix` | `'puki'` | Prefijo único de claves. |
| `mount` | `document.body` | Dónde montar el aviso. |
| `zIndex` | `11000` | Capa del aviso. |
| `injectStyles` | `true` | Inyecta el CSS automáticamente. |
| `cssUrl` | `''` | URL alternativa del CSS. |
| `autoStart` | `true` | Inicia el intervalo al crear. |
| `showBanner` | `true` | Aviso visual incluido. |
| `dismissible` | `true` | Muestra “Ahora no”. |
| `swEnabled` | `true` | Negocia con el Service Worker. |
| `texts` | Español | `title`, `message`, `reload`, `later`, `reloading`. |
| `onUpdateAvailable` | `null` | `(version, instance)` al detectar. |
| `onDismiss` | `null` | `(version, instance)` al posponer. |
| `onReload` | `null` | `(instance)` antes de recargar. |

### API

```js
const checker = PukiVersionChecker.init({ /* opciones */ });

checker.checkNow();
checker.getActiveVersion();
checker.getPendingVersion();
checker.getIntervalMs();
checker.start();
checker.stop();
checker.destroy();

// Atajos sobre la instancia por defecto:
PukiVersionChecker.checkNow();
PukiVersionChecker.getActiveVersion();
PukiVersionChecker.destroy();

// Varias instancias:
const otra = PukiVersionChecker.create({
  versionUrl: '/otra/version.json',
  storagePrefix: 'otra'
});
```

`PukiVersionChecker.LIB_VERSION` indica la versión de la librería.

## 5. Publicación de una nueva versión

En cada release de la app:

1. Cambia `version` en `<APP_DIR>/version.json`.
2. Sube `CACHE_NAME` en `<APP_DIR>/sw.js`.
3. Publica.
4. Las apps abiertas reciben el aviso en el siguiente intervalo (o al volver
   a la pestaña si estaba oculta).

Si cambias la librería compartida, sube también `LIB_VERSION` y el
`CACHE_NAME` de las apps que la consumen.

## 6. Pruebas de aceptación

- [ ] La app carga sin errores y `window.PukiVersionChecker` existe.
- [ ] `PukiVersionChecker.getActiveVersion()` devuelve la versión de
      `version.json`.
- [ ] No aparece aviso al cargar si la versión está al día.
- [ ] Al cambiar `version.json` y esperar el intervalo, aparece el aviso con
      “Nueva versión disponible”, **Recargar** y **Ahora no**.
- [ ] `PukiVersionChecker.checkNow()` fuerza la consulta en pruebas.
- [ ] “Ahora no” guarda la versión descartada y no vuelve a molestar por esa
      misma versión.
- [ ] Una versión posterior vuelve a mostrar el aviso.
- [ ] “Recargar” actualiza la página, la versión activa cambia y el aviso
      desaparece.
- [ ] Con la pestaña oculta no hay consultas; al volver se revisa.
- [ ] El SW tiene la librería y `version-config.js` en caché; **no** tiene
      `version.json`.
- [ ] `curl -I` de `version.json` muestra `Cache-Control: no-store`.
- [ ] Sin errores en consola.

## 7. Errores comunes

- **No aparece nunca el aviso:** la página se abrió antes de que existiera el
  detector. Recarga una vez. Si la pestaña está oculta, no consulta. Si la
  versión activa ya es igual a la remota, no hay aviso (correcto).
- **`PukiVersionChecker is not defined`:** ruta del script incorrecta o el
  script de configuración se ejecuta antes que la librería. Revisa el orden y
  los `../`.
- **Aviso sin estilos:** el CSS no cargó (ruta/`cssUrl`), o usaste
  `injectStyles:false` sin incluir `version-checker.css`.
- **El SW sigue sirviendo una versión vieja:** no subiste `CACHE_NAME`; el
  `sw.js` no cambió; falta el manejador de `SKIP_WAITING`.
- **`version.json` cacheado:** el SW no lo excluye o el servidor no manda
  `no-store`.
- **Dos avisos o dos intervalos:** se llamó a `create` más de una vez con el
  mismo prefijo o se montó el aviso dos veces. `init` reemplaza la instancia
  anterior; para varias apps en una misma página usa `create` con prefijos y
  `mount` distintos.
- **Se perdió el “descartado”:** cambiaste `storagePrefix`.
- **JSON inválido:** BOM al inicio o comillas mal. Guarda UTF-8 sin BOM.
- **No recargues después de publicar** si estás probando el aviso: al recargar
  cargas la versión nueva y el aviso ya no tiene sentido.

## 8. Referencia

- Librería: `lib/version-checker/version-checker.js` y `.css`.
- Documentación completa: `lib/version-checker/README.md`.
- Ejemplo real ya integrado: `classroom/version-config.js`,
  `classroom/version.json`, `classroom/sw.js`.
- Versión actual de la librería: `1.0.0`.
- App de referencia en producción:
  `https://puki-blue.vercel.app/classroom/`.

---

**Prompt para el agente que recibe este documento:**

> Integra Puki Version Checker en la app indicada siguiendo este documento.
> Primero inspecciona la app y confirma si ya existe `lib/version-checker/`.
> No reescribas la librería. Agrega `version-config.js`, `version.json`, los
> scripts y los cambios del Service Worker. Ajusta las rutas relativas.
> Después ejecuta la lista de pruebas de aceptación y reporta archivos
> modificados, versión publicada y resultados.
