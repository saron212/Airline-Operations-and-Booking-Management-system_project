/**
 * Application Core Bootstrapper
 * Initializes storage, seed state, and active page controllers once the DOM is ready.
 * @module Core/App
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});
  let initialized = false;
  const readyCallbacks = [];

  /**
   * Registers a callback executed once application initialization finishes.
   * Executes immediately when already initialized.
   * @param {Function} callback - Handler receiving initialization status.
   * @returns {void}
   */
  function onReady(callback) {
    if (typeof callback !== 'function') {
      return;
    }
    if (initialized) {
      try {
        callback();
      } catch (error) {
        if (root.ErrorHandler) {
          root.ErrorHandler.handle(error, 'App.onReady');
        }
      }
      return;
    }
    readyCallbacks.push(callback);
  }

  /**
   * Bootstraps demonstration seed data and invokes active page controllers safely.
   * @returns {boolean} True if initialization succeeded cleanly.
   */
  function init() {
    try {
      if (root.DataService && typeof root.DataService.initializeSeedData === 'function') {
        root.DataService.initializeSeedData(false);
      }

      if (global.document && global.document.documentElement) {
        global.document.documentElement.dataset.skypulseJs = 'active';
      }

      if (root.SearchController && typeof root.SearchController.init === 'function') {
        root.SearchController.init();
      }

      initialized = true;

      while (readyCallbacks.length > 0) {
        const fn = readyCallbacks.shift();
        try {
          fn();
        } catch (cbError) {
          if (root.ErrorHandler) {
            root.ErrorHandler.handle(cbError, 'App.readyCallback');
          }
        }
      }

      if (global.document && typeof global.CustomEvent === 'function') {
        global.document.dispatchEvent(new global.CustomEvent('skypulse:ready', { detail: { version: (root.Config && root.Config.STORAGE_VERSION) || 1 } }));
      }
      return true;
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'App.init');
      }
      return false;
    }
  }

  /**
   * Returns current bootstrap readiness state.
   * @returns {boolean} True once App.init() has completed.
   */
  function isReady() {
    return initialized;
  }

  /**
   * Re-initializes local demonstration data from SeedData and updates active controllers.
   * @returns {boolean} True if reset succeeded.
   */
  function resetDemoState() {
    try {
      if (!root.DataService || typeof root.DataService.resetData !== 'function') {
        return false;
      }
      const ok = root.DataService.resetData();
      if (ok && root.SearchController && typeof root.SearchController.init === 'function') {
        root.SearchController.init();
      }
      return ok;
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'App.resetDemoState');
      }
      return false;
    }
  }

  const App = Object.freeze({
    init,
    isReady,
    onReady,
    resetDemoState
  });

  root.App = App;

  if (global.document && typeof global.document.addEventListener === 'function') {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
  }
})(typeof window !== 'undefined' ? window : globalThis);

