/**
 * Core Domain Constants Module
 * Defines immutable application-wide enums, airport metadata, regex patterns,
 * storage keys, fare rules, and validation limits shared across all modules.
 * @module Core/Constants
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  const Constants = Object.freeze({
    APP_NAME: 'SkyPulse Airlines',
    APP_VERSION: '1.0.0',
    DEFAULT_CURRENCY: 'USD',

    STORAGE_KEYS: Object.freeze({
      INITIALIZED: 'skypulse_initialized_v1',
      FLIGHTS: 'skypulse_flights_v1',
      BOOKINGS: 'skypulse_bookings_v1',
      CREW: 'skypulse_crew_v1',
      ASSIGNMENTS: 'skypulse_assignments_v1',
      CHECK_INS: 'skypulse_checkins_v1',
      USERS: 'skypulse_users_v1',
      SESSION: 'skypulse_session_v1',
      SEARCH_HISTORY: 'skypulse_search_history_v1',
      ERROR_LOG: 'skypulse_error_log_v1'
    }),

    AIRPORTS: Object.freeze({
      ADD: Object.freeze({
        code: 'ADD',
        icao: 'HAAB',
        city: 'Addis Ababa',
        country: 'Ethiopia',
        name: 'Addis Ababa Bole International Airport',
        timezone: 'EAT',
        terminal: 'Terminal 2'
      }),
      NBO: Object.freeze({
        code: 'NBO',
        icao: 'HKJK',
        city: 'Nairobi',
        country: 'Kenya',
        name: 'Nairobi Jomo Kenyatta International Airport',
        timezone: 'EAT',
        terminal: 'Terminal 1A'
      }),
      DXB: Object.freeze({
        code: 'DXB',
        icao: 'OMDB',
        city: 'Dubai',
        country: 'United Arab Emirates',
        name: 'Dubai International Airport',
        timezone: 'GST',
        terminal: 'Terminal 1'
      }),
      LHR: Object.freeze({
        code: 'LHR',
        icao: 'EGLL',
        city: 'London',
        country: 'United Kingdom',
        name: 'London Heathrow Airport',
        timezone: 'GMT',
        terminal: 'Terminal 2'
      }),
      JFK: Object.freeze({
        code: 'JFK',
        icao: 'KJFK',
        city: 'New York',
        country: 'United States',
        name: 'John F. Kennedy International Airport',
        timezone: 'EST',
        terminal: 'Terminal 4'
      }),
      JNB: Object.freeze({
        code: 'JNB',
        icao: 'FAOR',
        city: 'Johannesburg',
        country: 'South Africa',
        name: 'O.R. Tambo International Airport',
        timezone: 'SAST',
        terminal: 'Terminal A'
      })
    }),

    CABIN_CLASSES: Object.freeze({
      'economy-standard': Object.freeze({
        id: 'economy-standard',
        label: 'Economy Standard',
        priceMultiplier: 1.0,
        checkedBags: '2 pieces up to 23 kg each',
        cabinBags: '1 piece up to 7 kg',
        seatPolicy: 'Standard selection at check-in; sample allocation row 12A',
        changeFeeUsd: 100,
        refundableBase: false
      }),
      'economy-flex': Object.freeze({
        id: 'economy-flex',
        label: 'Economy Flex',
        priceMultiplier: 1.25,
        checkedBags: '2 pieces up to 23 kg each',
        cabinBags: '1 piece up to 7 kg',
        seatPolicy: 'Complimentary standard & preferred seat selection anytime',
        changeFeeUsd: 0,
        refundableBase: true
      }),
      'cloud-nine': Object.freeze({
        id: 'cloud-nine',
        label: 'Cloud Nine (Business)',
        priceMultiplier: 3.1,
        checkedBags: '2 pieces up to 32 kg each',
        cabinBags: '2 pieces up to 8 kg each',
        seatPolicy: 'Complimentary 180-degree lie-flat suite & priority boarding',
        changeFeeUsd: 0,
        refundableBase: true
      })
    }),

    FLIGHT_STATUS: Object.freeze({
      ON_TIME: 'On time',
      SCHEDULED: 'Scheduled',
      BOARDING: 'Boarding',
      DELAYED: 'Delayed',
      DEPARTED: 'Departed',
      ARRIVED: 'Arrived',
      CANCELLED: 'Cancelled'
    }),

    BOOKING_STATUS: Object.freeze({
      CONFIRMED: 'Confirmed',
      PENDING: 'Pending',
      CHECKED_IN: 'Checked in',
      CANCELLED: 'Cancelled'
    }),

    CREW_ROLES: Object.freeze({
      CAPTAIN: 'Captain',
      FIRST_OFFICER: 'First officer',
      CABIN_CREW: 'Cabin crew',
      FLIGHT_ENGINEER: 'Flight engineer'
    }),

    CREW_AVAILABILITY: Object.freeze({
      AVAILABLE: 'Available',
      ASSIGNED: 'Assigned',
      ON_LEAVE: 'On leave',
      REST: 'Rest'
    }),

    USER_ROLES: Object.freeze({
      ADMIN: 'admin',
      DISPATCHER: 'dispatcher',
      CREW_MANAGER: 'crew_manager',
      PASSENGER: 'passenger'
    }),

    SORT_OPTIONS: Object.freeze({
      DEPARTURE_ASC: 'departure-asc',
      PRICE_ASC: 'price-asc',
      PRICE_DESC: 'price-desc',
      DURATION_ASC: 'duration-asc'
    }),

    LIMITS: Object.freeze({
      MIN_PASSENGERS: 1,
      MAX_PASSENGERS: 9,
      PNR_LENGTH: 6,
      MAX_SEARCH_HISTORY: 6,
      MAX_ERROR_LOG: 50,
      TAX_RATIO: 0.15
    }),

    PATTERNS: Object.freeze({
      AIRPORT_CODE: /^[A-Z]{3}$/,
      FLIGHT_NUMBER: /^[A-Z]{2}-\d{3,4}$/,
      PNR: /^[A-Z0-9]{6}$/,
      CREW_ID: /^CR-\d{4}$/,
      EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      ISO_DATE: /^\d{4}-\d{2}-\d{2}$/,
      PHONE: /^[+]?[\d\s().-]{7,25}$/
    }),

    ERROR_CODES: Object.freeze({
      VALIDATION: 'ERR_VALIDATION',
      NOT_FOUND: 'ERR_NOT_FOUND',
      STORAGE: 'ERR_STORAGE',
      CONFLICT: 'ERR_CONFLICT',
      UNKNOWN: 'ERR_UNKNOWN'
    })
  });

  root.Constants = Constants;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Constants;
  }
})(typeof window !== 'undefined' ? window : globalThis);

