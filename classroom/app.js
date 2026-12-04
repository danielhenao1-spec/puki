/* =====================================================================
   PUKI PLAYGROUND · app.js
   SPA de una sola página: Patio (hub) → Estante (materia) → Lightbox.
   JavaScript puro, sin dependencias. Todo el catálogo y las URLs se
   configuran en CATALOGO_PUKI (abajo).
   ===================================================================== */

'use strict';

/* =====================================================================
   1 · CATÁLOGO CENTRALIZADO
   ---------------------------------------------------------------------
   Para ACTIVAR una práctica basta con poner su URL (string).
   Con url: null se muestra como "Pronto" (insignia + aviso amigable).
   Nota: el recurso local del Día de Gracias se llama
   "icon-dia-de-gracias.webp" (equivalente al icon-thanksgiving.webp
   del brief).
   ===================================================================== */
const CATALOGO_PUKI = {
  matematica: {
    nombre: 'Matemática',
    fondo: 'recursos/fondo-matematica.webp',
    practicas: [
      {
        id: 'conociendo-los-numeros',
        titulo: 'Conociendo los Números',
        icono: 'recursos/icon-conociendo-los-numeros.webp',
        url: null
      },
      {
        id: 'aprendiendo-a-sumar',
        titulo: 'Aprendiendo a Sumar',
        icono: 'recursos/icon-aprendiendo-a-sumar.webp',
        url: null
      },
      {
        id: 'mayor-y-menor',
        titulo: 'Mayor y Menor',
        icono: 'recursos/icon-mayor-y-menor.webp',
        url: null
      },
      {
        id: 'centena-decena-unidad',
        titulo: 'Centena, Decena y Unidad',
        icono: 'recursos/icon-centena-decena-unidad.webp',
        url: null
      }
    ]
  },

  lenguaje: {
    nombre: 'Lenguaje',
    fondo: 'recursos/fondo-lenguaje.webp',
    practicas: [
      {
        id: 'separando-en-silabas',
        titulo: 'Separando en Sílabas',
        icono: 'recursos/icon-separando-en-silabas.webp',
        url: null
      }
      /* Los slots 2 y 3 quedan con sus píldoras blancas limpias. */
    ]
  },

  proyectos: {
    nombre: 'Proyectos',
    fondo: 'recursos/fondo-proyectos.webp',
    practicas: [
      {
        id: 'cocina-magica',
        titulo: 'Cocina Mágica',
        icono: 'recursos/icon-cocina-magica.webp',
        url: 'https://puki-blue.vercel.app/cocina-magica/'
      },
      {
        id: 'meet-the-masters',
        titulo: 'Meet The Masters',
        icono: 'recursos/icon-meet-the-masters.webp',
        url: 'https://puki-blue.vercel.app/meet-the-masters/'
      },
      {
        id: 'meet-the-masters-carrusel',
        titulo: 'Masters Carrusel',
        icono: 'recursos/icon-meet-the-masters-carrusel.webp',
        url: 'https://puki-blue.vercel.app/meet-the-masters/carrusel/'
      },
      {
        id: '5-sentidos',
        titulo: 'Los 5 Sentidos',
        icono: 'recursos/icon-5-sentidos.webp',
        url: null
      }
    ]
  },

  efemerides: {
    nombre: 'Efemérides',
    fondo: 'recursos/fondo-efemerides.webp',
    practicas: [
      {
        id: 'los-elfos-de-santa',
        titulo: 'Los Elfos de Santa',
        icono: 'recursos/icon-los-elfos-de-santa.webp',
        url: null
      },
      {
        id: 'dia-mundial-amabilidad',
        titulo: 'Día Mundial de la Amabilidad',
        icono: 'recursos/icon-dia-mundial-de-la-amabilidad.webp',
        url: 'https://puki-blue.vercel.app/dia-mundial-amabilidad/'
      },
      {
        id: 'dia-de-gracias',
        titulo: 'Día de Gracias',
        icono: 'recursos/icon-dia-de-gracias.webp',
        url: 'https://puki-blue.vercel.app/dia-de-gracias/'
      },
      {
        id: 'dia-de-la-alimentacion',
        titulo: 'Día de la Alimentación',
        icono: 'recursos/icon-dia-de-la-alimentacion.webp',
        url: 'https://puki-blue.vercel.app/dia-de-la-alimentacion/'
      },
      {
        id: 'la-noche-del-nacimiento',
        titulo: 'La Noche del Nacimiento',
        icono: 'recursos/icon-la-noche-del-nacimiento.webp',
        url: 'https://puki-blue.vercel.app/la-noche-del-nacimiento/'
      }
    ]
  }
};

/* Prácticas visibles por página (los 3 slots de la repisa). */
const PRACTICAS_POR_PAGINA = 3;

/* =====================================================================
   2 · ESTADO Y REFERENCIAS
   ===================================================================== */
const state = {
  view: 'hub',            // 'hub' | 'station'
  subject: null,          // clave de CATALOGO_PUKI
  page: 0,                // página del estante
  sound: true,            // efectos de interfaz
  moving: false,          // bloqueo durante transiciones
  lightboxOpen: false
};

const $ = (sel) => document.querySelector(sel);

const stage         = $('#stage');
const viewHub       = $('#viewHub');
const viewStation   = $('#viewStation');
const hubDoor       = $('#hubDoor');
const yellowVideo   = $('#yellowVideo');
const hubSceneA     = $('#hubSceneA');
const hubSceneB     = $('#hubSceneB');
const doorHit       = $('#doorHit');
const helloBubble   = $('#helloBubble');
const sparkles      = $('#sparkles');
const seasonBtn     = $('#seasonBtn');
const seasonPanel   = $('#seasonPanel');
const seasonGrid    = $('#seasonGrid');
const seasonBackdrop = $('#seasonBackdrop');
const seasonLabel   = $('#seasonLabel');
const seasonAutoTag = $('#seasonAutoTag');
const seasonAuto    = $('#seasonAuto');
const seasonAutoHint = $('#seasonAutoHint');
const calBtn        = $('#calBtn');
const calBtnLabel   = $('#calBtnLabel');
const calBtnDate    = $('#calBtnDate');
const viewCalendar  = $('#viewCalendar');
const calHomeBtn    = $('#calHomeBtn');
const calHomeLabel  = $('#calHomeLabel');
const calLang       = viewCalendar ? viewCalendar.querySelector('.cal-lang') : null;
const calSentence   = $('#calSentence');
const calTodayBtn   = $('#calTodayBtn');
const calTodayLabel = $('#calTodayLabel');
const calWeekdays   = $('#calWeekdays');
const calMonths     = $('#calMonths');
const calDays       = $('#calDays');
const stationBg     = $('#stationBg');
const slotsEl       = $('#slots');
const dotsEl        = $('#dots');
const prevBtn       = $('#prevBtn');
const nextBtn       = $('#nextBtn');
const homeBtn       = $('#homeBtn');
const installBtn    = $('#installBtn');
const installHelp   = $('#installHelp');
const hud           = $('.hud');
const fullscreenBtn = $('#fullscreenBtn');
const soundBtn      = $('#soundBtn');
const toast         = $('#toast');
const toastTitle    = toast.querySelector('.toast__copy strong');
const toastMsg      = toast.querySelector('.toast__copy p');
const lightbox      = $('#lightbox');
const lbFrame       = $('#lightboxFrame');
const lbLoader      = $('#lightboxLoader');
const loaderText    = $('#loaderText');
const exitBtn       = $('#exitBtn');
const boot          = $('#boot');

