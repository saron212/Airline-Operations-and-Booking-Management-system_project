/**
 * Core Data Service & Query Contracts
 * Initializes seed collections and provides shared read/query/write interfaces for
 * flights, airports, bookings, crew, assignments, and search history.
 * @module Services/DataService
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  function deps() {
    return {
      Constants: root.Constants,
      Config: root.Config,
      Storage: root.StorageService,
      SeedData: root.SeedData,
      Helpers: root.Helpers,
      ErrorHandler: root.ErrorHandler
    };
  }

  /**
   * Seeds storage once (or resets all collections when `force === true`).
   * @param {boolean} [force=false] - Force overwrite of existing stored records.
   * @returns {boolean} True when seed initialization completed without error.
   */
  function initializeSeedData(force) {
    const { Constants, Storage, SeedData, ErrorHandler } = deps();
    if (!Constants || !Storage || !SeedData) {
      return false;
    }

    try {
      const keys = Constants.STORAGE_KEYS;
      const alreadyInitialized = Boolean(Storage.get(keys.INITIALIZED, false));
      if (alreadyInitialized && !force) {
        return true;
      }

      const initial = SeedData.getInitialDataset();
      Storage.set(keys.FLIGHTS, initial.flights);
      Storage.set(keys.BOOKINGS, initial.bookings);
      Storage.set(keys.CREW, initial.crew);
      Storage.set(keys.ASSIGNMENTS, initial.assignments);
      Storage.set(keys.CHECK_INS, initial.checkIns);
      Storage.set(keys.USERS, initial.users);
      if (force || !Storage.has(keys.SEARCH_HISTORY)) {
        Storage.set(keys.SEARCH_HISTORY, []);
      }
      Storage.set(keys.INITIALIZED, true);
      return true;
    } catch (error) {
      if (ErrorHandler) {
        ErrorHandler.handle(error, 'DataService.initializeSeedData');
      }
      return false;
    }
  }

  /**
   * Resets all stored demo collections back to baseline seed values.
   * @returns {boolean} True when reset succeeds.
   */
  function resetData() {
    const { Storage } = deps();
    if (Storage) {
      Storage.clearAppStorage();
    }
    return initializeSeedData(true);
  }

  /**
   * Retrieves a stored collection safely, bootstrapping seed data if absent.
   * @param {string} storageKey - Key from Constants.STORAGE_KEYS.
   * @returns {Array<Object>} Shallow-cloned array of records.
   */
  function getCollection(storageKey) {
    const { Storage } = deps();
    initializeSeedData(false);
    const items = Storage ? Storage.get(storageKey, []) : [];
    return Array.isArray(items) ? items.slice() : [];
  }

  /**
   * Saves an updated collection back into client storage.
   * @param {string} storageKey - Key from Constants.STORAGE_KEYS.
   * @param {Array<Object>} items - Records to persist.
   * @returns {boolean} True when saved.
   */
  function saveCollection(storageKey, items) {
    const { Storage } = deps();
    return Boolean(Storage && Storage.set(storageKey, Array.isArray(items) ? items : []));
  }

  /**
   * Returns all airports configured in Core Constants as an array.
   * @returns {Array<Object>} Airport list sorted alphabetically by city.
   */
  function getAirports() {
    const { Constants } = deps();
    const map = (Constants && Constants.AIRPORTS) || {};
    return Object.keys(map)
      .map((code) => map[code])
      .sort((a, b) => a.city.localeCompare(b.city));
  }

  /**
   * Returns all flights currently stored in the demonstration catalog.
   * @returns {Array<Object>} Flight records.
   */
  function getAllFlights() {
    const { Constants } = deps();
    return getCollection(Constants.STORAGE_KEYS.FLIGHTS);
  }

  /**
   * Looks up a single flight by its case-insensitive flight identifier (e.g. 'ET-302').
   * @param {string} flightId - Flight identifier.
   * @returns {Object|null} Matching flight object or null.
   */
  function getFlightById(flightId) {
    const target = String(flightId || '').trim().toUpperCase();
    if (!target) {
      return null;
    }
    return getAllFlights().find((flight) => String(flight.flightId).toUpperCase() === target) || null;
  }

  /**
   * Computes cabin-adjusted flight pricing object without mutating the source flight record.
   * @param {Object} flight - Flight record.
   * @param {string} [cabinClass='economy-standard'] - Cabin tier key.
   * @returns {Object} Copy of flight enriched with computed fare breakdown.
   */
  function withCabinPricing(flight, cabinClass) {
    const { Constants, Helpers } = deps();
    const cabins = (Constants && Constants.CABIN_CLASSES) || {};
    const cabin = cabins[cabinClass] || cabins['economy-standard'] || { id: 'economy-standard', label: 'Economy Standard', priceMultiplier: 1 };
    const fare = Helpers
      ? Helpers.calculateFareBreakdown(flight.baseFareUsd, flight.taxesUsd, 1, cabin.priceMultiplier)
      : {
          baseFare: Math.round(flight.baseFareUsd * cabin.priceMultiplier),
          taxes: flight.taxesUsd,
          perPassengerTotal: Math.round(flight.baseFareUsd * cabin.priceMultiplier) + flight.taxesUsd
        };

    return Object.assign({}, flight, {
      selectedCabin: cabin.id,
      selectedCabinLabel: cabin.label,
      displayBaseFareUsd: fare.baseFare,
      displayTaxesUsd: fare.taxes,
      displayTotalUsd: fare.perPassengerTotal
    });
  }

  /**
   * Filters and sorts flights using validated search criteria.
   * @param {Object} [criteria] - Search & filter parameters.
   * @param {string} [criteria.origin] - Origin IATA code.
   * @param {string} [criteria.destination] - Destination IATA code.
   * @param {string} [criteria.departureDate] - Departure date ('YYYY-MM-DD').
   * @param {string} [criteria.cabinClass='economy-standard'] - Cabin tier key.
   * @param {string} [criteria.stops='all'] - 'all' | 'nonstop' | 'with-stops'.
   * @param {number|string} [criteria.maxPrice] - Max per-passenger fare USD.
   * @param {number|string} [criteria.passengers=1] - Required open seat count.
   * @param {string} [criteria.sortBy='departure-asc'] - Sort option key.
   * @returns {Array<Object>} Matching flights enriched with `displayTotalUsd`.
   */
  function searchFlights(criteria) {
    const opts = criteria || {};
    const origin = String(opts.origin || '').trim().toUpperCase();
    const destination = String(opts.destination || '').trim().toUpperCase();
    const depDate = String(opts.departureDate || '').trim();
    const stopsFilter = String(opts.stops || 'all').toLowerCase();
    const cabinClass = opts.cabinClass || 'economy-standard';
    const minSeats = Math.max(1, parseInt(opts.passengers, 10) || 1);
    const maxPrice = opts.maxPrice !== undefined && opts.maxPrice !== '' ? Number(opts.maxPrice) : null;
    const sortBy = opts.sortBy || 'departure-asc';

    let results = getAllFlights()
      .map((f) => withCabinPricing(f, cabinClass))
      .filter((flight) => {
        if (origin && flight.origin !== origin) {
          return false;
        }
        if (destination && flight.destination !== destination) {
          return false;
        }
        if (depDate && flight.departureDate !== depDate) {
          return false;
        }
        if (flight.seatsAvailable < minSeats) {
          return false;
        }
        if (stopsFilter === 'nonstop' && flight.stops !== 0) {
          return false;
        }
        if (stopsFilter === 'with-stops' && flight.stops === 0) {
          return false;
        }
        if (maxPrice !== null && Number.isFinite(maxPrice) && flight.displayTotalUsd > maxPrice) {
          return false;
        }
        return true;
      });

    results.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.displayTotalUsd - b.displayTotalUsd;
        case 'price-desc':
          return b.displayTotalUsd - a.displayTotalUsd;
        case 'duration-asc':
          return a.durationMinutes - b.durationMinutes;
        case 'departure-asc':
        default:
          return `${a.departureDate}T${a.departureTime}`.localeCompare(`${b.departureDate}T${b.departureTime}`);
      }
    });

    return results;
  }

  /**
   * Saves a search query entry to recent search history (bounded by MAX_SEARCH_HISTORY).
   * @param {Object} criteria - Search filters executed by the user.
   * @returns {Array<Object>} Updated history array.
   */
  function recordSearchHistory(criteria) {
    const { Constants, Storage } = deps();
    const key = Constants.STORAGE_KEYS.SEARCH_HISTORY;
    const maxItems = (Constants.LIMITS && Constants.LIMITS.MAX_SEARCH_HISTORY) || 6;
    const history = getCollection(key);

    const entry = {
      origin: String((criteria && criteria.origin) || '').toUpperCase(),
      destination: String((criteria && criteria.destination) || '').toUpperCase(),
      departureDate: String((criteria && criteria.departureDate) || ''),
      cabinClass: (criteria && criteria.cabinClass) || 'economy-standard',
      recordedAt: new Date().toISOString()
    };

    const filtered = history.filter(
      (h) => !(h.origin === entry.origin && h.destination === entry.destination && h.departureDate === entry.departureDate && h.cabinClass === entry.cabinClass)
    );
    filtered.unshift(entry);
    const bounded = filtered.slice(0, maxItems);
    if (Storage) {
      Storage.set(key, bounded);
    }
    return bounded;
  }

  /**
   * Returns stored search history entries.
   * @returns {Array<Object>} Recent search criteria.
   */
  function getSearchHistory() {
    const { Constants } = deps();
    return getCollection(Constants.STORAGE_KEYS.SEARCH_HISTORY);
  }

  /**
   * Shared contract helpers for teammate modules (bookings, crew, assignments, check-ins).
   */
  function getAllBookings() {
    const { Constants } = deps();
    return getCollection(Constants.STORAGE_KEYS.BOOKINGS);
  }

  function getBookingByPnr(pnr) {
    const target = String(pnr || '').trim().toUpperCase();
    return getAllBookings().find((b) => String(b.pnr).toUpperCase() === target) || null;
  }

  function saveBooking(booking) {
    const { Constants } = deps();
    const key = Constants.STORAGE_KEYS.BOOKINGS;
    const list = getAllBookings().filter((b) => String(b.pnr).toUpperCase() !== String(booking.pnr).toUpperCase());
    list.push(booking);
    return saveCollection(key, list);
  }

  function getAllCrew() {
    const { Constants } = deps();
    return getCollection(Constants.STORAGE_KEYS.CREW);
  }

  function getAllAssignments() {
    const { Constants } = deps();
    return getCollection(Constants.STORAGE_KEYS.ASSIGNMENTS);
  }

  const DataService = Object.freeze({
    initializeSeedData,
    resetData,
    getCollection,
    saveCollection,
    getAirports,
    getAllFlights,
    getFlightById,
    withCabinPricing,
    searchFlights,
    recordSearchHistory,
    getSearchHistory,
    getAllBookings,
    getBookingByPnr,
    saveBooking,
    getAllCrew,
    getAllAssignments
  });

  root.DataService = DataService;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataService;
  }
})(typeof window !== 'undefined' ? window : globalThis);

