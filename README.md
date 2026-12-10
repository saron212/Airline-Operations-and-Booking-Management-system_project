# SkyPulse Airline Operations and Booking Management

A plain-HTML academic demonstration of airline passenger services and staff operations. Navigate from the [home page](index.html), follow the [website guide](pages/guide.html), explore sample flights, or browse the read-only staff portal.

> **Demonstration only.** Sample flights, prices, names, reservations, crew rosters, reports, tickets, and boarding passes are illustrative. They are not real travel or operational records. This project does not sell tickets, take payments, save reservations, send contact requests, process check-in, secure staff accounts, or verify live flight information. Do not submit real personal information, passwords, or payment details.

## Start here

Open `index.html` in a modern browser. You can also serve the project directory from a local static HTTP server to test its relative links and media. No account or build step is required.

The pages use native HTML structure and browser controls. They do not load CSS or JavaScript. Sample changes which require a backend are visibly unavailable; each page links to a read-only example instead.

## Pages

### Passenger services

- [Search flights](pages/passenger/search-flights.html): example timetables and booking links.
- [Flight details](pages/passenger/flight-details.html): sample Addis Ababa to Nairobi itinerary.
- [Passenger details](pages/passenger/booking-form.html) and [booking confirmation](pages/passenger/booking-confirmation.html): illustrative reservation flow.
- [My bookings](pages/passenger/bookings-list.html) and [cancellation information](pages/passenger/booking-cancellation.html): sample booking management.
- [Online check-in](pages/passenger/check-in.html) and [boarding pass](pages/passenger/boarding-pass.html): static preparation guidance and example documents.
- [Flight status](pages/passenger/flight-status.html): historical sample schedule, not a live tracker.
- [Help and travel information](pages/passenger/contact.html): frequently asked questions, general travel topics, and a non-submitting contact form.

### Staff operations

[Staff access](pages/staff/login.html) and the read-only staff pages for the [dashboard](pages/staff/dashboard.html), [flights](pages/staff/flights-management.html), [crew](pages/staff/crew-management.html), [assignments](pages/staff/crew-assignment.html), [schedules](pages/staff/schedule-view.html), and [reports](pages/staff/reports-analytics.html). Staff names, links, counts and downloadable rosters are sample content. No sign-in, editing, or live data connection is provided.

## Travel resources

Find the spoken journey guide and its matching transcript on the [home page](index.html#travel-resources). Its fleet video includes English captions and a text description. The page also links an optional external YouTube explainer; streaming requires internet access.

Downloadable demonstration files live in `assets/documents/`; the local fleet video and English captions live in `assets/videos/`, and the spoken audio is in `assets/audio/`. The fictional boarding pass and ticket are samples and cannot be used for travel. Check real entry, travel-document, baggage, and accessibility requirements directly with the relevant authorities or your carrier.

## Project layout

```text
index.html                          Home and shared media resources
pages/guide.html                    Accessibility and navigation guide
pages/passenger/                    Passenger booking and travel pages
pages/staff/                        Staff operations demonstration
assets/audio/                       Spoken travel guide
assets/documents/                   Local guide, transcripts, and sample PDFs/CSVs
assets/images/                      Logo, destination illustrations, maps, and icons
assets/videos/                      Fleet presentation and English captions
styles/                             Existing styling files, not loaded by these pages
scripts/                            Existing application scripts, not loaded by these pages
```

## Markup and accessibility

Each page identifies its language, provides a unique title and page description, and uses a single main heading, shared navigation, a skip link, and a footer. Headings, lists, data tables, labels, fieldsets, figures, and media controls use their native HTML elements. Page changes stay within the document; JavaScript, inline event handlers, and stylesheet links are not required.

Captions and written alternatives are available for local media. Tables have captions and marked headers. Use the skip link or keyboard `Tab` to navigate. There are no CSS-dependent layout or color-contrast claims; a stylesheet would be needed to apply and verify a designed visual theme.

## Maintenance and validation

There is no package-install or build step. Update the page links and matching static assets together. Before publishing, review every example as fictional, confirm that all relative links work from their nested page, review external media availability and privacy, and validate the pages with the [Nu Html Checker](https://validator.w3.org/nu/). This project contains no automated test suite or production booking backend.
