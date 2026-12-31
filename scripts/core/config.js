/**
 * Runtime Configuration Module
 * Supplies environment defaults, search preferences, and depth-aware URL resolution
 * for nested passenger and staff routes.
 * @module Core/Config
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  const ROUTE_PATHS = Object.freeze({
    home: 'index.html',
    guide: 'pages/guide.html',
    searchFlights: 'pages/passenger/search-flights.html',
    flightDetails: 'pages/passenger/flight-details.html',
    bookingForm: 'pages/passenger/booking-form.html',
    bookingConfirmation: 'pages/passenger/booking-confirmation.html',
    bookingsList: 'pages/passenger/bookings-list.html',
    bookingCancellation: 'pages/passenger/booking-cancellation.html',
    checkIn: 'pages/passenger/check-in.html',
    boardingPass: 'pages/passenger/boarding-pass.html',
    flightStatus: 'pages/passenger/flight-status.html',
    contact: 'pages/passenger/contact.html',
    staffLogin: 'pages/staff/login.html',
    staffDashboard: 'pages/staff/dashboard.html'
  });

  /**
   * Computes relative prefix ('', '../', or '../../') for the active HTML document path.
   * @param {string} [pathname] - Optional pathname override for testing.
   * @returns {string} Relative prefix to repository root.
   */
  function getRootPrefix(pathname) {
    const rawPath =
      typeof pathname === 'string'
        ? pathname
        : global.location && typeof global.location.pathname === 'string'
          ? global.location.pathname
          : '';
    const normalized = rawPath.replace(/\\/g, '/');

    if (/\/pages\/(passenger|staff)\//i.test(normalized)) {
      return '../../';
    }
    if (/\/pages\//i.test(normalized)) {
      return '../';
    }
    return '';
  }

  /**
   * Resolves a named route key with optional query parameters relative to the current page.
   * @param {string} routeKey - Key in ROUTE_PATHS.
   * @param {Object<string, string|number>} [queryParams] - Optional query params to append.
   * @param {string} [pathname] - Optional pathname override.
   * @returns {string} Resolved relative URL.
   */
  function resolveRoute(routeKey, queryParams, pathname) {
    const target = ROUTE_PATHS[routeKey];
    if (!target) {
      return getRootPrefix(pathname) + ROUTE_PATHS.home;
    }
    const prefix = getRootPrefix(pathname);
    let url = prefix + target;

    if (queryParams && typeof queryParams === 'object') {
      const search = new URLSearchParams();
      Object.keys(queryParams).forEach((key) => {
        const value = queryParams[key];
        if (value !== undefined && value !== null && String(value).trim() !== '') {
          search.set(key, String(value).trim());
        }
      });
      const qs = search.toString();
      if (qs) {
        url += '?' + qs;
      }
    }
    return url;
  }

  const Config = Object.freeze({
    ENVIRONMENT: 'academic-demo',
    STORAGE_PREFIX: 'skypulse_',
    DEFAULT_SAMPLE_DATE: '2026-11-20',
    DEFAULT_FLIGHT_ID: 'ET-302',
    DEFAULT_HUB_CODE: 'ADD',
    STORAGE_VERSION: 1,

    FEATURES: Object.freeze({
      enableStoragePersistence: true,
      enableSearchHistory: true,
      enableProgressiveEnhancement: true,
      showTimezoneTag: true
    }),

    SEARCH_DEFAULTS: Object.freeze({
      origin: 'ADD',
      destination: '',
      departureDate: '2026-11-20',
      cabinClass: 'economy-standard',
      stops: 'all',
      sortBy: 'departure-asc',
      passengers: 1
    }),

    ROUTE_PATHS,
    getRootPrefix,
    resolveRoute
  });

  root.Config = Config;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Config;
  }
})(typeof window !== 'undefined' ? window : globalThis);

