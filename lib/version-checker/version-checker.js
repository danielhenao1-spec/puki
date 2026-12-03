/* =====================================================================
   Puki Version Checker · librería reutilizable de actualizaciones
   ---------------------------------------------------------------------
   Detecta si cambió `version.json`, muestra un aviso no modal con
   "Recargar" y actualiza el Service Worker. Nunca recarga solo.

   Uso mínimo:
     <script src="../lib/version-checker/version-checker.js" defer></script>
     <script>
       PukiVersionChecker.init({
         versionUrl: './version.json',
         checkIntervalMs: 180000,
         storagePrefix: 'mi-app'
       });
     </script>

   La hoja de estilos se inyecta automáticamente desde esta carpeta.
   ===================================================================== */
(() => {
  'use strict';

  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const LIB_VERSION = '1.0.0';

  const DEFAULTS = {
    versionUrl: './version.json',
    checkIntervalMs: 180000,
    storagePrefix: 'puki',
    mount: null,
    zIndex: 11000,
    injectStyles: true,
    cssUrl: '',
    autoStart: true,
    showBanner: true,
    dismissible: true,
    swEnabled: true,
    texts: {
      title: 'Nueva versión disponible',
      message: 'Recarga para ver los últimos cambios.',
      reload: 'Recargar',
      later: 'Ahora no',
      reloading: 'Recargando…'
    },
    onUpdateAvailable: null,
    onDismiss: null,
    onReload: null
  };

  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch (err) { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch (err) { /* noop */ }
    }
  };

  function normalize(options = {}) {
    const merged = { ...DEFAULTS, ...(options || {}) };
    merged.texts = { ...DEFAULTS.texts, ...((options && options.texts) || {}) };
    return merged;
  }

  function createInstance(rawOptions = {}) {
    const options = normalize(rawOptions);
    const activeKey = `${options.storagePrefix}_active_version`;
    const dismissedKey = `${options.storagePrefix}_update_dismissed`;
    const intervalMs = Math.max(1000, Number(options.checkIntervalMs) || DEFAULTS.checkIntervalMs);

    let activeVersion = null;
    let pendingVersion = null;
    let timerId = null;
    let checking = false;
    let started = false;
    let destroyed = false;
    let banner = null;
    let registration = null;
    let visibilityHandler = null;

    /* ----------------------------- Estilos ----------------------------- */
    function ensureStyles() {
      if (!options.injectStyles) return;

      if (document.querySelector('link[data-puki-update-css], link[href*="version-checker.css"]')) {
        return;
      }

      const href = options.cssUrl
        || (SCRIPT_SRC ? new URL('version-checker.css', SCRIPT_SRC).href : '');
      if (!href) return;

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-puki-update-css', '');
      document.head.appendChild(link);
    }

    /* ----------------------------- Utilidades -------------------------- */
    function mountElement() {
      if (options.mount) {
        const el = typeof options.mount === 'string'
          ? document.querySelector(options.mount)
          : options.mount;
        if (el && typeof el.appendChild === 'function') return el;
      }
      return document.body;
    }

    async function fetchRemoteVersion() {
      const url = new URL(options.versionUrl, window.location.href);
      url.searchParams.set('t', String(Date.now())); // anti-caché

      const response = await fetch(url, {
        cache: 'no-store',
        credentials: 'same-origin'
      });

      if (!response.ok) throw new Error(`version.json HTTP ${response.status}`);

      const data = await response.json();
      if (!data || typeof data.version !== 'string' || !data.version.trim()) {
        throw new Error('version.json sin versión válida');
      }

      return data.version.trim();
    }

    /* ------------------------------ Aviso ------------------------------ */
    function ensureBanner() {
      if (banner) return banner;

      banner = document.createElement('div');
      banner.className = 'puki-update';
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      banner.style.zIndex = String(options.zIndex);
      banner.innerHTML = `
        <span class="puki-update__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/>
            <path d="M20.5 3.5V9H15"/>
          </svg>
        </span>
        <div class="puki-update__copy">
          <strong></strong>
          <p></p>
        </div>
        <button class="puki-update__reload" type="button"></button>
        <button class="puki-update__later" type="button"></button>`;

      banner.querySelector('strong').textContent = options.texts.title;
      banner.querySelector('p').textContent = options.texts.message;

      const reloadButton = banner.querySelector('.puki-update__reload');
      reloadButton.textContent = options.texts.reload;
      reloadButton.addEventListener('click', reloadApp);

      const laterButton = banner.querySelector('.puki-update__later');
      laterButton.textContent = options.texts.later;
      if (!options.dismissible) laterButton.hidden = true;
      laterButton.addEventListener('click', dismissBanner);

      mountElement().appendChild(banner);
      return banner;
    }

    function showBanner(version) {
      pendingVersion = version;
      ensureBanner().classList.add('is-visible');
    }

    function hideBanner() {
      if (banner) banner.classList.remove('is-visible');
    }

    function dismissBanner() {
      if (pendingVersion) {
        storage.set(dismissedKey, pendingVersion);
        if (typeof options.onDismiss === 'function') {
          try { options.onDismiss(pendingVersion, instance); } catch (err) { /* noop */ }
        }
      }
      hideBanner();
    }

    function shouldShow(version) {
      if (!version || version === activeVersion) return false;
      return version !== storage.get(dismissedKey);
    }

    /* --------------------------- Service Worker ------------------------ */
    async function initServiceWorker() {
      if (!options.swEnabled || !('serviceWorker' in navigator)) return;
      try { registration = await navigator.serviceWorker.getRegistration(); } catch (err) { /* noop */ }
    }

    function waitForController(reg) {
      return new Promise((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };

        navigator.serviceWorker.addEventListener('controllerchange', finish, { once: true });
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        window.setTimeout(finish, 2500);
      });
    }

    /* ------------------------------ Recarga ---------------------------- */
    async function reloadApp() {
      const reloadButton = banner && banner.querySelector('.puki-update__reload');
      if (reloadButton) {
        reloadButton.disabled = true;
        reloadButton.textContent = options.texts.reloading;
      }

      try {
        if (options.swEnabled && 'serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            try { await reg.update(); } catch (err) { /* noop */ }
            if (reg.waiting) await waitForController(reg);
          }
        }
      } catch (err) { /* seguimos con la recarga normal */ }

      if (typeof options.onReload === 'function') {
        try { options.onReload(instance); } catch (err) { /* noop */ }
      }

      window.location.reload();
    }

    /* ------------------------------ Chequeo ---------------------------- */
    async function checkNow() {
      if (destroyed || document.hidden || checking) return null;

      checking = true;
      try {
        const remote = await fetchRemoteVersion();
        if (destroyed) return null;

        if (!activeVersion) {
          activeVersion = remote;
          storage.set(activeKey, activeVersion);
          return remote;
        }

        if (remote !== activeVersion) {
          if (shouldShow(remote)) {
            if (typeof options.onUpdateAvailable === 'function') {
              try { options.onUpdateAvailable(remote, instance); } catch (err) { /* noop */ }
            }
            if (options.showBanner) showBanner(remote);
          }

          // Instala el nuevo Service Worker en segundo plano.
          if (registration) registration.update().catch(() => {});
        } else if (banner) {
          hideBanner();
        }

        return remote;
      } catch (err) {
        return null;
      } finally {
        checking = false;
      }
    }

    function tick() {
      if (!document.hidden) checkNow();
    }

    /* --------------------------- Ciclo de vida ------------------------- */
    function start() {
      if (destroyed || started) return instance;

      started = true;
      timerId = window.setInterval(tick, intervalMs);

      if (!visibilityHandler) {
        visibilityHandler = () => {
          if (!document.hidden) checkNow();
        };
        document.addEventListener('visibilitychange', visibilityHandler);
      }

      return instance;
    }

    function stop() {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }

      if (visibilityHandler) {
        document.removeEventListener('visibilitychange', visibilityHandler);
        visibilityHandler = null;
      }

      started = false;
      return instance;
    }

    function destroy() {
      destroyed = true;
      stop();

      if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
      banner = null;
      pendingVersion = null;
    }

    /* ------------------------------ Arranque --------------------------- */
    async function init() {
      const stored = storage.get(activeKey);

      let remote = null;
      try { remote = await fetchRemoteVersion(); } catch (err) { /* offline */ }
      if (destroyed) return;

      activeVersion = remote || stored || null;
      if (activeVersion) storage.set(activeKey, activeVersion);

      await initServiceWorker();
      if (destroyed) return;

      if (options.autoStart) start();
    }

    const instance = {
      checkNow,
      start,
      stop,
      destroy,
      getActiveVersion: () => activeVersion,
      getPendingVersion: () => pendingVersion,
      getIntervalMs: () => intervalMs,
      options
    };

    ensureStyles();
    init();

    return instance;
  }

  /* ------------------------- API pública ------------------------------ */
  let defaultInstance = null;

  const api = {
    LIB_VERSION,

    create(options = {}) {
      return createInstance(options);
    },

    init(options = {}) {
      if (defaultInstance) defaultInstance.destroy();
      defaultInstance = createInstance(options);
      return defaultInstance;
    },

    checkNow() {
      return defaultInstance ? defaultInstance.checkNow() : Promise.resolve(null);
    },

    getActiveVersion() {
      return defaultInstance ? defaultInstance.getActiveVersion() : null;
    },

    getPendingVersion() {
      return defaultInstance ? defaultInstance.getPendingVersion() : null;
    },

    destroy() {
      if (defaultInstance) {
        defaultInstance.destroy();
        defaultInstance = null;
      }
    }
  };

  window.PukiVersionChecker = api;
})();