/* =====================================================================
   3 · UTILIDADES
   ===================================================================== */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Evita inyección al construir las plantillas de los slots. */
const esc = (str) => String(str).replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
));

/** Busca una práctica por id dentro de una materia. */
function findPractice(subjectKey, id) {
  const subject = CATALOGO_PUKI[subjectKey];
  if (!subject) return null;
  return subject.practicas.find((p) => p.id === id) || null;
}

/* =====================================================================
   4 · SONIDO (WebAudio, sin archivos externos)
   ===================================================================== */
const Sound = (() => {
  let ctx = null;

  function audioContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch (err) { return null; }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, opts = {}) {
    if (!state.sound) return;
    const c = audioContext();
    if (!c) return;

    const {
      to = freq,
      dur = 0.12,
      type = 'sine',
      gain = 0.05,
      delay = 0
    } = opts;

    try {
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freq), t0);
      if (to && to !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
      }

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(g).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    } catch (err) { /* silencio: el audio es opcional */ }
  }

  return {
    tap()   { tone(620, { to: 900, dur: 0.085, type: 'triangle', gain: 0.045 }); },
    open()  { [523.25, 659.25, 783.99].forEach((f, i) => tone(f, { dur: 0.16, gain: 0.05, delay: i * 0.055 })); },
    home()  { [783.99, 659.25, 523.25].forEach((f, i) => tone(f, { dur: 0.15, gain: 0.048, delay: i * 0.055 })); },
    soon()  { tone(466.16, { to: 392, dur: 0.16, type: 'triangle', gain: 0.045 }); tone(392, { to: 329.63, dur: 0.22, type: 'triangle', gain: 0.035, delay: 0.12 }); },
    hello() { [659.25, 987.77, 1318.51].forEach((f, i) => tone(f, { dur: 0.18, gain: 0.045, delay: i * 0.07 })); },
    chime() { tone(880, { dur: 0.12, gain: 0.045 }); tone(1174.66, { dur: 0.18, gain: 0.04, delay: 0.09 }); },
    swipe() { tone(320, { to: 620, dur: 0.14, gain: 0.03 }); },
    // Calendario: tonos sintetizados, sin archivos externos.
    calendarMonth() {
      tone(392, { to: 523.25, dur: 0.14, type: 'triangle', gain: 0.045 });
      tone(523.25, { dur: 0.13, gain: 0.028, delay: 0.045 });
    },
    calendarWeekday() {
      tone(587.33, { dur: 0.13, type: 'sine', gain: 0.045 });
      tone(880, { dur: 0.1, type: 'sine', gain: 0.022, delay: 0.03 });
    },
    calendarDay() {
      tone(880, { to: 1046.5, dur: 0.08, type: 'triangle', gain: 0.035 });
    },
    calendarChime() {
      [659.25, 987.77].forEach((f, i) => tone(f, { dur: 0.18, gain: 0.042, delay: i * 0.09 }));
    }
  };
})();

/* =====================================================================
   5 · VIDEO DE YELLOW (ahorro de recursos)
   ===================================================================== */
function playYellow() {
  if (!yellowVideo) return;
  const p = yellowVideo.play();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}

function pauseYellow() {
  if (!yellowVideo) return;
  try { yellowVideo.pause(); } catch (err) { /* noop */ }
}

/* =====================================================================
   6 · AVISO AMIGABLE (toast)
   ===================================================================== */
let toastTimer = 0;

function showToast(title, message, duration = 4200) {
  if (typeof title === 'string') toastTitle.textContent = title;
  if (typeof message === 'string') toastMsg.textContent = message;

  clearTimeout(toastTimer);
  toast.classList.add('is-on');
  toastTimer = setTimeout(hideToast, duration);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('is-on');
}

toast.addEventListener('click', hideToast);

/* =====================================================================
   6b · PWA · INSTALACIÓN DE LA APP
   ---------------------------------------------------------------------
   El botón de instalar vive sobre el césped del patio y sólo se muestra
   cuando la vista activa es el Patio y la app NO está instalada.
   ===================================================================== */
const INSTALL_STORAGE_KEY = 'puki_app_installed';
let deferredInstallPrompt = null;

/** ¿La app ya corre como aplicación instalada (o se instaló antes)? */
function estaInstalada() {
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  const fullscreen = window.matchMedia('(display-mode: fullscreen)').matches;
  const iosStandalone = window.navigator.standalone === true;

  let stored = false;
  try {
    stored = localStorage.getItem(INSTALL_STORAGE_KEY) === '1';
  } catch (err) { /* almacenamiento bloqueado */ }

  return standalone || fullscreen || iosStandalone || stored;
}

/** Muestra u oculta el botón según la vista y el estado de instalación. */
function syncInstallButton() {
  if (!installBtn) return;

  const visible = state.view === 'hub' && !state.lightboxOpen && !estaInstalada();

  installBtn.classList.toggle('is-visible', visible);
  installBtn.setAttribute('aria-hidden', String(!visible));
  installBtn.tabIndex = visible ? 0 : -1;
}

/** Marca la app como instalada y oculta el botón del césped. */
function markAppInstalled() {
  try { localStorage.setItem(INSTALL_STORAGE_KEY, '1'); } catch (err) { /* noop */ }

  deferredInstallPrompt = null;

  if (installBtn) {
    installBtn.classList.remove('is-visible');
    installBtn.setAttribute('aria-hidden', 'true');
    installBtn.tabIndex = -1;
  }
}

/* --- Modal de instrucciones (sólo como respaldo) --- */
let installHelpOpener = null;

function openInstallHelp() {
  if (!installHelp || installHelp.classList.contains('is-open')) return;

  installHelpOpener = document.activeElement;
  installHelp.classList.add('is-open');
  installHelp.setAttribute('aria-hidden', 'false');

  const viewport = document.getElementById('viewport');
  if (viewport) viewport.inert = true;

  setTimeout(() => {
    const first = installHelp.querySelector('.install-help__ok')
      || installHelp.querySelector('[data-install-close]');
    if (first) first.focus({ preventScroll: true });
  }, 80);

  Sound.tap();
}

function closeInstallHelp() {
  if (!installHelp || !installHelp.classList.contains('is-open')) return;

  installHelp.classList.remove('is-open');
  installHelp.setAttribute('aria-hidden', 'true');

  const viewport = document.getElementById('viewport');
  if (viewport && !state.lightboxOpen) viewport.inert = false;

  if (installHelpOpener && installHelpOpener.isConnected) {
    installHelpOpener.focus({ preventScroll: true });
  }
  installHelpOpener = null;
}

