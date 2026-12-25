# VILLO — Client

React frontend for **VILLO**, a village house booking platform for rural India. Guests can search and filter stays, view details with date-wise availability, and book using phone + OTP login. Owners/Hosts get a separate teal-colored workspace to manage properties, photos and booking requests.

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19 + Vite 8 |
| Routing | React Router 7 |
| HTTP | Axios |
| Styling | Bootstrap 5 + custom CSS (indigo guest theme, teal host theme) |
| Font | Poppins (self-hosted via `@fontsource/poppins`) |
| Lint | ESLint |

## Design

- **Guest theme:** indigo `#5b56e8` (hover `#3d39c2`, soft `#f1f0fe`), cool off-white surfaces `#f5f5fb`, white cards with soft shadows.
- **Owner/Host theme:** scoped `.host-shell` with teal `#0f766e` accent, light mint background and an "VILLO Owner" header — same components/layout, just a distinct owner look.
- **Accents:** gold for selected calendar dates, red for booked/unavailable dates.
- Toast stack (top-right) for success/failure feedback across actions.

## Features

### Home (`/`)

- **Search bar** — villa name search (case-insensitive, matches `title`) and a **City** dropdown with search + checkboxes (cities derived from loaded properties).
- **Filters drawer** — right-side floating card over a dark backdrop: Max budget slider, Max guests, Pool/Turf checkboxes, "N filters selected" pill, Clear all / Apply filters.
- **Queries button** — opens a modal with a card-style button ("Click here to connect with our support team"). Clicking the card sends `POST /api/queries` with `{ queryType: "CONTACT_SUPPORT" }` (Bearer token; phone comes from JWT) and shows an animated success state. Logged-out users see a login hint.
- **Week-range navigator** — shifts every card's two-week availability (green = available, red = booked, muted = past, ring = today) client-side within the 30-day `bookedDates` window.
- **Property cards** — cover image, title, location, guest capacity, Pool/Turf chips, two-week availability, price per night and **Book Property**. No host name is shown.
- **HOST accounts** never see the guest booking UI — `/` redirects them to the owner workspace (`/host`). Hosts have no booking or switch-to-guest controls.
- Loading, empty, error + retry states, result count pill, and empty-filter state with Clear filters.

### Property detail (`/property/:id`)

- Compact layout: title, location/address and Pool/Turf chips; gallery with prev/next arrows and thumbnails; scrollable description card; stay facts (guests, bedrooms, bathrooms, pool, turf). No host section.
- **Booking calendar** — month dropdown + arrows, green available / red booked / gold selected with ring / gold range outline; booked nights are disabled; ranges spanning booked nights are rejected; selected check-in can be deselected; ✕ icon clears dates.
- **Booking sidebar** — check-in/check-out inputs, client-side validation (`checkIn >= today`, `checkOut > checkIn`, no booked nights in range), **estimated total preview** (`pricePerNight × nights`), and a one-click **Book Property** button calling `POST /api/bookings` (`guests: 1`). Handles 409 conflicts and validation errors inline. No availability API is called.

### Guest bookings

- **My bookings** (`/bookings`, `/bookings/:id`) — status tabs (`All`, `Pending`, `Confirmed`, `Completed`, `Cancelled`) with counts, stay summary, price breakdown and **Cancel booking** (`PATCH /api/bookings/{id}/cancel`) for eligible future bookings.

### Auth & Owner request

- **Phone + OTP login** (`/login`) — works for both GUEST and existing HOST accounts. "Login as Owner" switches the helper text to owner login (same endpoint/flow). HOST lands on `/host`, GUEST on `/`.
- **Guest-only registration** (`/register`) — Name + Phone only (role is always GUEST). No role dropdown.
- **Owner request modal** — from Login/Register: Name, Phone, optional note. Logged-in users record an `OWNER_REQUEST` via `POST /api/queries`; logged-out users use the isolated stub `src/api/owner.js` (`requestOwnerAccount`) until the backend adds a public owner-request endpoint (see TODO in that file).
- JWT stored in `localStorage` (`villo_access_token`); Axios attaches `Authorization: Bearer`; 401 responses clear the token and redirect to `/login`.
- Route guards: `RequireAuth` (logged-in), `HostOnly` (HOST role, with "Host account required" message for guests) and `GuestOnly` (redirects HOST accounts away from guest pages into the host shell; `/property/:id` maps to `/host/properties/:id`).

### Owner / Host workspace (`/host...`)

