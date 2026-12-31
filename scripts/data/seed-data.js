/**
 * Demonstration Seed Dataset
 * Authoritative initial records aligned with passenger and staff HTML views.
 * @module Data/SeedData
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});

  const SEED_FLIGHTS = [
    {
      flightId: 'ET-302',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'NBO',
      departureDate: '2026-11-20',
      departureTime: '09:30',
      departureZone: 'EAT',
      departureIso: '2026-11-20T09:30:00+03:00',
      arrivalTime: '11:40',
      arrivalZone: 'EAT',
      arrivalIso: '2026-11-20T11:40:00+03:00',
      durationMinutes: 130,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Boeing 737-800',
      baseFareUsd: 225,
      taxesUsd: 35,
      priceUsd: 260,
      seatsTotal: 154,
      seatsAvailable: 42,
      status: 'Scheduled',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 1A',
      distanceKm: 1164
    },
    {
      flightId: 'ET-700',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'LHR',
      departureDate: '2026-11-20',
      departureTime: '08:30',
      departureZone: 'EAT',
      departureIso: '2026-11-20T08:30:00+03:00',
      arrivalTime: '13:15',
      arrivalZone: 'GMT',
      arrivalIso: '2026-11-20T13:15:00+00:00',
      durationMinutes: 465,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Boeing 787-9',
      baseFareUsd: 495,
      taxesUsd: 85,
      priceUsd: 580,
      seatsTotal: 315,
      seatsAvailable: 28,
      status: 'On time',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 2',
      distanceKm: 5900
    },
    {
      flightId: 'ET-600',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'DXB',
      departureDate: '2026-11-20',
      departureTime: '10:45',
      departureZone: 'EAT',
      departureIso: '2026-11-20T10:45:00+03:00',
      arrivalTime: '16:00',
      arrivalZone: 'GST',
      arrivalIso: '2026-11-20T16:00:00+04:00',
      durationMinutes: 255,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Airbus A350-900',
      baseFareUsd: 330,
      taxesUsd: 60,
      priceUsd: 390,
      seatsTotal: 343,
      seatsAvailable: 34,
      status: 'Delayed',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 1',
      distanceKm: 2520
    },
    {
      flightId: 'ET-500',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'JFK',
      departureDate: '2026-11-20',
      departureTime: '22:00',
      departureZone: 'EAT',
      departureIso: '2026-11-20T22:00:00+03:00',
      arrivalTime: '08:20',
      arrivalZone: 'EST',
      arrivalIso: '2026-11-21T08:20:00-05:00',
      durationMinutes: 860,
      stops: 1,
      stopoverNote: '1 stop via Lomé (LFW)',
      aircraft: 'Boeing 787-9',
      baseFareUsd: 730,
      taxesUsd: 110,
      priceUsd: 840,
      seatsTotal: 315,
      seatsAvailable: 16,
      status: 'Scheduled',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 4',
      distanceKm: 11200
    },
    {
      flightId: 'ET-610',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'JNB',
      departureDate: '2026-11-20',
      departureTime: '18:00',
      departureZone: 'EAT',
      departureIso: '2026-11-20T18:00:00+03:00',
      arrivalTime: '22:20',
      arrivalZone: 'SAST',
      arrivalIso: '2026-11-20T22:20:00+02:00',
      durationMinutes: 320,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Boeing 787-8',
      baseFareUsd: 380,
      taxesUsd: 60,
      priceUsd: 440,
      seatsTotal: 270,
      seatsAvailable: 24,
      status: 'Scheduled',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal A',
      distanceKm: 4070
    },
    {
      flightId: 'ET-410',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'NBO',
      departureDate: '2026-11-21',
      departureTime: '09:00',
      departureZone: 'EAT',
      departureIso: '2026-11-21T09:00:00+03:00',
      arrivalTime: '11:05',
      arrivalZone: 'EAT',
      arrivalIso: '2026-11-21T11:05:00+03:00',
      durationMinutes: 125,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Boeing 737-800',
      baseFareUsd: 215,
      taxesUsd: 35,
      priceUsd: 250,
      seatsTotal: 154,
      seatsAvailable: 50,
      status: 'Scheduled',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 1A',
      distanceKm: 1164
    },
    {
      flightId: 'ET-720',
      airline: 'SkyPulse Airlines',
      origin: 'ADD',
      destination: 'DXB',
      departureDate: '2026-11-21',
      departureTime: '10:00',
      departureZone: 'EAT',
      departureIso: '2026-11-21T10:00:00+03:00',
      arrivalTime: '15:25',
      arrivalZone: 'GST',
      arrivalIso: '2026-11-21T15:25:00+04:00',
      durationMinutes: 265,
      stops: 0,
      stopoverNote: 'Non-stop',
      aircraft: 'Airbus A350-900',
      baseFareUsd: 345,
      taxesUsd: 60,
      priceUsd: 405,
      seatsTotal: 343,
      seatsAvailable: 31,
      status: 'Scheduled',
      terminalOrigin: 'Terminal 2',
      terminalDestination: 'Terminal 1',
      distanceKm: 2520
    }
  ];

  const SEED_BOOKINGS = [
    {
      pnr: 'SKP987',
      flightId: 'ET-302',
      passengerName: 'John Smith',
      passengerEmail: 'john.smith@example.com',
      passengers: 1,
      cabinClass: 'economy-standard',
      seat: '12A',
      baseFareUsd: 225,
      taxesUsd: 35,
      totalUsd: 260,
      status: 'Confirmed',
      createdAt: '2026-11-10T10:15:00Z'
    }
  ];

  const SEED_CREW = [
    {
      crewId: 'CR-1001',
      fullName: 'Abel Bekele',
      role: 'Captain',
      licenseExpiry: '2027-08-14',
      ratings: ['Boeing 787-9', 'Boeing 737-800'],
      base: 'ADD',
      availability: 'Available'
    },
    {
      crewId: 'CR-1002',
      fullName: 'Hana Tadesse',
      role: 'First officer',
      licenseExpiry: '2027-03-22',
      ratings: ['Boeing 787-9', 'Boeing 737-800'],
      base: 'ADD',
      availability: 'Assigned'
    },
    {
      crewId: 'CR-1003',
      fullName: 'Meron Alemu',
      role: 'Cabin crew',
      licenseExpiry: '2026-12-10',
      ratings: ['Boeing 787-9', 'Boeing 737-800'],
      base: 'ADD',
      availability: 'Available'
    },
    {
      crewId: 'CR-1004',
      fullName: 'Daniel Girma',
      role: 'Captain',
      licenseExpiry: '2026-11-28',
      ratings: ['Airbus A350-900'],
      base: 'NBO',
      availability: 'On leave'
    }
  ];

  const SEED_ASSIGNMENTS = [
    {
      flightId: 'ET-302',
      captainId: 'CR-1001',
      firstOfficerId: 'CR-1002',
      cabinCrewIds: ['CR-1003'],
      status: 'Fully staffed'
    },
    {
      flightId: 'ET-700',
      captainId: 'CR-1005',
      firstOfficerId: null,
      cabinCrewIds: [],
      status: 'Needs crew'
    },
    {
      flightId: 'ET-600',
      captainId: 'CR-1004',
      firstOfficerId: null,
      cabinCrewIds: [],
      status: 'Needs crew'
    }
  ];

  const SEED_CHECK_INS = [
    {
      pnr: 'SKP987',
      flightId: 'ET-302',
      seat: '12A',
      boardingGroup: 'Group 3',
      checkedInAt: '2026-11-19T14:00:00Z'
    }
  ];

  const SEED_USERS = [
    {
      username: 'ops.dispatcher',
      fullName: 'Operations Dispatcher',
      role: 'dispatcher',
      base: 'ADD'
    }
  ];

  /**
   * Returns fresh deep clones of all initial seed collections so callers cannot
   * accidentally mutate the baseline dataset.
   * @returns {Object} Initial dataset collections.
   */
  function getInitialDataset() {
    const clone = root.Helpers ? root.Helpers.deepClone : (v) => JSON.parse(JSON.stringify(v));
    return {
      flights: clone(SEED_FLIGHTS),
      bookings: clone(SEED_BOOKINGS),
      crew: clone(SEED_CREW),
      assignments: clone(SEED_ASSIGNMENTS),
      checkIns: clone(SEED_CHECK_INS),
      users: clone(SEED_USERS)
    };
  }

  const SeedData = Object.freeze({
    getInitialDataset
  });

  root.SeedData = SeedData;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SeedData;
  }
})(typeof window !== 'undefined' ? window : globalThis);

