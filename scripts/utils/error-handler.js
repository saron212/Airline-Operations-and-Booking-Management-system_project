/**
 * Structured Error Handling Utility
 * Captures and formats runtime, validation, and storage errors without leaking
 * raw exceptions or polluting the browser console with debug logs.
 * @module Utils/ErrorHandler
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});
  const errorLog = [];

  /**
   * Builds a normalized application Error instance carrying error code and timestamp.
   * @param {string} message - Human-readable description of the error.
   * @param {string} [code] - Standard code from SkyPulse.Constants.ERROR_CODES.
   * @param {Object} [details] - Extra diagnostic metadata.
   * @returns {Error} Enriched Error object.
   */
  function createError(message, code, details) {
    const Constants = root.Constants || { ERROR_CODES: { UNKNOWN: 'ERR_UNKNOWN' } };
    const err = new Error(message || 'An unexpected error occurred.');
    err.name = 'SkyPulseError';
    err.code = code || Constants.ERROR_CODES.UNKNOWN;
    err.details = details || null;
    err.timestamp = new Date().toISOString();
    return err;
  }

  /**
   * Records an error in memory and optionally renders an accessible status alert.
   * @param {Error|string} error - Error object or string message.
   * @param {string} [context='App'] - Module or flow where the error originated.
   * @param {HTMLElement|null} [alertContainer] - Optional element for accessible UI output.
   * @returns {Object} Recorded error entry.
   */
  function handle(error, context, alertContainer) {
    const Constants = root.Constants || {
      ERROR_CODES: { UNKNOWN: 'ERR_UNKNOWN' },
      LIMITS: { MAX_ERROR_LOG: 50 }
    };

    const message = error instanceof Error ? error.message : String(error || 'Unknown error');
    const code = error && error.code ? error.code : Constants.ERROR_CODES.UNKNOWN;

    const entry = {
      id: 'err_' + Date.now() + '_' + errorLog.length,
      context: context || 'General',
      code,
      message,
      timestamp: new Date().toISOString()
    };

    errorLog.push(entry);
    const maxEntries = (Constants.LIMITS && Constants.LIMITS.MAX_ERROR_LOG) || 50;
    if (errorLog.length > maxEntries) {
      errorLog.shift();
    }

    if (alertContainer && typeof alertContainer.textContent === 'string') {
      renderAlert(alertContainer, message, 'error');
    }

    return entry;
  }

  /**
   * Renders a safe text-only status or alert banner inside a target element.
   * @param {HTMLElement} container - Target container element.
   * @param {string} message - Message to announce to screen readers and users.
   * @param {'error'|'info'|'success'} [level='info'] - Alert severity marker.
   * @returns {void}
   */
  function renderAlert(container, message, level) {
    if (!container) {
      return;
    }
    const kind = level || 'info';
    container.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    container.setAttribute('aria-live', kind === 'error' ? 'assertive' : 'polite');
    container.dataset.alertLevel = kind;
    container.hidden = !message;
    container.textContent = message || '';
  }

  /**
   * Marks or clears inline ARIA validity attributes on a single form control.
   * @param {HTMLElement} field - Input or select element.
   * @param {string|null} message - Error text or null/empty to clear.
   * @returns {void}
   */
  function setFieldValidity(field, message) {
    if (!field || typeof field.setAttribute !== 'function') {
      return;
    }
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (typeof field.setCustomValidity === 'function') {
        field.setCustomValidity(message);
      }
    } else {
      field.removeAttribute('aria-invalid');
      if (typeof field.setCustomValidity === 'function') {
        field.setCustomValidity('');
      }
    }
  }

  /**
   * Returns a shallow copy of captured in-memory errors.
   * @returns {Array<Object>} Error log entries.
   */
  function getLog() {
    return errorLog.slice();
  }

  /**
   * Clears the in-memory error log.
   * @returns {void}
   */
  function clearLog() {
    errorLog.length = 0;
  }

  const ErrorHandler = Object.freeze({
    createError,
    handle,
    renderAlert,
    setFieldValidity,
    getLog,
    clearLog
  });

  root.ErrorHandler = ErrorHandler;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
  }
})(typeof window !== 'undefined' ? window : globalThis);