- Separate **teal host shell** (`HostLayout`) with nav: My Properties, Booking Requests, Add Property, **Properties**. Top-right shows a circular owner avatar; clicking it opens owner details (name + phone) and **Logout**. There is no Switch to Guest or booking action for hosts.
- **My properties** (`/host`) — host's own properties with edit links.
- **All properties** (`/host/properties`) — read-only host directory of every property with owner details (name, host since; phone is hidden by the backend). Distinct host-themed UI with search; no booking buttons.
- **Property dossier** (`/host/properties/:id`) — read-only host detail view with description, facts, owner card, image grid, booked dates (next 90 days) and listing dates. No booking calendar/form or Book Property button.
- **Create & edit property** (`/host/properties/new`, `/host/properties/:id/edit`) — details form with validation.
- **Photo management** — upload JPEG/PNG/WEBP (max 5 MB, up to 10 images), delete photos, set cover photo.
- **Booking requests** (`/host/bookings`, `/host/bookings/:id`) — status tabs (`All`, `Pending`, `Confirmed`, `Completed`, `Cancelled`) with counts, a separate **Calendar** tab plus a **Calendar** header button beside **My properties** with date-wise month view (green = available, yellow = pending, red = booked/confirmed; property filter, month navigation, **Back to current month** button + monthly counts) and **Confirm** / **Reject** for `PENDING` requests; compact cards sorted by check-in (earliest first) with check-in highlighted. Calendar updates automatically after confirm/reject. Details stay inside the host shell.
- **Host restrictions** — all `/host/**` routes and backend `/api/host/**` APIs are HOST-only (guests get "Host account required" / `403`). Host accounts cannot book or switch to guest; guest routes redirect HOST users into the host workspace, and host booking cards/property links stay under `/host`. Owner/host browse responses intentionally omit the host's phone number.

> **Note:** In dev mode the backend returns `devOtp` in the OTP response, so the OTP screen shows it with a **Fill OTP** shortcut. Seeded HOST accounts: `9876543210`, `9876543211`; GUEST: `9876543212`–`9876543214`.

## Routes

| Path | Page |
|---|---|
| `/` | Property listing with search & filters |
| `/property/:id` | Property detail, availability calendar, booking |
| `/login` | Phone + OTP login (Guest/Owner) |
| `/register` | Guest registration with OTP verification |
| `/bookings` | My bookings (GUEST only; hosts are redirected) |
| `/bookings/:id` | Booking detail + cancel (hosts redirect to `/host/bookings/:id`) |
| `/host` | Owner dashboard — host's own properties (HOST only) |
| `/host/bookings` | Booking requests on the host's properties |
| `/host/bookings/:id` | Host booking request detail (inside host shell) |
| `/host/properties` | All properties browse with owner details (HOST only, read-only) |
| `/host/properties/:id` | Host property dossier (HOST only, read-only, no booking) |
| `/host/properties/new` | Create a new property |
| `/host/properties/:id/edit` | Edit property details and photos |

## Backend API (21 endpoints)

The app expects the VILLO Spring Boot backend at `http://localhost:8080`. In development, Vite proxies `/api` requests to it (see `vite.config.js`). Override the proxy target with `VITE_API_PROXY`.

| Method | Endpoint | Used for |
|---|---|---|
| GET | `/api/properties` | Property listing (`coverImage`, `bookedDates` for next 30 days) |
| GET | `/api/properties/{id}` | Property detail (`images`, `bookedDates` for next 90 days) |
| POST | `/api/auth/register` | Create GUEST account with `{ name, phone }` and send OTP |
| POST | `/api/auth/login` | Request login OTP for an existing phone (GUEST or HOST) |
| POST | `/api/auth/login/verify` | Verify OTP → `{ accessToken, user }` |
| GET | `/api/auth/me` | Restore current user from Bearer token |
| POST | `/api/properties` | Create property (HOST) |
| PUT | `/api/properties/{id}` | Update own property (HOST) |
| GET | `/api/host/properties` | Host's own properties (HOST) |
| GET | `/api/host/properties-all` | All properties with host details `{ id, name, joinedAt }` (HOST) |
| GET | `/api/host/properties-all/{id}` | Any property with host details, images and 90-day `bookedDates` (HOST) |
| POST | `/api/properties/{id}/images` | Upload property image (multipart `file`) |
| DELETE | `/api/properties/{id}/images/{imageId}` | Delete property image |
| PATCH | `/api/properties/{id}/images/{imageId}/cover` | Set cover image |
| POST | `/api/bookings` | Create booking request (JWT) |
| GET | `/api/bookings/my` | Logged-in user's bookings |
| GET | `/api/bookings/{id}` | Booking detail (guest or host) |
| PATCH | `/api/bookings/{id}/cancel` | Guest cancels own booking |
| GET | `/api/host/bookings` | Bookings on host's properties (HOST) |
| PATCH | `/api/host/bookings/{id}/confirm` | Host confirms (`CONFIRMED`) or rejects (`CANCELLED`) |
| POST | `/api/queries` | Support query (`{ queryType }`, default `CONTACT_SUPPORT`; JWT; phone from token) |

