/* =====================================================================
   Configuración del detector de versiones · Puki Playground
   La lógica vive en ../lib/version-checker/version-checker.js
   ===================================================================== */
(() => {
  'use strict';

  if (!window.PukiVersionChecker) return;

  window.pukiVersionChecker = window.PukiVersionChecker.init({
    versionUrl: './version.json',
    checkIntervalMs: 15000, // pruebas; producción: 180000 o 300000
    storagePrefix: 'puki',
    zIndex: 11000
  });
})();
