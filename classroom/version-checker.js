/* =====================================================================
   PUKI · DETECTOR DE NUEVA VERSIÓN (módulo reutilizable)
   ---------------------------------------------------------------------
   Revisa periódicamente `version.json` y, si cambió, muestra un aviso
   amigable con "Recargar". No recarga nada por su cuenta ni interrumpe.

   Para reutilizarlo en otra app:
   - Copiar este archivo y el bloque `.puki-update` de styles.css.
   - Ajustar CHECK_INTERVAL_MS, VERSION_URL y TEXTS si hace falta.
   - Servir `version.json` con Cache-Control: no-store y excluirlo del SW.
   ===================================================================== */
(() => {
  'use strict';

  /* ----------------------------- Configuración ----------------------------- */
  // Pruebas: 15 s. Producción sugerida: 180000 o 300000.
  const CHECK_INTERVAL_MS = 15000;
  const VERSION_URL = './version.json';
  const ACTIVE_VERSION_KEY = 'puki_active_version';
  const DISMISSED_VERSION_KEY = 'puki_update_dismissed';

  const TEXTS = {
    title: 'Nueva versión disponible',
    message: 'Recarga para ver los últimos cambios.',
    reload: 'Recargar',
    later: 'Ahora no',
    reloading: 'Recargando…'
  };

  /* -------------------------------- Estado -------------------------------- */
  let activeVersion = null;
  let pendingVersion = null;
  let timerId = null;
  let checking = false;
  let banner = null;
  let registration = null;

  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch (err) { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch (err) { /* noop */ }
    }
  };

  /* ------------------------------ Versión remota --------------------------- */
  async function fetchRemoteVersion() {
    const url = new URL(VERSION_URL, window.location.href);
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

  /* --------------------------------- Aviso -------------------------------- */
  function ensureBanner() {
    if (banner) return banner;

    banner = document.createElement('div');
    banner.className = 'puki-update';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML = `
      <span class="puki-update__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/>
          <path d="M20.5 3.5V9H15"/>
        </svg>
      </span>
      <div class="puki-update__copy">
        <strong>${TEXTS.title}</strong>
        <p>${TEXTS.message}</p>
      </div>
      <button class="puki-update__reload" type="button">${TEXTS.reload}</button>
      <button class="puki-update__later" type="button">${TEXTS.later}</button>`;

    document.body.appendChild(banner);

    banner.querySelector('.puki-update__reload').addEventListener('click', reloadApp);
    banner.querySelector('.puki-update__later').addEventListener('click', dismissBanner);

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
    if (pendingVersion) storage.set(DISMISSED_VERSION_KEY, pendingVersion);
    hideBanner();
  }

  function shouldShow(version) {
    if (!version || version === activeVersion) return false;
    return version !== storage.get(DISMISSED_VERSION_KEY);
  }

  /* ------------------------------- Recarga -------------------------------- */
  async function reloadApp() {
    const reloadButton = banner && banner.querySelector('.puki-update__reload');
    if (reloadButton) {
      reloadButton.disabled = true;
      reloadButton.textContent = TEXTS.reloading;
    }

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          try { await reg.update(); } catch (err) { /* noop */ }

          if (reg.waiting) {
            await new Promise((resolve) => {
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
        }
      }
    } catch (err) { /* seguimos con la recarga normal */ }

    window.location.reload();
  }

  /* -------------------------------- Chequeo -------------------------------- */
  async function checkNow() {
    if (document.hidden || checking) return;

    checking = true;
    try {
      const remote = await fetchRemoteVersion();

      if (!activeVersion) {
        activeVersion = remote;
        storage.set(ACTIVE_VERSION_KEY, activeVersion);
        return;
      }

      if (remote !== activeVersion) {
        if (shouldShow(remote)) showBanner(remote);

        // Va instalando el nuevo Service Worker en segundo plano.
        if (registration) registration.update().catch(() => {});
      } else {
        hideBanner();
      }
    } catch (err) {
      // Sin conexión o version.json no disponible: no molestamos.
    } finally {
      checking = false;
    }
  }

  function start() {
    if (timerId) window.clearInterval(timerId);

    timerId = window.setInterval(() => {
      if (!document.hidden) checkNow();
    }, CHECK_INTERVAL_MS);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkNow();
    });
  }

  /* -------------------------------- Arranque ------------------------------- */
  async function init() {
    const stored = storage.get(ACTIVE_VERSION_KEY);

    let remote = null;
    try { remote = await fetchRemoteVersion(); } catch (err) { /* offline */ }

    activeVersion = remote || stored || null;
    if (activeVersion) storage.set(ACTIVE_VERSION_KEY, activeVersion);

    if ('serviceWorker' in navigator) {
      try { registration = await navigator.serviceWorker.getRegistration(); } catch (err) { /* noop */ }
    }

    start();
  }

  // API mínima para probar ciclos rápido desde la consola.
  window.PukiVersionChecker = {
    checkNow,
    getActiveVersion: () => activeVersion,
    getPendingVersion: () => pendingVersion,
    intervalMs: CHECK_INTERVAL_MS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
