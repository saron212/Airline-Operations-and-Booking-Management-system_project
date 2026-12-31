/**
 * Input & Domain Validation Utility
 * Provides pure boundary checks and structured `{ valid, error }` results for
 * passenger searches, flight records, booking fields, and crew identifiers.
 * @module Utils/Validators
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  function getConstants() {
    return root.Constants || {
      PATTERNS: {
        AIRPORT_CODE: /^[A-Z]{3}$/,
        FLIGHT_NUMBER: /^[A-Z]{2}-\d{3,4}$/,
        PNR: /^[A-Z0-9]{6}$/,
        CREW_ID: /^CR-\d{4}$/,
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        ISO_DATE: /^\d{4}-\d{2}-\d{2}$/,
        PHONE: /^[+]?[\d\s().-]{7,25}$/
      },
      LIMITS: { MIN_PASSENGERS: 1, MAX_PASSENGERS: 9 },
      CABIN_CLASSES: { 'economy-standard': {}, 'economy-flex': {}, 'cloud-nine': {} }
    };
  }

  /**
   * Validates a 3-letter IATA airport code.
   * @param {string} code - Airport code such as 'ADD' or 'NBO'.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validateAirportCode(code) {
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) {
      return { valid: false, error: 'Airport code is required.' };
    }
    if (!getConstants().PATTERNS.AIRPORT_CODE.test(normalized)) {
      return { valid: false, error: 'Enter a valid 3-letter IATA airport code (e.g. ADD, NBO).' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates an airline flight identifier such as 'ET-302'.
   * @param {string} flightId - Flight number.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validateFlightNumber(flightId) {
    const normalized = String(flightId || '').trim().toUpperCase();
    if (!normalized) {
      return { valid: false, error: 'Flight number is required.' };
    }
    if (!getConstants().PATTERNS.FLIGHT_NUMBER.test(normalized)) {
      return { valid: false, error: 'Flight number must follow format AA-123 (e.g. ET-302).' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates a 6-character booking reference (PNR).
   * @param {string} pnr - Alphanumeric PNR code.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validatePNR(pnr) {
    const normalized = String(pnr || '').trim().toUpperCase();
    if (!getConstants().PATTERNS.PNR.test(normalized)) {
      return { valid: false, error: 'Booking reference (PNR) must be 6 alphanumeric characters.' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates a crew identifier such as 'CR-1001'.
   * @param {string} crewId - Crew member code.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validateCrewId(crewId) {
    const normalized = String(crewId || '').trim().toUpperCase();
    if (!getConstants().PATTERNS.CREW_ID.test(normalized)) {
      return { valid: false, error: 'Crew ID must match format CR-1001.' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates an email address format.
   * @param {string} email - Email address string.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validateEmail(email) {
    const cleaned = String(email || '').trim();
    if (!cleaned || cleaned.length > 254 || !getConstants().PATTERNS.EMAIL.test(cleaned)) {
      return { valid: false, error: 'Enter a valid email address.' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates an ISO calendar date string (YYYY-MM-DD) and checks calendar validity.
   * @param {string} dateStr - ISO date string.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validateIsoDate(dateStr) {
    const cleaned = String(dateStr || '').trim();
    if (!getConstants().PATTERNS.ISO_DATE.test(cleaned)) {
      return { valid: false, error: 'Date must use YYYY-MM-DD format.' };
    }
    const parts = cleaned.split('-').map(Number);
    const parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    const matchesCalendar =
      parsed.getUTCFullYear() === parts[0] &&
      parsed.getUTCMonth() === parts[1] - 1 &&
      parsed.getUTCDate() === parts[2];

    if (!matchesCalendar) {
      return { valid: false, error: 'Selected date is not a valid calendar date.' };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates passenger count bounds (1 to 9).
   * @param {number|string} count - Requested seat count.
   * @returns {{ valid: boolean, error: string|null }} Validation result.
   */
  function validatePassengerCount(count) {
    const limits = getConstants().LIMITS;
    const num = Number(count);
    if (!Number.isInteger(num) || num < limits.MIN_PASSENGERS || num > limits.MAX_PASSENGERS) {
      return {
        valid: false,
        error: `Passengers must be an integer between ${limits.MIN_PASSENGERS} and ${limits.MAX_PASSENGERS}.`
      };
    }
    return { valid: true, error: null };
  }

  /**
   * Validates complete flight search form criteria.
   * Allows blank origin or destination for broad browsing while preventing identical routes.
   * @param {Object} criteria - Search inputs.
   * @param {string} [criteria.origin] - Origin IATA code.
   * @param {string} [criteria.destination] - Destination IATA code.
   * @param {string} [criteria.departureDate] - Departure date (YYYY-MM-DD).
   * @param {number|string} [criteria.passengers] - Seat count.
   * @param {string} [criteria.cabinClass] - Cabin key.
   * @param {number|string} [criteria.maxPrice] - Optional price ceiling.
   * @returns {{ valid: boolean, errors: Object<string, string> }} Structured validation report.
   */
  function validateSearchCriteria(criteria) {
    const input = criteria || {};
    const errors = {};
    const origin = String(input.origin || '').trim().toUpperCase();
    const destination = String(input.destination || '').trim().toUpperCase();

    if (origin) {
      const originCheck = validateAirportCode(origin);
      if (!originCheck.valid) {
        errors.origin = originCheck.error;
      }
    }

    if (destination) {
      const destCheck = validateAirportCode(destination);
      if (!destCheck.valid) {
        errors.destination = destCheck.error;
      }
    }

    if (origin && destination && origin === destination) {
      errors.destination = 'Origin and destination airports cannot be the same.';
    }

    if (input.departureDate !== undefined && String(input.departureDate).trim() !== '') {
      const dateCheck = validateIsoDate(input.departureDate);
      if (!dateCheck.valid) {
        errors.departureDate = dateCheck.error;
      }
    }

    if (input.passengers !== undefined && input.passengers !== '') {
      const paxCheck = validatePassengerCount(input.passengers);
      if (!paxCheck.valid) {
        errors.passengers = paxCheck.error;
      }
    }

    if (input.cabinClass && !getConstants().CABIN_CLASSES[input.cabinClass]) {
      errors.cabinClass = 'Selected cabin class is not recognized.';
    }

    if (input.maxPrice !== undefined && input.maxPrice !== '') {
      const priceNum = Number(input.maxPrice);
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        errors.maxPrice = 'Maximum price must be a positive dollar amount.';
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validates passenger contact details (shared contract helper for booking module).
   * @param {Object} passenger - Passenger details.
   * @returns {{ valid: boolean, errors: Object<string, string> }} Validation report.
   */
  function validatePassengerDetails(passenger) {
    const p = passenger || {};
    const errors = {};
    const fullName = String(p.fullName || '').trim();
    if (fullName.length < 2 || fullName.length > 100) {
      errors.fullName = 'Full name must be between 2 and 100 characters.';
    }
    const emailCheck = validateEmail(p.email);
    if (!emailCheck.valid) {
      errors.email = emailCheck.error;
    }
    const phone = String(p.phone || '').trim();
    if (!getConstants().PATTERNS.PHONE.test(phone)) {
      errors.phone = 'Enter a valid international phone number.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  const Validators = Object.freeze({
    validateAirportCode,
    validateFlightNumber,
    validatePNR,
    validateCrewId,
    validateEmail,
    validateIsoDate,
    validatePassengerCount,
    validateSearchCriteria,
    validatePassengerDetails
  });

  root.Validators = Validators;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validators;
  }
})(typeof window !== 'undefined' ? window : globalThis);

