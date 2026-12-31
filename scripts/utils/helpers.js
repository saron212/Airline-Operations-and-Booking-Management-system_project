/**
 * General Purpose DOM, URL, Pricing, and Collection Helpers
 * Provides safe DOM node construction, query parsing, cloning, and fare math.
 * @module Utils/Helpers
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  /**
   * Escapes special HTML characters in plain text strings.
   * @param {string} value - Unsafe text value.
   * @returns {string} Escaped string safe for attribute/text interpolation.
   */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Creates a DOM element cleanly using attribute bindings and text-safe child nodes.
   * Avoids HTML string injection vulnerabilities.
   * @param {string} tagName - Valid HTML tag name.
   * @param {Object<string, *>} [attrs] - Attributes or dataset map.
   * @param {Array<Node|string>|Node|string} [children] - Child nodes or text strings.
   * @returns {HTMLElement} Constructed element.
   */
  function createElement(tagName, attrs, children) {
    const doc = global.document;
    const el = doc.createElement(tagName);

    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach((key) => {
        const val = attrs[key];
        if (val === undefined || val === null || val === false) {
          return;
        }
        if (key === 'dataset' && typeof val === 'object') {
          Object.keys(val).forEach((dk) => {
            el.dataset[dk] = String(val[dk]);
          });
        } else if (val === true) {
          el.setAttribute(key, '');
        } else {
          el.setAttribute(key, String(val));
        }
      });
    }

    const list = Array.isArray(children) ? children : children !== undefined ? [children] : [];
    list.forEach((child) => {
      if (child === null || child === undefined) {
        return;
      }
      if (typeof child === 'string' || typeof child === 'number') {
        el.appendChild(doc.createTextNode(String(child)));
      } else {
        el.appendChild(child);
      }
    });

    return el;
  }

  /**
   * Parses URL query string parameters into a plain key-value object.
   * @param {string} [searchString] - Optional query string override.
   * @returns {Object<string, string>} Decoded parameter map.
   */
  function getQueryParams(searchString) {
    const raw =
      typeof searchString === 'string'
        ? searchString
        : global.location && typeof global.location.search === 'string'
          ? global.location.search
          : '';
    const params = new URLSearchParams(raw);
    const result = {};
    params.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  /**
   * Updates current browser URL query string smoothly without reloading the page.
   * @param {Object<string, string|number>} paramsObj - Query parameters to reflect in the URL.
   * @returns {void}
   */
  function replaceUrlQuery(paramsObj) {
    if (!global.history || typeof global.history.replaceState !== 'function' || !global.location) {
      return;
    }
    const search = new URLSearchParams();
    Object.keys(paramsObj || {}).forEach((key) => {
      const value = paramsObj[key];
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        search.set(key, String(value).trim());
      }
    });
    const qs = search.toString();
    const nextUrl = global.location.pathname + (qs ? '?' + qs : '') + (global.location.hash || '');
    global.history.replaceState(null, '', nextUrl);
  }

  /**
   * Creates an independent deep clone of JSON-serializable state objects.
   * @template T
   * @param {T} obj - Source value.
   * @returns {T} Cloned value.
   */
  function deepClone(obj) {
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(obj);
      } catch (e) {
        // Fallback below for environments without structuredClone on specific values
      }
    }
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Normalizes an uppercase code string safely.
   * @param {string} code - Raw input value.
   * @returns {string} Trimmed uppercase code.
   */
  function normalizeCode(code) {
    return String(code || '').trim().toUpperCase();
  }

  /**
   * Calculates itemized fare pricing for a cabin tier and passenger count.
   * @param {number} baseEconomyFare - One-way Economy Standard base fare in USD.
   * @param {number} taxesUsd - Taxes & airport charges per passenger in USD.
   * @param {number} [passengers=1] - Passenger count.
   * @param {number} [tierMultiplier=1] - Cabin tier multiplier.
   * @returns {{ baseFare: number, taxes: number, perPassengerTotal: number, subtotal: number, totalTaxes: number, grandTotal: number }} Pricing summary.
   */
  function calculateFareBreakdown(baseEconomyFare, taxesUsd, passengers, tierMultiplier) {
    const pax = Math.max(1, parseInt(passengers, 10) || 1);
    const mult = Number(tierMultiplier) > 0 ? Number(tierMultiplier) : 1;
    const baseFare = Math.round(Number(baseEconomyFare || 0) * mult);
    const taxes = Math.round(Number(taxesUsd || 0));
    const perPassengerTotal = baseFare + taxes;
    return {
      baseFare,
      taxes,
      perPassengerTotal,
      subtotal: baseFare * pax,
      totalTaxes: taxes * pax,
      grandTotal: perPassengerTotal * pax
    };
  }

  /**
   * Returns a debounce wrapper delaying calls until quiet window elapses.
   * @param {Function} fn - Callback function.
   * @param {number} [waitMs=200] - Debounce delay in milliseconds.
   * @returns {Function} Debounced wrapper.
   */
  function debounce(fn, waitMs) {
    let timerId = null;
    const delay = Number(waitMs) >= 0 ? Number(waitMs) : 200;
    return function debounced() {
      const args = arguments;
      const ctx = this;
      if (timerId !== null) {
        clearTimeout(timerId);
      }
      timerId = setTimeout(() => {
        timerId = null;
        fn.apply(ctx, args);
      }, delay);
    };
  }

  const Helpers = Object.freeze({
    escapeHtml,
    createElement,
    getQueryParams,
    replaceUrlQuery,
    deepClone,
    normalizeCode,
    calculateFareBreakdown,
    debounce
  });

  root.Helpers = Helpers;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Helpers;
  }
})(typeof window !== 'undefined' ? window : globalThis);

