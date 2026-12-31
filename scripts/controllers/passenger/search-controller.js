/**
 * Passenger Flight Search & Details Controller
 * Progressively enhances Abraham's passenger pages (`index.html`,
 * `pages/passenger/search-flights.html`, and `pages/passenger/flight-details.html`)
 * while preserving pure accessible HTML when JavaScript is disabled.
 * @module Controllers/Passenger/SearchController
 */
(function (global) {
  'use strict';

  const root = (global.SkyPulse = global.SkyPulse || {});
  let activeBindingsDone = false;

  function getModules() {
    return {
      Constants: root.Constants,
      Config: root.Config,
      DataService: root.DataService,
      Validators: root.Validators,
      Formatters: root.Formatters,
      Helpers: root.Helpers,
      ErrorHandler: root.ErrorHandler
    };
  }

  /**
   * Populates an airport `<select>` element cleanly from configured airports without duplicating existing choices.
   * @param {HTMLSelectElement} selectEl - Target select control.
   * @param {string} defaultValue - Value to preselect when no option matches yet.
   * @param {string} placeholderLabel - Label for empty blank option.
   * @returns {void}
   */
  function populateAirportSelect(selectEl, defaultValue, placeholderLabel) {
    const { DataService, Helpers } = getModules();
    if (!selectEl || !DataService || !Helpers) {
      return;
    }

    const airports = DataService.getAirports();
    const priorValue = selectEl.value;
    selectEl.textContent = '';

    selectEl.appendChild(
      Helpers.createElement('option', { value: '' }, placeholderLabel)
    );

    airports.forEach((airport) => {
      selectEl.appendChild(
        Helpers.createElement(
          'option',
          { value: airport.code },
          `${airport.city} (${airport.code}) — ${airport.country}`
        )
      );
    });

    if (priorValue && airports.some((a) => a.code === priorValue)) {
      selectEl.value = priorValue;
    } else if (defaultValue && airports.some((a) => a.code === defaultValue)) {
      selectEl.value = defaultValue;
    } else {
      selectEl.value = '';
    }
  }

  /**
   * Ensures progressive filter/sort controls and accessible status elements exist inside `search-flights.html`.
   * @param {HTMLFormElement} form - Search form element.
   * @param {HTMLElement} resultsSection - Results section enclosing the flight table.
   * @returns {Object} References to live status, alert, filter inputs, and table body.
   */
  function setupSearchControls(form, resultsSection) {
    const doc = global.document;
    const { Helpers, Constants } = getModules();
    const fieldset = form.querySelector('fieldset');
    const submitBtn = form.querySelector('button[type="submit"]');
    const noteEl = doc.getElementById('search-form-note');

    if (fieldset) {
      fieldset.removeAttribute('disabled');
    }
    if (submitBtn) {
      submitBtn.removeAttribute('disabled');
      submitBtn.textContent = 'Search sample flights';
    }
    if (noteEl) {
      noteEl.textContent =
        'Interactive demonstration search active: filter local schedules by route, date, cabin class, stops, and maximum fare. No live airline tickets are sold.';
    }

    // Inject accessible validation alert banner inside form if absent
    let alertBox = doc.getElementById('search-error-banner');
    if (!alertBox) {
      alertBox = Helpers.createElement('p', {
        id: 'search-error-banner',
        hidden: true
      });
      form.insertBefore(alertBox, form.firstChild);
    }

    // Inject enhanced filter controls into the active fieldset once
    if (fieldset && !doc.getElementById('search-cabin-class')) {
      const cabinSelect = Helpers.createElement('select', { id: 'search-cabin-class', name: 'cabinClass' });
      const cabins = (Constants && Constants.CABIN_CLASSES) || {};
      Object.keys(cabins).forEach((key) => {
        cabinSelect.appendChild(Helpers.createElement('option', { value: key }, cabins[key].label));
      });
      fieldset.appendChild(
        Helpers.createElement('p', null, [
          Helpers.createElement('label', { for: 'search-cabin-class' }, 'Cabin class'),
          Helpers.createElement('br'),
          cabinSelect
        ])
      );

      const stopsSelect = Helpers.createElement('select', { id: 'search-stops', name: 'stops' }, [
        Helpers.createElement('option', { value: 'all' }, 'All connections'),
        Helpers.createElement('option', { value: 'nonstop' }, 'Non-stop only'),
        Helpers.createElement('option', { value: 'with-stops' }, '1 or more stops')
      ]);
      fieldset.appendChild(
        Helpers.createElement('p', null, [
          Helpers.createElement('label', { for: 'search-stops' }, 'Stops'),
          Helpers.createElement('br'),
          stopsSelect
        ])
      );

      const maxPriceInput = Helpers.createElement('input', {
        id: 'search-max-price',
        name: 'maxPrice',
        type: 'number',
        min: '100',
        max: '5000',
        step: '10',
        placeholder: 'Any fare'
      });
      fieldset.appendChild(
        Helpers.createElement('p', null, [
          Helpers.createElement('label', { for: 'search-max-price' }, 'Maximum fare (USD)'),
          Helpers.createElement('br'),
          maxPriceInput
        ])
      );

      const sortSelect = Helpers.createElement('select', { id: 'search-sort-by', name: 'sortBy' }, [
        Helpers.createElement('option', { value: 'departure-asc' }, 'Departure time (earliest first)'),
        Helpers.createElement('option', { value: 'price-asc' }, 'Fare (lowest first)'),
        Helpers.createElement('option', { value: 'price-desc' }, 'Fare (highest first)'),
        Helpers.createElement('option', { value: 'duration-asc' }, 'Duration (shortest first)')
      ]);
      fieldset.appendChild(
        Helpers.createElement('p', null, [
          Helpers.createElement('label', { for: 'search-sort-by' }, 'Sort results by'),
          Helpers.createElement('br'),
          sortSelect
        ])
      );

      // Add non-submitting Reset button next to submit button
      const resetBtn = Helpers.createElement(
        'button',
        { id: 'search-reset-btn', type: 'button' },
        'Show all flights'
      );
      if (submitBtn && submitBtn.parentElement) {
        submitBtn.parentElement.appendChild(doc.createTextNode(' '));
        submitBtn.parentElement.appendChild(resetBtn);
      }
    }

    let statusLine = doc.getElementById('search-results-status');
    const resultsTable = resultsSection ? resultsSection.querySelector('table') : null;
    if (!statusLine && resultsSection && resultsTable) {
      statusLine = Helpers.createElement('p', {
        id: 'search-results-status',
        role: 'status',
        'aria-live': 'polite'
      });
      resultsSection.insertBefore(statusLine, resultsTable);
    }

    return {
      originEl: doc.getElementById('search-origin'),
      destEl: doc.getElementById('search-destination'),
      dateEl: doc.getElementById('search-departure-date'),
      cabinEl: doc.getElementById('search-cabin-class'),
      stopsEl: doc.getElementById('search-stops'),
      maxPriceEl: doc.getElementById('search-max-price'),
      sortEl: doc.getElementById('search-sort-by'),
      resetBtn: doc.getElementById('search-reset-btn'),
      alertBox,
      statusLine,
      tbody: resultsTable ? resultsTable.querySelector('tbody') : null,
      captionEl: resultsTable ? resultsTable.querySelector('caption') : null
    };
  }

  /**
   * Renders matched flights safely into the search results table body.
   * @param {Array<Object>} flights - Matching enriched flight records.
   * @param {Object} ui - UI element references returned by setupSearchControls.
   * @param {Object} criteria - Executed search criteria.
   * @returns {void}
   */
  function renderFlightResults(flights, ui, criteria) {
    const { Formatters, Helpers, Config } = getModules();
    if (!ui.tbody) {
      return;
    }

    ui.tbody.textContent = '';

    if (ui.captionEl) {
      const dateText = criteria.departureDate
        ? Formatters.formatDate(criteria.departureDate)
        : 'all sample dates';
      ui.captionEl.textContent = `Sample flight results (${dateText})`;
    }

    if (!flights.length) {
      ui.tbody.appendChild(
        Helpers.createElement('tr', null, [
          Helpers.createElement(
            'td',
            { colspan: '6' },
            'No sample flights match the selected origin, destination, date, or fare filters. Click "Show all flights" or widen your date/fare filters.'
          )
        ])
      );
      if (ui.statusLine) {
        ui.statusLine.textContent = '0 matching flights found in demonstration dataset.';
      }
      return;
    }

    const detailsBase = Config ? Config.resolveRoute('flightDetails') : 'flight-details.html';
    flights.forEach((flight) => {
      const routeText = Formatters.formatRoute(flight.origin, flight.destination);
      const timeLabel = `${flight.departureTime} (${Formatters.formatDuration(flight.durationMinutes, true)}, ${Formatters.formatStops(flight.stops)})`;
      const detailsHref = `${detailsBase.split('?')[0]}?flightId=${encodeURIComponent(flight.flightId)}&cabin=${encodeURIComponent(flight.selectedCabin)}`;

      const row = Helpers.createElement('tr', null, [
        Helpers.createElement('th', { scope: 'row' }, flight.flightId),
        Helpers.createElement('td', null, routeText),
        Helpers.createElement('td', null, [
          Helpers.createElement('time', { datetime: flight.departureIso }, timeLabel)
        ]),
        Helpers.createElement('td', null, flight.aircraft),
        Helpers.createElement('td', null, `${Formatters.formatCurrency(flight.displayTotalUsd)} (${flight.selectedCabinLabel})`),
        Helpers.createElement('td', null, [
          Helpers.createElement('a', { href: detailsHref }, `${flight.flightId} itinerary & fares`)
        ])
      ]);
      ui.tbody.appendChild(row);
    });

    if (ui.statusLine) {
      ui.statusLine.textContent = `Showing ${flights.length} ${flights.length === 1 ? 'flight' : 'flights'} (${flights[0].selectedCabinLabel} fares).`;
    }
  }

  /**
   * Executes validation, query search, history logging, and DOM rendering on `search-flights.html`.
   * @param {Object} ui - UI elements from setupSearchControls.
   * @param {boolean} [updateUrl=true] - Whether to update query parameters in location bar.
   * @returns {Array<Object>} Matched flights (or empty array if invalid).
   */
  function runSearch(ui, updateUrl) {
    const { Validators, DataService, ErrorHandler, Helpers } = getModules();
    const criteria = {
      origin: ui.originEl ? Helpers.normalizeCode(ui.originEl.value) : '',
      destination: ui.destEl ? Helpers.normalizeCode(ui.destEl.value) : '',
      departureDate: ui.dateEl ? ui.dateEl.value.trim() : '',
      cabinClass: ui.cabinEl ? ui.cabinEl.value : 'economy-standard',
      stops: ui.stopsEl ? ui.stopsEl.value : 'all',
      maxPrice: ui.maxPriceEl ? ui.maxPriceEl.value.trim() : '',
      sortBy: ui.sortEl ? ui.sortEl.value : 'departure-asc'
    };

    const check = Validators.validateSearchCriteria(criteria);
    ErrorHandler.setFieldValidity(ui.originEl, check.errors.origin || null);
    ErrorHandler.setFieldValidity(ui.destEl, check.errors.destination || null);
    ErrorHandler.setFieldValidity(ui.dateEl, check.errors.departureDate || null);
    ErrorHandler.setFieldValidity(ui.maxPriceEl, check.errors.maxPrice || null);

    if (!check.valid) {
      const firstError = Object.keys(check.errors).map((k) => check.errors[k])[0];
      ErrorHandler.renderAlert(ui.alertBox, firstError, 'error');
      return [];
    }

    ErrorHandler.renderAlert(ui.alertBox, '', 'info');
    const results = DataService.searchFlights(criteria);
    renderFlightResults(results, ui, criteria);

    if (updateUrl !== false) {
      Helpers.replaceUrlQuery(criteria);
      DataService.recordSearchHistory(criteria);
    }
    return results;
  }

  /**
   * Initializes interactive search on `pages/passenger/search-flights.html`.
   * @returns {boolean} True when search page elements exist and bindings succeed.
   */
  function initSearchPage() {
    const doc = global.document;
    const { Helpers, Config } = getModules();
    const form = doc.querySelector('main form');
    const resultsHeading = doc.getElementById('sample-results');
    const resultsSection = resultsHeading ? resultsHeading.closest('section') : null;

    if (!form || !doc.getElementById('search-origin') || !resultsSection) {
      return false;
    }

    const ui = setupSearchControls(form, resultsSection);
    populateAirportSelect(ui.originEl, (Config && Config.DEFAULT_HUB_CODE) || 'ADD', 'All origins');
    populateAirportSelect(ui.destEl, '', 'All destinations');

    // Allow flexible browsing even without picking a destination
    if (ui.originEl) {
      ui.originEl.removeAttribute('required');
    }
    if (ui.destEl) {
      ui.destEl.removeAttribute('required');
    }
    if (ui.dateEl) {
      ui.dateEl.removeAttribute('required');
    }

    // Hydrate from URL query params if arriving via deep link (e.g. from index.html route table)
    const query = Helpers.getQueryParams();
    if (query.origin !== undefined && ui.originEl) {
      ui.originEl.value = Helpers.normalizeCode(query.origin);
    }
    if (query.destination !== undefined && ui.destEl) {
      ui.destEl.value = Helpers.normalizeCode(query.destination);
    }
    if (query.departureDate !== undefined && ui.dateEl) {
      ui.dateEl.value = query.departureDate;
    }
    if (query.cabinClass && ui.cabinEl) {
      ui.cabinEl.value = query.cabinClass;
    }
    if (query.stops && ui.stopsEl) {
      ui.stopsEl.value = query.stops;
    }
    if (query.maxPrice !== undefined && ui.maxPriceEl) {
      ui.maxPriceEl.value = query.maxPrice;
    }
    if (query.sortBy && ui.sortEl) {
      ui.sortEl.value = query.sortBy;
    }

    if (!activeBindingsDone) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        runSearch(ui, true);
      });

      const liveFilterControls = [ui.originEl, ui.destEl, ui.dateEl, ui.cabinEl, ui.stopsEl, ui.sortEl];
      liveFilterControls.forEach((ctrl) => {
        if (ctrl) {
          ctrl.addEventListener('change', () => runSearch(ui, true));
        }
      });

      if (ui.maxPriceEl) {
        const debouncedPriceSearch = Helpers.debounce(() => runSearch(ui, true), 220);
        ui.maxPriceEl.addEventListener('input', debouncedPriceSearch);
      }

      if (ui.resetBtn) {
        ui.resetBtn.addEventListener('click', () => {
          if (ui.originEl) ui.originEl.value = '';
          if (ui.destEl) ui.destEl.value = '';
          if (ui.dateEl) ui.dateEl.value = '';
          if (ui.cabinEl) ui.cabinEl.value = 'economy-standard';
          if (ui.stopsEl) ui.stopsEl.value = 'all';
          if (ui.maxPriceEl) ui.maxPriceEl.value = '';
          if (ui.sortEl) ui.sortEl.value = 'departure-asc';
          runSearch(ui, true);
        });
      }
      activeBindingsDone = true;
    }

    runSearch(ui, false);
    return true;
  }

  /**
   * Renders selected flight details and cabin pricing switcher inside `pages/passenger/flight-details.html`.
   * @returns {boolean} True when running on `flight-details.html`.
   */
  function initFlightDetailsPage() {
    const doc = global.document;
    const summaryHeading = doc.getElementById('summary-heading');
    const fareHeading = doc.getElementById('fare-heading');
    const seatPreview = doc.getElementById('seat-preview');
    if (!summaryHeading || !fareHeading || !seatPreview) {
      return false;
    }

    const { DataService, Formatters, Helpers, Constants, Config, ErrorHandler } = getModules();
    const params = Helpers.getQueryParams();
    const requestedId = Helpers.normalizeCode(params.flightId || params.id);
    const defaultId = (Config && Config.DEFAULT_FLIGHT_ID) || 'ET-302';
    let flight = requestedId ? DataService.getFlightById(requestedId) : DataService.getFlightById(defaultId);

    const mainEl = doc.getElementById('main-content');
    let lookupNotice = doc.getElementById('flight-lookup-notice');
    if (!flight) {
      if (!lookupNotice && mainEl) {
        lookupNotice = Helpers.createElement('p', { id: 'flight-lookup-notice' });
        mainEl.insertBefore(lookupNotice, mainEl.children[2] || null);
      }
      if (lookupNotice) {
        ErrorHandler.renderAlert(
          lookupNotice,
          `Flight "${requestedId}" was not found in the sample dataset. Showing default flight ${defaultId}.`,
          'info'
        );
      }
      flight = DataService.getFlightById(defaultId);
    } else if (lookupNotice) {
      ErrorHandler.renderAlert(lookupNotice, '', 'info');
    }

    if (!flight) {
      return false;
    }

    const airports = Constants.AIRPORTS || {};
    const orig = airports[flight.origin] || { city: flight.origin, name: flight.origin };
    const dest = airports[flight.destination] || { city: flight.destination, name: flight.destination };

    let selectedCabin = params.cabin && Constants.CABIN_CLASSES[params.cabin]
      ? params.cabin
      : 'economy-standard';

    const titleEl = doc.querySelector('main header h1');
    if (titleEl) {
      titleEl.textContent = `Flight ${flight.flightId}: ${Formatters.formatRoute(flight.origin, flight.destination)}`;
    }
    doc.title = `Flight ${flight.flightId} details | SkyPulse Airlines`;

    // Update Schedule Summary <dl> safely using DOM reconstruction
    const summarySection = summaryHeading.closest('section');
    const summaryDl = summarySection ? summarySection.querySelector('dl') : null;
    if (summaryDl) {
      summaryDl.textContent = '';
      const entries = [
        ['Travel date', Helpers.createElement('time', { datetime: flight.departureDate }, Formatters.formatDate(flight.departureDate))],
        ['Departure', [Helpers.createElement('time', { datetime: flight.departureIso }, `${flight.departureTime} ${flight.departureZone}`), `, ${orig.name}, ${flight.terminalOrigin}`]],
        ['Arrival', [Helpers.createElement('time', { datetime: flight.arrivalIso }, `${flight.arrivalTime} ${flight.arrivalZone}`), `, ${dest.name}, ${flight.terminalDestination}`]],
        ['Duration & route', `${Formatters.formatDuration(flight.durationMinutes)} (${Formatters.formatStops(flight.stops)}${flight.stopoverNote && flight.stops > 0 ? ' — ' + flight.stopoverNote : ''})`],
        ['Aircraft', `${flight.aircraft} (${Formatters.formatSeatAvailability(flight.seatsAvailable)})`],
        ['Sample status', Helpers.createElement('mark', null, `${flight.status} (demonstration value)`)]
      ];
      entries.forEach(([label, content]) => {
        summaryDl.appendChild(Helpers.createElement('dt', null, label));
        summaryDl.appendChild(Helpers.createElement('dd', null, content));
      });
    }

    // Add interactive cabin selector into fare section
    const fareSection = fareHeading.closest('section');
    if (fareSection && !doc.getElementById('cabin-tier-select')) {
      const cabinSelect = Helpers.createElement('select', { id: 'cabin-tier-select', name: 'cabin' });
      Object.keys(Constants.CABIN_CLASSES).forEach((key) => {
        cabinSelect.appendChild(Helpers.createElement('option', { value: key }, Constants.CABIN_CLASSES[key].label));
      });
      cabinSelect.value = selectedCabin;
      const pickerWrap = Helpers.createElement('p', { id: 'cabin-tier-picker' }, [
        Helpers.createElement('label', { for: 'cabin-tier-select' }, 'Preview fare tier: '),
        cabinSelect
      ]);
      const tableEl = fareSection.querySelector('table');
      fareSection.insertBefore(pickerWrap, tableEl);

      cabinSelect.addEventListener('change', (e) => {
        selectedCabin = e && e.target ? e.target.value : cabinSelect.value;
        Helpers.replaceUrlQuery({ flightId: flight.flightId, cabin: selectedCabin });
        updateFareAndBaggage(selectedCabin);
      });
    }

    function updateFareAndBaggage(cabinKey) {
      const enriched = DataService.withCabinPricing(flight, cabinKey);
      const cabinInfo = Constants.CABIN_CLASSES[cabinKey] || Constants.CABIN_CLASSES['economy-standard'];

      const fareSectionNode = fareHeading.closest('section');
      const fareTable = fareSectionNode ? fareSectionNode.querySelector('table') : null;
      if (fareTable) {
        const cap = fareTable.querySelector('caption');
        if (cap) {
          cap.textContent = `${flight.flightId} ${cabinInfo.label} demonstration fare`;
        }
        const rows = fareTable.querySelectorAll('tbody tr');
        if (rows.length >= 3) {
          const tdBase = rows[0].querySelector('td');
          const tdTax = rows[1].querySelector('td');
          const tdTotal = rows[2].querySelector('td');
          if (tdBase) tdBase.textContent = Formatters.formatCurrency(enriched.displayBaseFareUsd);
          if (tdTax) tdTax.textContent = Formatters.formatCurrency(enriched.displayTaxesUsd);
          if (tdTotal) {
            tdTotal.textContent = '';
            tdTotal.appendChild(Helpers.createElement('strong', null, Formatters.formatCurrency(enriched.displayTotalUsd)));
          }
        }
      }

      if (fareSectionNode) {
        const links = fareSectionNode.querySelectorAll('a');
        links.forEach((lnk) => {
          const href = lnk.getAttribute('href') || '';
          if (/^(?:\.\.\/)*pages\/passenger\/booking-form\.html(?:\?|$)|^booking-form\.html(?:\?|$)/.test(href)) {
            const baseBooking = Config
              ? Config.resolveRoute('bookingForm', { flightId: flight.flightId, cabin: cabinKey })
              : `booking-form.html?flightId=${encodeURIComponent(flight.flightId)}&cabin=${encodeURIComponent(cabinKey)}`;
            lnk.setAttribute('href', baseBooking);
          }
        });
      }

      const cancelSection = doc.getElementById('cancellation-policy-heading')
        ? doc.getElementById('cancellation-policy-heading').closest('section')
        : null;
      if (cancelSection) {
        const pEl = cancelSection.querySelector('p');
        if (pEl) {
          const linkHref = Config ? Config.resolveRoute('bookingCancellation') : 'booking-cancellation.html';
          pEl.textContent = '';
          pEl.appendChild(doc.createTextNode('The '));
          pEl.appendChild(Helpers.createElement('a', { href: linkHref }, 'cancellation example'));
          if (cabinInfo.refundableBase) {
            pEl.appendChild(
              doc.createTextNode(
                ` for ${cabinInfo.label} illustrates a full refundable fare of ${Formatters.formatCurrency(enriched.displayTotalUsd)} (${Formatters.formatCurrency(enriched.displayBaseFareUsd)} base + ${Formatters.formatCurrency(enriched.displayTaxesUsd)} taxes). Actual refund eligibility depends on ticket rules.`
              )
            );
          } else {
            pEl.appendChild(
              doc.createTextNode(
                ` illustrates returning ${Formatters.formatCurrency(enriched.displayTaxesUsd)} in taxes and retaining the ${Formatters.formatCurrency(enriched.displayBaseFareUsd)} base fare. Actual terms depend on the purchased ticket.`
              )
            );
          }
        }
      }

      const bagList = seatPreview.querySelector('ul');
      if (bagList) {
        bagList.textContent = '';
        [
          `${cabinInfo.label} cabin: ${cabinInfo.seatPolicy}.`,
          `Checked baggage illustration: ${cabinInfo.checkedBags}.`,
          `Cabin baggage illustration: ${cabinInfo.cabinBags}.`,
          `Date changes: ${cabinInfo.changeFeeUsd === 0 ? 'Complimentary change allowed (fare difference applies)' : Formatters.formatCurrency(cabinInfo.changeFeeUsd) + ' fee (demonstration example)'}.`
        ].forEach((txt) => bagList.appendChild(Helpers.createElement('li', null, txt)));
      }
    }

    updateFareAndBaggage(selectedCabin);
    return true;
  }

  /**
   * Progressively links destination airport codes on `index.html` into pre-filtered flight searches.
   * @returns {boolean} True when running on homepage.
   */
  function initHomePage() {
    const doc = global.document;
    const destSection =
      doc.getElementById('destinations') ||
      doc.querySelector('[aria-labelledby="destinations-heading"]');

    if (!destSection) {
      return false;
    }

    const { Helpers, Config } = getModules();
    const searchBase = Config ? Config.resolveRoute('searchFlights') : 'pages/passenger/search-flights.html';
    const rows = destSection.querySelectorAll('table tbody tr');

    rows.forEach((tr) => {
      const cells = tr.querySelectorAll('td');
      if (cells.length >= 1) {
        const codeCell = cells[0];
        const code = Helpers.normalizeCode(codeCell.textContent);
        if (code && !codeCell.querySelector('a')) {
          const href = `${searchBase.split('?')[0]}?origin=ADD&destination=${encodeURIComponent(code)}#sample-results`;
          codeCell.textContent = '';
          codeCell.appendChild(
            Helpers.createElement('a', { href, title: `View sample flights to ${code}` }, code)
          );
        }
      }
    });

    return true;
  }

  /**
   * Detects the active Abraham module page and applies progressive enhancement cleanly.
   * @returns {string} Active page identifier ('home' | 'search' | 'details' | 'other').
   */
  function init() {
    try {
      if (initSearchPage()) {
        return 'search';
      }
      if (initFlightDetailsPage()) {
        return 'details';
      }
      if (initHomePage()) {
        return 'home';
      }
      return 'other';
    } catch (error) {
      if (root.ErrorHandler) {
        root.ErrorHandler.handle(error, 'SearchController.init');
      }
      return 'other';
    }
  }

  const SearchController = Object.freeze({
    init,
    initHomePage,
    initSearchPage,
    initFlightDetailsPage
  });

  root.SearchController = SearchController;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchController;
  }
})(typeof window !== 'undefined' ? window : globalThis);