/**
 * Prioridad 1: diálogo nativo del navegador.
 * Fallback: modal de instrucciones SOLO si no hay beforeinstallprompt.
 */
async function instalarPuki() {
  Sound.tap();

  if (estaInstalada()) {
    syncInstallButton();
    return;
  }

  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null; // el evento sólo se puede usar una vez

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;

      if (choice && choice.outcome === 'accepted') {
        markAppInstalled();
      }
      // Si la rechaza, el botón sigue en el césped y no aparece el modal.
    } catch (err) {
      // Caso excepcional: el prompt nativo falló; mostramos las instrucciones.
      openInstallHelp();
    }

    syncInstallButton();
    return;
  }

  // Sin prompt disponible (Safari/iOS, escritorio sin soporte, etc.)
  openInstallHelp();
}

/** Service Worker: instalación PWA + caché del patio. */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(window.location.protocol)) return;

  navigator.serviceWorker.register('./sw.js').catch(() => { /* sin SW: la app sigue funcionando */ });
}

function setupPwa() {
  if (!installBtn) return;

  installBtn.addEventListener('click', instalarPuki);

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;

    // Si el navegador ofrece instalar, la app NO está instalada: limpia una
    // marca vieja (por ejemplo, de una instalación que ya se desinstaló).
    try { localStorage.removeItem(INSTALL_STORAGE_KEY); } catch (err) { /* noop */ }

    syncInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    markAppInstalled();
  });

  // El modal de instrucciones se cierra con la X, el fondo o «¡Entendido!».
  if (installHelp) {
    installHelp.addEventListener('click', (event) => {
      if (event.target.closest('[data-install-close]')) closeInstallHelp();
    });
  }

  ['(display-mode: standalone)', '(display-mode: fullscreen)'].forEach((query) => {
    const mq = window.matchMedia(query);
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', syncInstallButton);
    else if (typeof mq.addListener === 'function') mq.addListener(syncInstallButton);
  });

  syncInstallButton();
  registerServiceWorker();
}

/* =====================================================================
   6c · SELECTOR DE TEMPORADA DEL PATIO
   ---------------------------------------------------------------------
   Cambia sólo la imagen del escenario; el hueco transparente de la casita,
   el video de Yellow y los hotspots del arco quedan intactos.
   ===================================================================== */
const SEASON_STORAGE_KEY = 'puki_season_theme';

const TEMPORADAS = [
  {
    id: 'soleado',
    nombre: 'Día Soleado',
    corto: 'Soleado',
    archivo: 'recursos/puki-fondo-classroom.webp'
  },
  {
    id: 'navidad',
    nombre: 'Navidad',
    corto: 'Navidad',
    archivo: 'recursos/puki-fondo-classroom-navidad-hd.webp'
  },
  {
    id: 'clases',
    nombre: 'Vuelta a Clases',
    corto: 'Clases',
    archivo: 'recursos/puki-fondo-classroom-clases.webp'
  },
  {
    id: 'carnaval',
    nombre: 'Carnaval',
    corto: 'Carnaval',
    archivo: 'recursos/puki-fondo-classroom-carnaval.webp'
  },
  {
    id: 'guacamayos',
    nombre: 'Guacamayos (Caracas)',
    corto: 'Guacamayos',
    archivo: 'recursos/puki-fondo-classroom-guacamayos.webp'
  },
  {
    id: 'lluvias',
    nombre: 'Temporada de Lluvias',
    corto: 'Lluvias',
    archivo: 'recursos/puki-fondo-classroom-lluvias.webp'
  }
];

let seasonMode = 'auto';     // 'auto' | 'manual'
let currentSeason = 'soleado';
let sceneFront = 'a';        // qué capa está visible
let sceneToken = 0;          // evita carreras al cambiar rápido
const seasonImageCache = new Map();

function temporadaPorId(id) {
  return TEMPORADAS.find((t) => t.id === id) || TEMPORADAS[0];
}

/** Temporada sugerida según el mes del calendario. */
function temporadaAutomatica(date = new Date()) {
  const mes = date.getMonth() + 1;

  if (mes === 12) return 'navidad';
  if (mes === 2) return 'carnaval';
  if (mes === 9 || mes === 10) return 'clases';
  if (mes >= 5 && mes <= 8) return 'lluvias';
  if (mes === 1 || mes === 11) return 'guacamayos';
  return 'soleado';
}

/** Lee la preferencia: 'auto' o el id de una temporada manual. */
function leerTemporadaGuardada() {
  try {
    const saved = localStorage.getItem(SEASON_STORAGE_KEY);
    if (saved === 'auto') return { mode: 'auto', id: temporadaAutomatica() };
    if (saved && TEMPORADAS.some((t) => t.id === saved)) {
      return { mode: 'manual', id: saved };
    }
  } catch (err) { /* almacenamiento bloqueado */ }

  // Primera visita: el patio abre con el fondo clásico Soleado.
  // El modo automático se activa desde el panel de temporadas.
  return { mode: 'manual', id: 'soleado' };
}

/** Carga (y cachea) una imagen antes de mostrarla. */
function precargarImagen(src) {
  if (seasonImageCache.has(src)) return seasonImageCache.get(src);

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });

  seasonImageCache.set(src, promise);
  return promise;
}

/** Crossfade de 420 ms entre las dos capas del escenario. */
async function cambiarEscena(src, animate = true) {
  if (!hubSceneA || !hubSceneB) return;

  const front = sceneFront === 'a' ? hubSceneA : hubSceneB;
  if (front.getAttribute('src') === src) return;

  const back = sceneFront === 'a' ? hubSceneB : hubSceneA;
  const token = ++sceneToken;

  try {
    await precargarImagen(src);
  } catch (err) {
    return; // si falla, se queda el fondo actual
  }
  if (token !== sceneToken) return;

  back.src = src;

  if (!animate) {
    back.style.transition = 'none';
    front.style.transition = 'none';
  }

  void back.offsetWidth; // fuerza el reflow antes del cambio de opacidad

  back.classList.add('is-front');
  front.classList.remove('is-front');
  sceneFront = sceneFront === 'a' ? 'b' : 'a';

  if (!animate) {
    requestAnimationFrame(() => {
      back.style.transition = '';
      front.style.transition = '';
    });
  }
}

function renderSeasonGrid() {
  if (!seasonGrid) return;

  seasonGrid.innerHTML = TEMPORADAS.map((t) => `
    <button class="season-card" type="button" data-season="${t.id}"
            title="${esc(t.nombre)}" aria-label="${esc(t.nombre)}" aria-pressed="false">
      <span class="season-card__thumb">
        <img src="${esc(t.archivo)}" alt="" decoding="async" draggable="false">
        <span class="season-card__check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>
        </span>
      </span>
      <span class="season-card__name">${esc(t.corto)}</span>
    </button>`).join('');
}

