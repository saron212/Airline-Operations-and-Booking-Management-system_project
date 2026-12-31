/**
 * Presentation Formatting Utility
 * Formats currencies, durations, dates, routes, and flight status values consistently.
 * @module Utils/Formatters
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  /**
   * Formats a numeric fare into clean USD string output.
   * @param {number} amount - Monetary value.
   * @param {boolean} [includeCents=false] - Whether to include two decimal places.
   * @returns {string} Formatted currency string (e.g. '$260' or '$260.00').
   */
  function formatCurrency(amount, includeCents) {
    const value = Number(amount);
    if (!Number.isFinite(value)) {
      return '$0';
    }
    const fractionDigits = includeCents ? 2 : Number.isInteger(value) ? 0 : 2;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits
    }).format(value);
  }

  /**
   * Formats flight duration from integer minutes into human-readable hours and minutes.
   * @param {number} totalMinutes - Duration in minutes.
   * @param {boolean} [compact=false] - Use compact '2h 10m' notation when true.
   * @returns {string} Formatted duration (e.g. '2 hours 10 minutes' or '2h 10m').
   */
  function formatDuration(totalMinutes, compact) {
    const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    if (compact) {
      return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
    }
    const hLabel = hours === 1 ? '1 hour' : `${hours} hours`;
    const mLabel = rem === 1 ? '1 minute' : `${rem} minutes`;
    return rem > 0 ? `${hLabel} ${mLabel}` : hLabel;
  }

  /**
   * Formats an ISO date string ('YYYY-MM-DD') into readable UK/IATA calendar form.
   * @param {string} isoDate - Calendar date string.
   * @returns {string} Formatted date (e.g. '20 November 2026').
   */
  function formatDate(isoDate) {
    const raw = String(isoDate || '').trim();
    const parts = raw.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return raw;
    }
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(dt);
  }

  /**
   * Builds a readable airport route string from airport codes.
   * @param {string} originCode - Origin IATA code.
   * @param {string} destCode - Destination IATA code.
   * @returns {string} Route label (e.g. 'Addis Ababa (ADD) to Nairobi (NBO)').
   */
  function formatRoute(originCode, destCode) {
    const airports = (root.Constants && root.Constants.AIRPORTS) || {};
    const orig = airports[originCode];
    const dest = airports[destCode];
    const origText = orig ? `${orig.city} (${orig.code})` : originCode;
    const destText = dest ? `${dest.city} (${dest.code})` : destCode;
    return `${origText} to ${destText}`;
  }

  /**
   * Formats segment stop count concisely.
   * @param {number} stops - Number of intermediate stops.
   * @returns {string} Stop summary.
   */
  function formatStops(stops) {
    const count = Math.max(0, Number(stops) || 0);
    if (count === 0) {
      return 'Non-stop';
    }
    return count === 1 ? '1 stop' : `${count} stops`;
  }

  /**
   * Formats available seat counts clearly for accessibility.
   * @param {number} seats - Available seats count.
   * @returns {string} Availability label.
   */
  function formatSeatAvailability(seats) {
    const count = Math.max(0, Number(seats) || 0);
    if (count === 0) {
      return 'Sold out';
    }
    if (count <= 5) {
      return `${count} seats remaining`;
    }
    return `${count} seats available`;
  }

  const Formatters = Object.freeze({
    formatCurrency,
    formatDuration,
    formatDate,
    formatRoute,
    formatStops,
    formatSeatAvailability
  });

  root.Formatters = Formatters;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Formatters;
  }
})(typeof window !== 'undefined' ? window : globalThis);

