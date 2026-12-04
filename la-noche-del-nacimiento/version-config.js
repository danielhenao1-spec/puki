/* =====================================================================
   Configuración del detector de versiones · La Noche del Nacimiento
   La lógica vive en ../lib/version-checker/version-checker.js
   No se reescribe aquí: solo se eligen opciones y textos.
   ===================================================================== */
(() => {
  'use strict';

  if (!window.PukiVersionChecker) return;

  window.nocheVersionChecker = window.PukiVersionChecker.init({
    versionUrl: './version.json',

    // La pantalla del salón queda abierta horas. Cada 5 minutos basta y
    // no distrae. Para probar el aviso: baja el valor o usa
    // window.nocheVersionChecker.checkNow() en la consola.
    checkIntervalMs: 300000,

    // Único por app: evita compartir "versión activa" o "descartada"
    // con otras apps del mismo dominio.
    storagePrefix: 'la-noche-del-nacimiento',

    zIndex: 11000,

    texts: {
      title: 'Hay una versión nueva',
      message: 'Toca Recargar cuando termines la historia.',
      reload: 'Recargar',
      later: 'Ahora no',
      reloading: 'Recargando…'
    }
  });
})();