function updateSeasonUI() {
  const theme = temporadaPorId(currentSeason);

  if (seasonLabel) seasonLabel.textContent = theme.corto;

  if (seasonBtn) {
    seasonBtn.title = `${theme.nombre} · Cambiar el ambiente del patio`;
    seasonBtn.classList.toggle('is-auto', seasonMode === 'auto');
  }

  if (seasonAutoTag) seasonAutoTag.hidden = seasonMode !== 'auto';

  if (seasonAuto) {
    seasonAuto.classList.toggle('is-on', seasonMode === 'auto');
    seasonAuto.setAttribute('aria-pressed', String(seasonMode === 'auto'));
  }

  if (seasonAutoHint) {
    const auto = temporadaPorId(temporadaAutomatica());
    seasonAutoHint.textContent = `Según la fecha · ahora ${auto.nombre}`;
  }

  if (seasonGrid) {
    seasonGrid.querySelectorAll('.season-card').forEach((card) => {
      const active = card.dataset.season === currentSeason;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
    });
  }
}

function aplicarTemporada(id, { animate = true, mode = seasonMode, persist = false } = {}) {
  const theme = temporadaPorId(id);

  seasonMode = mode;
  currentSeason = theme.id;

  updateSeasonUI();
  cambiarEscena(theme.archivo, animate);

  if (persist) {
    try {
      localStorage.setItem(SEASON_STORAGE_KEY, mode === 'auto' ? 'auto' : theme.id);
    } catch (err) { /* noop */ }
  }
}

function selectSeason(id) {
  if (!TEMPORADAS.some((t) => t.id === id)) return;

  aplicarTemporada(id, { animate: true, mode: 'manual', persist: true });
  Sound.chime();
  closeSeasonPanel();
}

function selectAutoSeason() {
  aplicarTemporada(temporadaAutomatica(), { animate: true, mode: 'auto', persist: true });
  Sound.chime();
  closeSeasonPanel();
}

function openSeasonPanel() {
  if (!seasonPanel || seasonPanel.classList.contains('is-open')) return;

  seasonPanel.classList.add('is-open');
  seasonPanel.setAttribute('aria-hidden', 'false');
  if (seasonBackdrop) seasonBackdrop.classList.add('is-on');
  if (seasonBtn) seasonBtn.setAttribute('aria-expanded', 'true');

  Sound.tap();

  setTimeout(() => {
    const target = (seasonGrid && seasonGrid.querySelector('.season-card.is-active')) || seasonAuto;
    if (target) target.focus({ preventScroll: true });
  }, 70);
}

function closeSeasonPanel() {
  if (!seasonPanel || !seasonPanel.classList.contains('is-open')) return;

  seasonPanel.classList.remove('is-open');
  seasonPanel.setAttribute('aria-hidden', 'true');
  if (seasonBackdrop) seasonBackdrop.classList.remove('is-on');
  if (seasonBtn) {
    seasonBtn.setAttribute('aria-expanded', 'false');
    seasonBtn.focus({ preventScroll: true });
  }
}

function toggleSeasonPanel() {
  if (!seasonPanel) return;
  if (seasonPanel.classList.contains('is-open')) closeSeasonPanel();
  else openSeasonPanel();
}

function setupSeasons() {
  if (!seasonBtn || !seasonPanel) return;

  renderSeasonGrid();

  const saved = leerTemporadaGuardada();
  seasonMode = saved.mode;
  currentSeason = saved.id;

  // Deja el fondo elegido en ambas capas, sin fundido en el arranque.
  const theme = temporadaPorId(currentSeason);
  if (hubSceneA) hubSceneA.src = theme.archivo;
  if (hubSceneB) hubSceneB.src = theme.archivo;

  updateSeasonUI();

  seasonBtn.addEventListener('click', toggleSeasonPanel);

  seasonPanel.addEventListener('click', (event) => {
    if (event.target.closest('[data-season-close]')) {
      closeSeasonPanel();
      return;
    }

    if (event.target.closest('.season-auto')) {
      selectAutoSeason();
      return;
    }

    const card = event.target.closest('.season-card');
    if (card) selectSeason(card.dataset.season);
  });

  if (seasonBackdrop) seasonBackdrop.addEventListener('click', closeSeasonPanel);

  // Precarga silenciosa de las 6 portadas.
  const preload = () => TEMPORADAS.forEach((t) => precargarImagen(t.archivo).catch(() => {}));
  if ('requestIdleCallback' in window) {
    requestIdleCallback(preload, { timeout: 2500 });
  } else {
    setTimeout(preload, 1200);
  }
}

/* =====================================================================
   6e · CALENDARIO BILINGÜE DE RUTINA DIARIA (sin audio)
   ---------------------------------------------------------------------
   Estructura bilingüe preparada para audio futuro: cada día/mes tiene un
   campo `audio` (hoy null). Para conectar locuciones más adelante basta
   con rellenar esos campos y reproducirlos en `selectCalendarChip`.
   ===================================================================== */
const CALENDARIO = {
  weekdays: [
    { id: 'lunes', es: 'Lunes', en: 'Monday', audio: null },
    { id: 'martes', es: 'Martes', en: 'Tuesday', audio: null },
    { id: 'miercoles', es: 'Miércoles', en: 'Wednesday', audio: null },
    { id: 'jueves', es: 'Jueves', en: 'Thursday', audio: null },
    { id: 'viernes', es: 'Viernes', en: 'Friday', audio: null },
    { id: 'sabado', es: 'Sábado', en: 'Saturday', audio: null },
    { id: 'domingo', es: 'Domingo', en: 'Sunday', audio: null }
  ],
  months: [
    { id: 'enero', es: 'Enero', en: 'January', icon: '🎆', audio: null },
    { id: 'febrero', es: 'Febrero', en: 'February', icon: '🎭', audio: null },
    { id: 'marzo', es: 'Marzo', en: 'March', icon: '🌱', audio: null },
    { id: 'abril', es: 'Abril', en: 'April', icon: '🐣', audio: null },
    { id: 'mayo', es: 'Mayo', en: 'May', icon: '🌸', audio: null },
    { id: 'junio', es: 'Junio', en: 'June', icon: '☀️', audio: null },
    { id: 'julio', es: 'Julio', en: 'July', icon: '🎓', audio: null },
    { id: 'agosto', es: 'Agosto', en: 'August', icon: '🏖️', audio: null },
    { id: 'septiembre', es: 'Septiembre', en: 'September', icon: '🎒', audio: null },
    { id: 'octubre', es: 'Octubre', en: 'October', icon: '🍂', audio: null },
    { id: 'noviembre', es: 'Noviembre', en: 'November', icon: '🦃', audio: null },
    { id: 'diciembre', es: 'Diciembre', en: 'December', icon: '🎄', audio: null }
  ],
  i18n: {
    es: {
      locale: 'es-ES',
      sentence: (weekday, day, month) => `Hoy es ${weekday}, ${day} de ${month}`,
      ui: {
        calendar: 'Calendario',
        openCalendar: 'Abrir el calendario',
        patio: 'Patio',
        patioAria: 'Volver al patio',
        today: 'Hoy',
        todayAria: 'Volver al día de hoy',
        weekdays: 'Días de la semana',
        months: 'Meses del año',
        days: 'Días del mes',
        viewAria: 'Calendario de rutina diaria'
      }
    },
    en: {
      locale: 'en-US',
      sentence: (weekday, day, month) => `Today is ${weekday}, ${month} ${day}`,
      ui: {
        calendar: 'Calendar',
        openCalendar: 'Open the calendar',
        patio: 'Playground',
        patioAria: 'Back to the playground',
        today: 'Today',
        todayAria: 'Back to today',
        weekdays: 'Days of the week',
        months: 'Months of the year',
        days: 'Days of the month',
        viewAria: 'Daily routine calendar'
      }
    }
  }
};

