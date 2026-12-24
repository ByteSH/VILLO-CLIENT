# VILLO — Client

React frontend for **VILLO**, a village house booking platform for rural India. Guests can search and filter stays, view details with live availability, and book using phone + OTP login. Hosts can manage their properties, photos and booking requests.

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19 + Vite 8 |
| Routing | React Router 7 |
| HTTP | Axios |
| Styling | Bootstrap 5 + custom CSS (indigo theme) |
| Font | Poppins (self-hosted via `@fontsource/poppins`) |
| Lint | ESLint |

## Design

- **Primary color:** indigo `#5b56e8` (hover `#3d39c2`, soft `#f1f0fe`), used for buttons, links, active states and available-date dots.
- **Accents:** gold for selected calendar dates, red for booked/unavailable dates, cool off-white surfaces (`#f5f5fb`) and white cards with soft shadows.
- Buttons and inputs use rounded corners, cards lift on hover, and the UI is responsive down to mobile.

## Features

### Home (`/`)

- **Search bar** — villa name search (case-insensitive, matches `title`) and a **City** dropdown with search + checkboxes (cities derived from the loaded properties).
- **Filters drawer** — opens from the right with a dark blurred backdrop and rounded card. Contains:
  - **Max budget** — single range slider showing price per night.
  - **Max guests** — numeric input (optional).
  - **Amenities** — Pool / Turf checkboxes.
  - "N filters selected" pill, **Clear all filters** and **Apply filters** buttons. Changes apply only on Apply; Esc / backdrop / × closes and discards.
  - The Filters button shows a badge with the active drawer filter count.
- **Queries button** — opens a modal with a card-style button ("Click here to connect with our support team"). Clicking the card records a `SUPPORT_QUERY` via `POST /api/queries` (sends phone number + query type; backend also validates phone from JWT) and shows an animated success state: "Your request has been sent to our team".
- **Week-range navigator (‹ ›)** — shows two visible week ranges and shifts every card's two-week availability client-side (no API call), staying within the 30-day `bookedDates` window returned by the list API.
- **Property cards** — cover image, title, location, guest capacity, Pool/Turf chips, two-week availability (green = available, red = booked, muted = past, ring = today), price per night and **Book Property**.
- Loading, empty, error + retry states, result count pill, and an empty-filter state with a **Clear filters** action.

### Property detail (`/property/:id`)

- **Compact layout** — title, location/address and Pool/Turf chips in one header; gallery and info cards fit most screens without scrolling; the description area scrolls on its own.
- **Gallery** — cover image with previous/next arrow buttons and selectable thumbnails.
- **About this stay** — scrollable description card.
- **The stay** — guests, bedrooms, bathrooms, Pool and Turf facts.
- **Booking sidebar**:
  - Month calendar with month dropdown + arrows and legend. Green = available, red = booked, gold ring = selected check-in/check-out, gold outline = in-range, muted = past/out of range.
  - Range selection rejects ranges containing booked nights; clicking the selected check-in again deselects it; an icon-only ✕ button clears selected dates.
  - Dates beyond the 3-month booking window show an inline message pointing to the home-page Queries button.
  - Check-in / Check-out inputs and one **Book Property** button that checks availability and creates the booking in one click (defaults to 1 guest). Overlap conflicts (409), own-property bookings and validation errors are shown inline; logged-out users are redirected to `/login` and returned afterward.

### Auth

- **Phone + OTP** login and registration (`/login`, `/register`) — register as `GUEST` or `HOST` with name + mobile number, request an OTP, verify it to receive a JWT.
- Session restores on reload via `/api/auth/me`; the token is stored in `localStorage` and attached by an Axios interceptor as `Authorization: Bearer <token>`.
- Navbar shows Login/Register or the signed-in user's name, role badge, bookings link, host link (HOST only) and logout.
- Route guards: `RequireAuth` for logged-in routes, `HostOnly` for HOST routes (guests see a friendly message).

### Bookings & host

- **My bookings** (`/bookings`, `/bookings/:id`) — status badges (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, with a date-derived fallback if the API omits status), stay summary, price breakdown and **Cancel booking** for future `PENDING`/`CONFIRMED` stays.
- **Host booking requests** (`/host/bookings`) — status counts plus **Confirm** / **Reject** for `PENDING` requests.
- **Host dashboard** (`/host`) — stats and the host's properties with edit links.
- **Create & edit property** (`/host/properties/new`, `/host/properties/:id/edit`) — full details form with validation.
- **Photo management** (`/host/properties/:id/edit`) — upload JPEG/PNG/WEBP (max 5 MB, up to 10 images), delete photos and set the cover photo.

> **Note:** In dev mode the backend returns `devOtp` in the OTP response, so the OTP screen shows it with a **Fill OTP** shortcut.

## Routes

| Path | Page |
|---|---|
| `/` | Property listing with search & filters |
| `/property/:id` | Property detail, availability calendar, booking |
| `/login` | Phone + OTP login |
| `/register` | Guest/Host registration with OTP verification |
| `/bookings` | My bookings (logged-in users) |
| `/bookings/:id` | Booking detail + cancel |
| `/host` | Host dashboard (HOST only) |
| `/host/bookings` | Booking requests on the host's properties |
| `/host/properties/new` | Create a new property |
| `/host/properties/:id/edit` | Edit property details and photos |

