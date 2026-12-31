/**
 * Client Storage Service
 * Safe JSON persistence wrapper around `localStorage` with automatic in-memory fallback
 * for restricted contexts, offline `file://` testing, or headless unit verification.
 * @module Services/StorageService
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});
  const memoryStore = Object.create(null);

  /**
   * Detects whether `window.localStorage` is available and writable.
   * @returns {boolean} True when browser localStorage accepts reads and writes.
   */
  function isAvailable() {
    try {
      if (typeof global.localStorage === 'undefined' || global.localStorage === null) {
        return false;
      }
      const probeKey = '__skypulse_storage_probe__';
      global.localStorage.setItem(probeKey, '1');
      global.localStorage.removeItem(probeKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Retrieves and deserializes a stored item by key.
   * @template T
   * @param {string} key - Storage key.
   * @param {T} [defaultValue=null] - Fallback value when missing or unreadable.
   * @returns {T} Parsed value or fallback.
   */
  function get(key, defaultValue) {
    const fallback = defaultValue === undefined ? null : defaultValue;
    try {
      if (isAvailable()) {
        const raw = global.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      }
      return Object.prototype.hasOwnProperty.call(memoryStore, key)
        ? JSON.parse(memoryStore[key])
        : fallback;
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'StorageService.get');
      }
      return fallback;
    }
  }

  /**
   * Serializes and persists a value by key cleanly.
   * @param {string} key - Storage key.
   * @param {*} value - JSON-serializable payload.
   * @returns {boolean} True when persisted successfully.
   */
  function set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      if (isAvailable()) {
        global.localStorage.setItem(key, serialized);
      } else {
        memoryStore[key] = serialized;
      }
      return true;
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'StorageService.set');
      }
      return false;
    }
  }

  /**
   * Checks whether a key currently exists in storage.
   * @param {string} key - Storage key.
   * @returns {boolean} True when present.
   */
  function has(key) {
    try {
      if (isAvailable()) {
        return global.localStorage.getItem(key) !== null;
      }
      return Object.prototype.hasOwnProperty.call(memoryStore, key);
    } catch (e) {
      return false;
    }
  }

  /**
   * Removes a single key from storage.
   * @param {string} key - Storage key.
   * @returns {void}
   */
  function remove(key) {
    try {
      if (isAvailable()) {
        global.localStorage.removeItem(key);
      } else {
        delete memoryStore[key];
      }
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'StorageService.remove');
      }
    }
  }

  /**
   * Clears all SkyPulse-prefixed storage entries without disturbing unrelated keys.
   * @returns {void}
   */
  function clearAppStorage() {
    const prefix = (root.Config && root.Config.STORAGE_PREFIX) || 'skypulse_';
    try {
      if (isAvailable()) {
        const keysToDelete = [];
        for (let i = 0; i < global.localStorage.length; i += 1) {
          const k = global.localStorage.key(i);
          if (k && k.startsWith(prefix)) {
            keysToDelete.push(k);
          }
        }
        keysToDelete.forEach((k) => global.localStorage.removeItem(k));
      } else {
        Object.keys(memoryStore).forEach((k) => {
          if (k.startsWith(prefix)) {
            delete memoryStore[k];
          }
        });
      }
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'StorageService.clearAppStorage');
      }
    }
  }

  const StorageService = Object.freeze({
    isAvailable,
    get,
    set,
    has,
    remove,
    clearAppStorage
  });

  root.StorageService = StorageService;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageService;
  }
})(typeof window !== 'undefined' ? window : globalThis);