const CALENDAR_LANG_KEY = 'puki_calendar_lang';

const calendarState = {
  lang: 'es',
  today: { weekday: 0, month: 0, day: 1 },
  selected: { weekday: 0, month: 0, day: 1 }
};

function leerIdiomaCalendario() {
  try {
    const saved = localStorage.getItem(CALENDAR_LANG_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch (err) { /* almacenamiento bloqueado */ }
  return 'es';
}

function resetCalendarToday() {
  const now = new Date();
  const today = {
    weekday: (now.getDay() + 6) % 7, // 0 = lunes
    month: now.getMonth(),
    day: now.getDate()
  };
  calendarState.today = { ...today };
  calendarState.selected = { ...today };
}

/** Sincroniza el día de la semana con la fecha seleccionada. */
function syncCalendarWeekday() {
  const year = new Date().getFullYear();
  const date = new Date(year, calendarState.selected.month, calendarState.selected.day);
  calendarState.selected.weekday = (date.getDay() + 6) % 7;
}

function formatearFechaCorta(lang, date = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
      day: 'numeric',
      month: 'short'
    });
    return fmt.format(date).replace('.', '').replace(',', '');
  } catch (err) {
    return `${date.getDate()}/${date.getMonth() + 1}`;
  }
}

function updateHubCalendarButton() {
  if (!calBtn || !calBtnLabel || !calBtnDate) return;

  const t = CALENDARIO.i18n[calendarState.lang];
  calBtnLabel.textContent = t.ui.calendar;
  calBtnDate.textContent = formatearFechaCorta(calendarState.lang);
  calBtn.setAttribute('aria-label', t.ui.openCalendar);
  calBtn.title = `${t.ui.calendar} · ${t.ui.openCalendar}`;
}

function renderCalendar() {
  if (!calWeekdays || !calMonths || !calDays) return;

  const lang = calendarState.lang;
  const t = CALENDARIO.i18n[lang];
  const sel = calendarState.selected;
  const today = calendarState.today;

  const chipClass = (selected, isToday) => {
    let cls = 'cal-chip';
    if (selected) cls += ' is-selected';
    if (isToday) cls += ' is-today';
    return cls;
  };

  const todayWord = lang === 'es' ? 'hoy' : 'today';
  const ariaWithToday = (label, isToday) => `${label}${isToday ? ` (${todayWord})` : ''}`;

  calWeekdays.innerHTML = CALENDARIO.weekdays.map((item, index) => `
    <button class="${chipClass(index === sel.weekday, index === today.weekday)}"
            type="button" data-cal-kind="weekday" data-cal-index="${index}"
            aria-label="${esc(ariaWithToday(item[lang], index === today.weekday))}"
            aria-pressed="${index === sel.weekday}">${esc(item[lang])}</button>`).join('');

  calMonths.innerHTML = CALENDARIO.months.map((item, index) => `
    <button class="${chipClass(index === sel.month, index === today.month)}"
            type="button" data-cal-kind="month" data-cal-index="${index}"
            aria-label="${esc(ariaWithToday(item[lang], index === today.month))}"
            aria-pressed="${index === sel.month}">
      <span class="cal-chip__emoji" aria-hidden="true">${item.icon}</span>
      <span class="cal-chip__name">${esc(item[lang])}</span>
    </button>`).join('');

  const year = new Date().getFullYear();
  const daysInMonth = new Date(year, sel.month + 1, 0).getDate();

  // Si el día seleccionado ya no existe en este mes, ajusta al último válido.
  if (sel.day > daysInMonth) {
    sel.day = daysInMonth;
    syncCalendarWeekday();
  }

  const firstWeekday = (new Date(year, sel.month, 1).getDay() + 6) % 7; // 0 = lunes
  const isTodayMonth = sel.month === today.month;
  const dayCells = [];

  // Celdas vacías para que el día 1 caiga bajo su columna real.
  for (let i = 0; i < firstWeekday; i += 1) {
    dayCells.push('<span class="cal-day-empty" aria-hidden="true"></span>');
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isSelected = day === sel.day;
    const isToday = isTodayMonth && day === today.day;
    const ariaLabel = isToday ? `${day} (${todayWord})` : String(day);
    dayCells.push(`
      <button class="${chipClass(isSelected, isToday)}" type="button"
              data-cal-kind="date" data-cal-day="${day}"
              aria-pressed="${isSelected}" aria-label="${ariaLabel}">${day}</button>`);
  }

  // Rejilla estable de 6 filas × 7 columnas.
  while (dayCells.length < 42) {
    dayCells.push('<span class="cal-day-empty" aria-hidden="true"></span>');
  }

  calDays.innerHTML = dayCells.join('');

  calSentence.textContent = t.sentence(
    CALENDARIO.weekdays[sel.weekday][lang],
    sel.day,
    CALENDARIO.months[sel.month][lang]
  );

  calWeekdays.setAttribute('aria-label', t.ui.weekdays);
  calMonths.setAttribute('aria-label', t.ui.months);
  calDays.setAttribute('aria-label', t.ui.days);
  viewCalendar.setAttribute('aria-label', t.ui.viewAria);

  calHomeLabel.textContent = t.ui.patio;
  calHomeBtn.setAttribute('aria-label', t.ui.patioAria);
  calTodayLabel.textContent = t.ui.today;
  calTodayBtn.setAttribute('aria-label', t.ui.todayAria);

  viewCalendar.querySelectorAll('.cal-lang__btn').forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  updateHubCalendarButton();
}

function setCalendarLang(lang) {
  if (!CALENDARIO.i18n[lang] || lang === calendarState.lang) return;

  calendarState.lang = lang;
  try { localStorage.setItem(CALENDAR_LANG_KEY, lang); } catch (err) { /* noop */ }
  Sound.calendarChime();
  renderCalendar();
}

async function openCalendar() {
  if (state.moving || state.view !== 'hub') return;

  state.moving = true;
  closeSeasonPanel();
  pauseYellow();

  resetCalendarToday();
  renderCalendar();

  viewHub.classList.remove('is-active');
  viewCalendar.classList.add('is-active');
  state.view = 'calendar';
  document.body.dataset.view = 'calendar';
  syncInstallButton();

  await wait(520);
  state.moving = false;
}