## Backend API

The app expects the VILLO Spring Boot backend at `http://localhost:8080`. In development, Vite proxies `/api` requests to it (see `vite.config.js`), so no CORS configuration is needed. Override the proxy target with the `VITE_API_PROXY` environment variable if your backend runs elsewhere.

| Method | Endpoint | Used for |
|---|---|---|
| GET | `/api/properties` | Property listing (`pool`, `turf`, `bookedDates` for next 30 days) |
| GET | `/api/properties/{id}` | Property detail (`images`, `bookedDates` for next 90 days) |
| GET | `/api/properties/{id}/availability?checkIn=&checkOut=` | Date availability + price quote |
| POST | `/api/auth/register` | Create GUEST/HOST account and send OTP |
| POST | `/api/auth/login` | Request login OTP for an existing phone |
| POST | `/api/auth/login/verify` | Verify OTP → access token + user |
| GET | `/api/auth/me` | Restore current user from Bearer token |
| GET | `/api/host/properties` | Host's own properties |
| POST | `/api/properties` | Create property |
| PUT | `/api/properties/{id}` | Update own property |
| POST | `/api/properties/{id}/images` | Upload property image (multipart `file`) |
| DELETE | `/api/properties/{id}/images/{imageId}` | Delete property image |
| PATCH | `/api/properties/{id}/images/{imageId}/cover` | Set cover image |
| POST | `/api/bookings` | Create booking request |
| GET | `/api/bookings/my` | Logged-in user's bookings |
| GET | `/api/bookings/{id}` | Booking detail (guest or host) |
| PATCH | `/api/bookings/{id}/cancel` | Guest cancels own booking |
| GET | `/api/host/bookings` | Bookings on host's properties |
| PATCH | `/api/host/bookings/{id}/confirm` | Host confirms or rejects a `PENDING` booking |
| POST | `/api/queries` | Queries button: records a `SUPPORT_QUERY` query (JWT; phone from token) |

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
│   ├── client.js              # Axios instance, Bearer token interceptor
│   ├── auth.js                # Register, OTP request/verify, /me
│   ├── bookings.js            # Booking create/list/detail/cancel/host decision
│   ├── host.js                # Host properties + image APIs
│   ├── properties.js          # Property/availability calls
│   └── queries.js             # Query button API (support query)
├── components/
│   ├── AvailabilityCalendar.jsx # Two-week availability dots on property cards
│   ├── AvailabilityPanel.jsx  # Calendar, dates and one-click booking sidebar
│   ├── BookingCalendar.jsx    # Month calendar, range picker, clear-dates
│   ├── BookingCard.jsx        # Booking summary with cancel/confirm/reject actions
│   ├── FilterBar.jsx          # Villa search + city multi-select + Filters button
│   ├── FilterDrawer.jsx       # Right-side drawer: budget, guests, Pool/Turf
│   ├── HostOnly.jsx           # Route guard for HOST-only pages
│   ├── OtpForm.jsx            # Shared OTP entry + resend + dev OTP helper
│   ├── PropertyCard.jsx       # Compact listing card
│   ├── PropertyGallery.jsx    # Cover image + arrows + thumbnails
│   ├── PropertyImageManager.jsx # Upload/delete/set-cover photos
│   ├── QueriesModal.jsx       # Click-to-call support modal
│   └── RequireAuth.jsx        # Route guard for logged-in pages
├── context/
│   ├── AuthProvider.jsx       # Session state, /me restore, login/logout
│   └── auth.js                # AuthContext + useAuth hook
├── pages/
│   ├── BookingDetailPage.jsx  # /bookings/:id
│   ├── HostBookingsPage.jsx   # /host/bookings
│   ├── HostPropertiesPage.jsx # /host dashboard
│   ├── HostPropertyFormPage.jsx # /host/properties/new + :id/edit
│   ├── LoginPage.jsx          # /login
│   ├── MyBookingsPage.jsx     # /bookings
│   ├── RegisterPage.jsx       # /register
│   ├── PropertyDetailPage.jsx # /property/:id
│   └── PropertyListPage.jsx   # /
├── utils/
│   ├── booking.js             # Status styles/fallback, nights, cancel eligibility
│   ├── calendar.js            # Two-week window builder, offsets, range labels
│   ├── errors.js              # API error message helper
│   └── format.js              # INR/date formatting helpers
├── App.jsx                    # Navbar (auth state) + routes
├── App.css
├── index.css
└── main.jsx                   # Entry point (BrowserRouter + AuthProvider + Bootstrap CSS)
```

## Related Repository

Backend (Spring Boot + MySQL): [ByteSH/VILLO](https://github.com/ByteSH/VILLO)

## Documentation

- [Application & API Guide](docs/APP_API_GUIDE.md) — how the frontend is structured, where each feature lives, every backend API used, and which backend APIs are not used yet.