Not used by the frontend:

- `GET /api/properties?city=` query param — city filtering is done client-side.
- `GET /public/health-check` and `GET /api/properties/{id}/availability` were **removed from backend** and are not called; date availability and price preview are computed locally from `bookedDates` + `pricePerNight`.
- `hostName` (list), `host` object (detail) are no longer part of the public responses and are not used.
- Host browse APIs are restricted to HOST role (`/api/host/**`); guest tokens get `403`. Host browse host details omit `phone` — the owner's own phone in the avatar menu comes from `GET /api/auth/me`.
- HOST accounts never get booking UI or guest routes; only guests book. Public `GET /api/properties/**` is used by guest pages only.

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- VILLO backend running on `http://localhost:8080` (MySQL configured on the backend side)

### Install & run

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server (with API proxy on port 8080) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── api/
│   ├── client.js              # Axios instance, Bearer token + 401 redirect interceptor
│   ├── auth.js                # Guest register, OTP request/verify, /me
│   ├── bookings.js            # Booking create/list/detail/cancel/host decision
│   ├── host.js                # Host own properties, host browse (all/detail) + image APIs
│   ├── properties.js          # Property list/detail calls
│   ├── queries.js             # Support/owner query API
│   └── owner.js               # Owner-request service stub (TODO for future endpoint)
├── components/
│   ├── AvailabilityCalendar.jsx # Two-week availability dots on property cards
│   ├── AvailabilityPanel.jsx  # Calendar, dates, client-side total preview + booking
│   ├── BookingCalendar.jsx    # Month calendar, range picker, clear-dates
│   ├── BookingCard.jsx        # Booking summary with cancel/confirm/reject actions
│   ├── BookingStatusTabs.jsx  # All/Pending/Confirmed/Completed/Cancelled + host Calendar tab
│   ├── HostBookingsCalendar.jsx # Month-wise availability/pending/booked calendar
│   ├── FilterBar.jsx          # Villa search + city multi-select + Filters button
│   ├── FilterDrawer.jsx       # Right-side drawer: budget, guests, Pool/Turf
│   ├── HostLayout.jsx         # Owner shell (teal header/nav, avatar details menu, no guest switch)
│   ├── HostOnly.jsx           # Route guard for HOST-only pages
│   ├── OtpForm.jsx            # Shared OTP entry + resend + dev OTP helper
│   ├── OwnerRequestModal.jsx  # Owner/Host account request form
│   ├── PropertyCard.jsx       # Compact listing card
│   ├── PropertyGallery.jsx    # Cover image + arrows + thumbnails
│   ├── PropertyImageManager.jsx # Upload/delete/set-cover photos
│   ├── QueriesModal.jsx       # Support card + click-to-send + success animation
│   └── RequireAuth.jsx        # Route guard for logged-in pages
├── context/
│   ├── AuthProvider.jsx       # Session state, /me restore, login/logout
│   ├── auth.js                # AuthContext + useAuth hook
│   ├── ToastProvider.jsx      # Toast stack provider
│   └── toast.js               # ToastContext + useToast hook
├── pages/
│   ├── BookingDetailPage.jsx  # /bookings/:id (guest) + /host/bookings/:id (host)
│   ├── HostAllPropertiesPage.jsx # /host/properties (all properties, read-only)
│   ├── HostBookingsPage.jsx   # /host/bookings
│   ├── HostBrowseDetailPage.jsx # /host/properties/:id (host dossier, read-only)
│   ├── HostPropertiesPage.jsx # /host dashboard
│   ├── HostPropertyFormPage.jsx # /host/properties/new + :id/edit
│   ├── LoginPage.jsx          # /login (Guest/Owner phone + OTP)
│   ├── MyBookingsPage.jsx     # /bookings
│   ├── RegisterPage.jsx       # /register (Guest only)
│   ├── PropertyDetailPage.jsx # /property/:id
│   └── PropertyListPage.jsx   # /
├── utils/
│   ├── booking.js             # Status styles/fallback, nights, cancel eligibility
│   ├── calendar.js            # Two-week window builder, offsets, range labels
│   ├── errors.js              # API error message helper
│   └── format.js              # INR/date formatting helpers
├── App.jsx                    # Navbar (guest shell) + routes
├── App.css
├── index.css
└── main.jsx                   # Entry point (BrowserRouter + AuthProvider + ToastProvider)
```

## Documentation

- [Application & API Guide](docs/APP_API_GUIDE.md) — detailed architecture, feature-to-file map, flows, API usage map and unused endpoints.

## Related Repository

Backend (Spring Boot + MySQL): [ByteSH/VILLO](https://github.com/ByteSH/VILLO)