async function closeCalendar() {
  if (state.moving || state.view !== 'calendar') return;

  state.moving = true;

  viewCalendar.classList.remove('is-active');
  viewHub.classList.add('is-active');
  state.view = 'hub';
  document.body.dataset.view = 'hub';
  syncInstallButton();
  playYellow();
  updateHubCalendarButton();

  await wait(520);
  state.moving = false;
}

function setupCalendar() {
  if (!calBtn || !viewCalendar) return;

  calendarState.lang = leerIdiomaCalendario();
  resetCalendarToday();
  renderCalendar();

  calBtn.addEventListener('click', openCalendar);
  calHomeBtn.addEventListener('click', closeCalendar);

  calTodayBtn.addEventListener('click', () => {
    resetCalendarToday();
    Sound.calendarChime();
    renderCalendar();
  });

  if (calLang) {
    calLang.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-lang]');
      if (btn) setCalendarLang(btn.dataset.lang);
    });
  }

  viewCalendar.addEventListener('click', (event) => {
    const chip = event.target.closest('.cal-chip');
    if (!chip) return;

    const kind = chip.dataset.calKind;
    let focusSelector = '';

    if (kind === 'weekday') {
      const index = Number(chip.dataset.calIndex);
      if (!Number.isInteger(index)) return;
      calendarState.selected.weekday = index;
      focusSelector = `.cal-chip[data-cal-kind="weekday"][data-cal-index="${index}"]`;
      Sound.calendarWeekday();
    } else if (kind === 'month') {
      const index = Number(chip.dataset.calIndex);
      if (!Number.isInteger(index)) return;

      const year = new Date().getFullYear();
      const daysInMonth = new Date(year, index + 1, 0).getDate();

      calendarState.selected.month = index;
      calendarState.selected.day = Math.min(calendarState.selected.day, daysInMonth);
      syncCalendarWeekday();

      focusSelector = `.cal-chip[data-cal-kind="month"][data-cal-index="${index}"]`;
      Sound.calendarMonth();
    } else if (kind === 'date') {
      const day = Number(chip.dataset.calDay);
      if (!Number.isInteger(day)) return;

      calendarState.selected.day = day;
      syncCalendarWeekday();

      focusSelector = `.cal-chip[data-cal-kind="date"][data-cal-day="${day}"]`;
      Sound.calendarDay();
    } else {
      return;
    }

    const viaKeyboard = event.detail === 0;
    renderCalendar();

    if (viaKeyboard) {
      const same = viewCalendar.querySelector(focusSelector);
      if (same) same.focus({ preventScroll: true });
    }
  });
}

/* =====================================================================
   7 · SLOTS DEL ESTANTE
   ===================================================================== */

/**
 * Dibuja los 3 slots de la página actual.
 * - Icono 3D encima de la repisa.
 * - Título HTML dentro de la píldora blanca.
 * - Insignia "Pronto" si la práctica no tiene URL.
 */
function renderSlots() {
  const subject = CATALOGO_PUKI[state.subject];
  if (!subject) return;

  const start = state.page * PRACTICAS_POR_PAGINA;
  const visibles = subject.practicas.slice(start, start + PRACTICAS_POR_PAGINA);

  slotsEl.innerHTML = '';

  for (let i = 0; i < PRACTICAS_POR_PAGINA; i += 1) {
    const slot = document.createElement('div');
    slot.className = `slot slot--${i + 1}`;

    const practica = visibles[i];

    if (!practica) {
      slot.classList.add('slot--empty');
      slot.setAttribute('aria-hidden', 'true');
      slotsEl.appendChild(slot);
      continue;
    }

    const activa = Boolean(practica.url);
    slot.classList.add('is-filled');

    slot.innerHTML = `
      <button class="slot__btn" type="button"
              data-practice="${esc(practica.id)}"
              aria-label="${esc(practica.titulo)}${activa ? '' : ' (próximamente)'}">
        <span class="slot__float" style="--float-delay:${(i * 0.55).toFixed(2)}s">
          <img class="slot__icon" src="${esc(practica.icono)}" alt="" draggable="false" decoding="async">
          ${activa ? '' : `
          <span class="slot__badge">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.6l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>
            Pronto
          </span>`}
        </span>
        <span class="slot__pill">
          <span class="slot__label">${esc(practica.titulo)}</span>
        </span>
      </button>`;

    slotsEl.appendChild(slot);
  }

  requestAnimationFrame(fitLabels);
}

/** Caben exactamente los nombres (1 línea) sin salirse de la píldora. */
function fitLabels() {
  const labels = slotsEl.querySelectorAll('.slot__label');

  labels.forEach((label) => {
    const pill = label.parentElement;
    if (!pill) return;

    const cs = getComputedStyle(pill);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const maxW = pill.clientWidth - padX - 3;
    const maxH = pill.clientHeight - 3;

    if (maxW <= 0 || maxH <= 0) return;

    label.style.fontSize = '';
    let size = parseFloat(getComputedStyle(label).fontSize);
    if (!Number.isFinite(size)) return;

    let guard = 0;
    while ((label.scrollWidth > maxW || label.scrollHeight > maxH) && size > 8 && guard < 90) {
      size -= 0.5;
      label.style.fontSize = `${size.toFixed(2)}px`;
      guard += 1;
    }
  });
}

/** Enciende / atenúa las flechas según el número de páginas. */
function updateArrows() {
  const subject = CATALOGO_PUKI[state.subject];
  if (!subject) return;

  const pages = Math.max(1, Math.ceil(subject.practicas.length / PRACTICAS_POR_PAGINA));
  const sinPaginas = pages <= 1;

  [prevBtn, nextBtn].forEach((btn) => {
    btn.classList.toggle('is-disabled', sinPaginas);
    btn.setAttribute('aria-disabled', String(sinPaginas));
    btn.setAttribute(
      'aria-label',
      sinPaginas
        ? 'No hay más prácticas en esta materia'
        : (btn === prevBtn ? 'Prácticas anteriores' : 'Más prácticas')
    );
  });
}

/** Puntos indicadores (sólo si hay más de una página). */
function renderDots() {
  const subject = CATALOGO_PUKI[state.subject];
  if (!subject) { dotsEl.innerHTML = ''; return; }

  const pages = Math.max(1, Math.ceil(subject.practicas.length / PRACTICAS_POR_PAGINA));
  if (pages <= 1) { dotsEl.innerHTML = ''; return; }

  dotsEl.innerHTML = Array.from({ length: pages }, (_, i) => {
    const activo = i === state.page;
    return `<button class="dot${activo ? ' is-active' : ''}" type="button" data-page="${i}"
              aria-label="Página ${i + 1} de ${pages}"${activo ? ' aria-current="true"' : ''}></button>`;
  }).join('');
}

/* =====================================================================
   8 · NAVEGACIÓN ENTRE VISTAS
   ===================================================================== */
async function openSubject(key) {
  if (state.moving || state.view !== 'hub') return;

  const subject = CATALOGO_PUKI[key];
  if (!subject) return;

  state.moving = true;
  Sound.open();
  closeSeasonPanel();

  state.subject = key;
  state.page = 0;

  stationBg.src = subject.fondo;
  stationBg.alt = `Panel de ${subject.nombre}`;
  viewStation.setAttribute('aria-label', `Prácticas de ${subject.nombre}`);

  renderSlots();
  updateArrows();
  renderDots();

  pauseYellow();

  // Las etiquetas de hover no deben quedar encendidas al cambiar de vista.
  viewHub.querySelectorAll('.arch-tag.is-on').forEach((tag) => tag.classList.remove('is-on'));

  viewHub.classList.remove('is-active');
  viewStation.classList.add('is-active');

  state.view = 'station';
  document.body.dataset.view = 'station';
  syncInstallButton();

  requestAnimationFrame(() => requestAnimationFrame(fitLabels));

  await wait(520);
  state.moving = false;
}

async function goHome() {
  if (state.moving || state.view !== 'station') return;

  state.moving = true;
  Sound.home();

  viewStation.classList.remove('is-active');
  viewHub.classList.add('is-active');

  state.view = 'hub';
  state.subject = null;
  document.body.dataset.view = 'hub';
  syncInstallButton();

  playYellow();

  await wait(480);
  state.moving = false;
}

/**
 * Cambia de página con animación de deslizamiento.
 * @param {number} target índice de página destino
 * @param {number} dir  1 = siguiente, -1 = anterior
 */
async function goToPage(target, dir) {
  const subject = CATALOGO_PUKI[state.subject];
  if (!subject || state.moving) return;

  const pages = Math.max(1, Math.ceil(subject.practicas.length / PRACTICAS_POR_PAGINA));

  if (pages <= 1 || target < 0 || target >= pages || target === state.page) {
    return;
  }

  state.moving = true;
  Sound.swipe();

  slotsEl.style.transition = 'transform .17s ease-in, opacity .17s ease-in';
  slotsEl.style.transform = `translateX(${-dir * 3}cqw)`;
  slotsEl.style.opacity = '0';

  await wait(175);

  state.page = target;
  renderSlots();
  updateArrows();
  renderDots();

  slotsEl.style.transition = 'none';
  slotsEl.style.transform = `translateX(${dir * 3}cqw)`;
  void slotsEl.offsetWidth;

  slotsEl.style.transition = 'transform .28s cubic-bezier(.22, 1, .36, 1), opacity .28s ease-out';
  slotsEl.style.transform = 'translateX(0)';
  slotsEl.style.opacity = '1';

  await wait(300);

  slotsEl.style.transition = '';
  state.moving = false;
  fitLabels();
}

function changePage(dir) {
  const subject = CATALOGO_PUKI[state.subject];
  if (!subject) return;

  const pages = Math.max(1, Math.ceil(subject.practicas.length / PRACTICAS_POR_PAGINA));

  if (pages <= 1) {
    const btn = dir < 0 ? prevBtn : nextBtn;
    btn.classList.remove('is-wiggle');
    void btn.offsetWidth;
    btn.classList.add('is-wiggle');
    Sound.soon();
    setTimeout(() => btn.classList.remove('is-wiggle'), 460);
    return;
  }

  const target = (state.page + dir + pages) % pages;
  goToPage(target, dir);
}

/* =====================================================================
   9 · LIGHTBOX
   ===================================================================== */
let slowTimer = 0;
let hardTimer = 0;

function openLightbox(practica) {
  if (!practica || !practica.url) return;

  Sound.open();
  state.lightboxOpen = true;
  state.lastTrigger = document.activeElement;
  syncInstallButton();

  // Bloquea la interfaz de fondo mientras la aventura está abierta.
  const viewport = document.getElementById('viewport');
  if (viewport) viewport.inert = true;

  clearTimeout(slowTimer);
  clearTimeout(hardTimer);

  lightbox.classList.remove('is-ready');
  lbLoader.style.display = '';
  loaderText.textContent = 'Cargando la aventura…';

  lbFrame.title = practica.titulo;
  lbFrame.src = practica.url;

  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');

  // Mensajes de paciencia + red de seguridad si la app no avisa su carga.
  slowTimer = setTimeout(() => {
    loaderText.textContent = 'Esto puede tardar un poquito…';
  }, 6500);

  hardTimer = setTimeout(() => {
    lightbox.classList.add('is-ready');
  }, 16000);

  setTimeout(() => lightbox.focus({ preventScroll: true }), 60);
}

function closeLightbox() {
  if (!state.lightboxOpen) return;

  state.lightboxOpen = false;
  clearTimeout(slowTimer);
  clearTimeout(hardTimer);
  syncInstallButton();

  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');

  // Cortar audio/procesos de la práctica.
  lbFrame.src = 'about:blank';

  const viewport = document.getElementById('viewport');
  if (viewport) viewport.inert = false;

  Sound.home();

  setTimeout(() => {
    lightbox.classList.remove('is-ready');
    loaderText.textContent = 'Cargando la aventura…';

    // Devuelve el foco (y el contexto táctil) a la práctica de origen.
    if (state.lastTrigger && state.lastTrigger.isConnected) {
      state.lastTrigger.focus({ preventScroll: true });
    }
  }, 340);
}

lbFrame.addEventListener('load', () => {
  if (!state.lightboxOpen) return;
  lightbox.classList.add('is-ready');
  clearTimeout(slowTimer);
  clearTimeout(hardTimer);
});

/* =====================================================================
   10 · SALUDO A YELLOW
   ===================================================================== */
function greetYellow() {
  if (state.view !== 'hub') return;

  Sound.hello();

  hubDoor.classList.add('is-greeting');
  helloBubble.classList.remove('is-on');
  void helloBubble.offsetWidth;
  helloBubble.classList.add('is-on');

  for (let i = 0; i < 9; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'spark';

    const angle = (-140 + Math.random() * 100) * (Math.PI / 180);
    const distance = 4.5 + Math.random() * 7;

    spark.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(2)}cqw`);
    spark.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(2)}cqw`);
    spark.style.animationDelay = `${(Math.random() * 0.16).toFixed(2)}s`;

    sparkles.appendChild(spark);
    setTimeout(() => spark.remove(), 1400);
  }

  setTimeout(() => hubDoor.classList.remove('is-greeting'), 750);
  setTimeout(() => helloBubble.classList.remove('is-on'), 1800);
}

/* =====================================================================
   11 · PANTALLA COMPLETA Y SONIDO
   ===================================================================== */
async function toggleFullscreen() {
  const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
  const root = document.documentElement;

  try {
    if (!fsElement) {
      if (root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: 'hide' });
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      } else {
        throw new Error('unsupported');
      }
      Sound.chime();
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      Sound.tap();
    }
  } catch (err) {
    showToast('Pantalla completa', 'Tu navegador no permite pantalla completa. Prueba con el modo kiosco.');
  }
}

function syncFullscreenState() {
  const on = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  hud.classList.toggle('is-full', on);
  fullscreenBtn.setAttribute('aria-pressed', String(on));
  fullscreenBtn.setAttribute('aria-label', on ? 'Salir de pantalla completa' : 'Pantalla completa');
}

function applySound(on, silent) {
  state.sound = on;
  hud.classList.toggle('is-muted', !on);
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.setAttribute('aria-label', on ? 'Silenciar sonidos' : 'Activar sonidos');

  if (!silent) {
    try { localStorage.setItem('puki:sound', on ? '1' : '0'); } catch (err) { /* noop */ }
    if (on) Sound.chime();
  }
}

function loadSoundPreference() {
  let on = true;
  try {
    const saved = localStorage.getItem('puki:sound');
    if (saved === '0') on = false;
  } catch (err) { /* almacenamiento no disponible */ }
  applySound(on, true);
}

function toggleSound() {
  applySound(!state.sound, false);
}

/* =====================================================================
   12 · EVENTOS
   ===================================================================== */
document.addEventListener('DOMContentLoaded', init);

function init() {
  loadSoundPreference();
  syncFullscreenState();

  /* --- Hotspots del arco --- */
  viewHub.querySelector('.arch').addEventListener('click', (event) => {
    const hotspot = event.target.closest('.hotspot');
    if (!hotspot) return;
    openSubject(hotspot.dataset.subject);
  });

  /* --- Etiquetas flotantes sobre el arco --- */
  const archTags = new Map();
  viewHub.querySelectorAll('.arch-tag').forEach((tag) => {
    const match = tag.className.match(/arch-tag--(\w+)/);
    if (match) archTags.set(match[1], tag);
  });

  viewHub.querySelectorAll('.hotspot').forEach((hotspot) => {
    const tag = archTags.get(hotspot.dataset.subject);
    if (!tag) return;

    const show = () => tag.classList.add('is-on');
    const hide = () => tag.classList.remove('is-on');

    hotspot.addEventListener('pointerenter', show);
    hotspot.addEventListener('pointerleave', hide);
    hotspot.addEventListener('focus', show);
    hotspot.addEventListener('blur', hide);
  });

  /* --- Saludo a Yellow --- */
  doorHit.addEventListener('click', greetYellow);

  /* --- Volver al patio --- */
  homeBtn.addEventListener('click', goHome);

  /* --- Flechas --- */
  prevBtn.addEventListener('click', () => changePage(-1));
  nextBtn.addEventListener('click', () => changePage(1));

  /* --- Puntos --- */
  dotsEl.addEventListener('click', (event) => {
    const dot = event.target.closest('.dot');
    if (!dot) return;

    const target = Number(dot.dataset.page);
    if (!Number.isInteger(target) || target === state.page) return;

    goToPage(target, target > state.page ? 1 : -1);
  });

  /* --- Prácticas (delegación) --- */
  slotsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.slot__btn');
    if (!btn) return;

    const practica = findPractice(state.subject, btn.dataset.practice);
    if (!practica) return;

    if (!practica.url) {
      Sound.soon();
      btn.classList.remove('is-nope');
      void btn.offsetWidth;
      btn.classList.add('is-nope');
      setTimeout(() => btn.classList.remove('is-nope'), 460);
      showToast('¡Muy pronto!', '¡Estamos preparando esta aventura para ti!');
      return;
    }

    openLightbox(practica);
  });

  /* --- Controles globales --- */
  fullscreenBtn.addEventListener('click', toggleFullscreen);
  soundBtn.addEventListener('click', toggleSound);
  exitBtn.addEventListener('click', closeLightbox);

  document.addEventListener('fullscreenchange', syncFullscreenState);
  document.addEventListener('webkitfullscreenchange', syncFullscreenState);

  /* --- Teclado (apoyo para pizarra / pruebas) --- */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (installHelp && installHelp.classList.contains('is-open')) {
        event.preventDefault();
        closeInstallHelp();
        return;
      }

      if (seasonPanel && seasonPanel.classList.contains('is-open')) {
        event.preventDefault();
        closeSeasonPanel();
        return;
      }

      if (state.view === 'calendar') {
        event.preventDefault();
        closeCalendar();
        return;
      }

      if (state.lightboxOpen) {
        event.preventDefault();
        closeLightbox();
      } else if (state.view === 'station') {
        event.preventDefault();
        goHome();
      }
      return;
    }

    if (state.lightboxOpen || state.view !== 'station') return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      changePage(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      changePage(-1);
    }
  });

  /* --- Anti-accidentes táctiles --- */
  document.addEventListener('contextmenu', (event) => {
    if (event.target.closest('input, textarea')) return;
    event.preventDefault();
  });

  document.addEventListener('dragstart', (event) => event.preventDefault());

  /* --- Video y temporada automática al volver a la pestaña --- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseYellow();
      return;
    }

    if (state.view === 'hub') playYellow();
    updateHubCalendarButton();

    if (seasonMode === 'auto') {
      const auto = temporadaAutomatica();
      if (auto !== currentSeason) {
        aplicarTemporada(auto, { animate: true, mode: 'auto' });
      }
    }
  });

  /* --- Reajuste de títulos al cambiar de tamaño / rotar --- */
  if ('ResizeObserver' in window) {
    let raf = 0;
    const ro = new ResizeObserver(() => {
      if (state.view !== 'station') return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fitLabels);
    });
    ro.observe(stage);
  } else {
    window.addEventListener('resize', () => {
      if (state.view === 'station') fitLabels();
    });
  }

  /* --- Arranque --- */
  setupSeasons();
  setupCalendar();
  setupPwa();
  playYellow();
  hideBootSoon();
  preloadAssets();
}

/* =====================================================================
   13 · ARRANQUE Y PRECARGA
   ===================================================================== */
let bootHidden = false;

function hideBoot() {
  if (bootHidden || !boot) return;
  bootHidden = true;
  boot.classList.add('is-hidden');
  setTimeout(() => boot.remove(), 700);
}

function hideBootSoon() {
  if (document.readyState === 'complete') {
    setTimeout(hideBoot, 350);
  } else {
    window.addEventListener('load', () => setTimeout(hideBoot, 350), { once: true });
    // Red de seguridad si algún recurso tarda demasiado.
    setTimeout(hideBoot, 3200);
  }
}

/** Precarga fondos e iconos en tiempo libre (sin bloquear la primera vista). */
function preloadAssets() {
  const urls = [];
  Object.values(CATALOGO_PUKI).forEach((subject) => {
    urls.push(subject.fondo);
    subject.practicas.forEach((p) => urls.push(p.icono));
  });
  TEMPORADAS.forEach((t) => urls.push(t.archivo));
  urls.push('recursos/fondo-calendario.webp');

  const run = () => {
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(run, { timeout: 2500 });
  } else {
    setTimeout(run, 1200);
  }
}
