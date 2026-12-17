# VILLO — Client

React frontend for **VILLO**, a village house booking platform for rural India. Guests can browse active village stays, view detailed property information and guest reviews, check date-wise availability with an instant price quote, and sign in with phone OTP.

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19 + Vite 8 |
| Routing | React Router 7 |
| HTTP | Axios |
| Styling | Bootstrap 5 + custom CSS |
| Font | Poppins (self-hosted via `@fontsource/poppins`) |
| Lint | ESLint |

## Features

- **Property listing** (`/`) — responsive cards showing cover image, location, host, rating/review count, price per night, guest capacity, and Pool / Turf amenity chips.
  - `ACTIVE` properties use a light green card and green status badge; `DRAFT` / `INACTIVE` use light red.
  - **2-week availability dots** — each card shows the current week and next week (Mon–Sun), 14 days total: green dot = available, light red dot = booked (from `bookedDates`), muted dot = past date, ring = today. Works even when the API returns months of `bookedDates`; only the two-week window is rendered.
  - Booking button: red disabled **Booked** button when the property has an active booking (`PENDING` / `CONFIRMED`), green **Book Property** button when available.
  - **Filter drawer** — slide-in panel with: city search + checkbox list (cities derived from the API response), price-per-night min/max range, guest-capacity min/max range, Pool/Turf (Any / Yes / No), status filter (default `ACTIVE`, options `ALL` / `DRAFT` / `INACTIVE`), rating sort (default / high-to-low / low-to-high), and an available-for-dates range that hides stays with a booked night in the selected range. Shows active filter count, live result count, clear-all, Esc/backdrop close, and empty state with clear filters.
  - Loading, empty, error + retry states.
- **Property detail** (`/property/:id`) — full property info with image gallery, description, amenities/facts, host info, and booking sidebar.
- **Guest reviews** — paginated reviews (5 per page) loaded from the backend, newest first.
- **Availability check** — pick check-in/check-out dates to check whether they are free and get a nights × price total quote. Shows green when available (with a **Book Property** button) and red when dates overlap an existing booking.
- **Phone + OTP auth** (`/login`, `/register`) — register as `GUEST` or `HOST` with name + mobile number, request an OTP, verify it to receive a JWT. The session persists across reloads via `/api/auth/me`, and the navbar shows the signed-in user with role + logout. The token is stored in `localStorage` and attached as `Authorization: Bearer <token>` by an Axios interceptor.
- **Booking flow** — on the property detail page, choose dates + guests, check availability, then **Book Property** sends a booking request (`POST /api/bookings`, starts as `PENDING`) and opens My bookings. Overlap conflicts (409) and validation errors are shown inline. Logged-out users are redirected to `/login` and sent back afterward; hosts cannot book their own property.
- **My bookings** (`/bookings`, `/bookings/:id`) — list of the user's bookings with status badges (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`), stay summary, booking detail page, and **Cancel booking** for future `PENDING`/`CONFIRMED` stays.
- **Host booking requests** (`/host/bookings`) — bookings across the host's properties with Pending / Confirmed / Cancelled / Completed counts, plus **Confirm** and **Reject** actions for `PENDING` requests.
- **Host dashboard** (`/host`, HOST role only) — lists all of the host's properties (DRAFT included) with total/active/draft/inactive counts, cover photos, and status actions following the allowed transitions: `DRAFT → ACTIVE/INACTIVE`, `ACTIVE → INACTIVE`, `INACTIVE → ACTIVE`.
- **Create & edit property** (`/host/properties/new`, `/host/properties/:id/edit`) — full property details form (title, description, location, address, price, guests, bedrooms, bathrooms, pool, turf) with client-side validation.
- **Photo management** (`/host/properties/:id/edit`) — upload JPEG/PNG/WEBP (max 5 MB, up to 10 images), delete photos, and set the cover photo. Newly created properties start as `DRAFT`; first uploaded photo becomes the cover.
- **Reviews** — for `COMPLETED` bookings (marked automatically by the backend's daily completion job), the booking detail page shows a review form (1–5 stars + optional comment, max 1000 chars). Once reviewed, the booking shows the submitted review instead of the form. **My reviews** (`/reviews`) lists the user's reviews with property links, stars, comments and dates.
- **Admin dashboard** (`/admin`, ADMIN only) — platform stats for users, properties, bookings and reviews (including average rating), plus a moderation form to approve a property by ID (sets status to `ACTIVE`).
- Route guards — logged-out users visiting protected routes are sent to `/login`; GUEST accounts see "Host account required" on host pages, and non-ADMIN accounts see "Admin account required" on `/admin`.
- Friendly 404 state for missing or non-public properties.

> **Note:** In dev mode the backend returns `devOtp` in the OTP response, so the OTP screen shows it with a **Fill OTP** shortcut. The seeded admin account (dev) uses phone `9000000000`.

## Routes

| Path | Page |
|---|---|
| `/` | Property listing |
| `/property/:id` | Property detail, reviews, availability |
| `/login` | Phone + OTP login |
| `/register` | Guest/Host registration with OTP verification |
| `/bookings` | My bookings (logged-in users) |
| `/bookings/:id` | Booking detail, cancel, and review completed stays |
| `/reviews` | My reviews (logged-in users) |
| `/host` | Host dashboard (HOST only) |
| `/host/bookings` | Booking requests on the host's properties |
| `/host/properties/new` | Create a new property |
| `/host/properties/:id/edit` | Edit property details, status, and photos |
| `/admin` | Admin stats + property approval (ADMIN only) |

## Backend API

The app expects the VILLO Spring Boot backend at `http://localhost:8080`. In development, Vite proxies `/api` requests to it (see `vite.config.js`), so no CORS configuration is needed. Override the proxy target with the `VITE_API_PROXY` environment variable if your backend runs elsewhere.

| Method | Endpoint | Used for |
|---|---|---|
| GET | `/api/properties` | Property listing |
| GET | `/api/properties/{id}` | Property detail |
| GET | `/api/properties/{id}/reviews?page=&size=` | Paginated reviews |
| GET | `/api/properties/{id}/availability?checkIn=&checkOut=` | Date availability + price quote |
| POST | `/api/auth/register` | Create GUEST/HOST account and send OTP |
| POST | `/api/auth/login` | Request login OTP for an existing phone |
| POST | `/api/auth/login/verify` | Verify OTP → access token + user |
| GET | `/api/auth/me` | Restore current user from Bearer token |
| GET | `/api/host/properties` | Host's own properties (DRAFT included) |
| POST | `/api/properties` | Create property (starts as DRAFT) |
| PUT | `/api/properties/{id}` | Update own property |
| PATCH | `/api/properties/{id}/status` | Change property status |
| POST | `/api/properties/{id}/images` | Upload property image (multipart `file`) |
| DELETE | `/api/properties/{id}/images/{imageId}` | Delete property image |
| PATCH | `/api/properties/{id}/images/{imageId}/cover` | Set cover image |
| POST | `/api/bookings` | Create booking request (`PENDING`) |
| GET | `/api/bookings/my` | Logged-in user's bookings |
| GET | `/api/bookings/{id}` | Booking detail (guest or host) |
| PATCH | `/api/bookings/{id}/cancel` | Guest cancels own booking |
| GET | `/api/host/bookings` | Bookings on host's properties |
| PATCH | `/api/host/bookings/{id}/confirm` | Host confirms or rejects a `PENDING` booking |
| POST | `/api/bookings/{id}/review` | Review own `COMPLETED` booking (once) |
| GET | `/api/reviews/my` | Reviews written by the logged-in user |
| GET | `/api/admin/stats` | Admin dashboard counts + average rating |
| PATCH | `/api/admin/properties/{id}/approve` | Admin approves a property (`ACTIVE`) |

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
│   ├── admin.js               # Admin stats + property approval
│   ├── client.js              # Axios instance, Bearer token interceptor
│   ├── auth.js                # Register, OTP request/verify, /me
│   ├── bookings.js            # Booking create/list/detail/cancel/host decision
│   ├── host.js                # Host properties, status, image APIs
│   ├── properties.js          # Property/review/availability calls
│   └── reviews.js             # Create booking review + my reviews
├── components/
│   ├── AdminOnly.jsx          # Route guard for ADMIN-only pages
│   ├── AvailabilityCalendar.jsx # Two-week availability dots on property cards
│   ├── AvailabilityPanel.jsx  # Dates, guests, availability, price quote + booking
│   ├── BookingCard.jsx        # Booking summary with cancel/confirm/reject actions
│   ├── FilterDrawer.jsx       # Home filter drawer (city, ranges, amenities, sort, dates)
│   ├── HostOnly.jsx           # Route guard for HOST-only pages
│   ├── OtpForm.jsx            # Shared OTP entry + resend + dev OTP helper
│   ├── PropertyCard.jsx       # Listing card
│   ├── PropertyGallery.jsx    # Cover image + thumbnails
│   ├── PropertyImageManager.jsx # Upload/delete/set-cover photos
│   ├── PropertyStatusActions.jsx # Publish/deactivate status buttons
│   ├── RequireAuth.jsx        # Route guard for logged-in pages
│   ├── ReviewForm.jsx         # Star rating + comment form
│   └── ReviewsSection.jsx     # Paginated guest reviews
├── context/
│   ├── AuthProvider.jsx       # Session state, /me restore, login/logout
│   └── auth.js                # AuthContext + useAuth hook
├── pages/
│   ├── AdminDashboardPage.jsx # /admin
│   ├── BookingDetailPage.jsx  # /bookings/:id
│   ├── HostBookingsPage.jsx   # /host/bookings
│   ├── HostPropertiesPage.jsx # /host dashboard
│   ├── HostPropertyFormPage.jsx # /host/properties/new + :id/edit
│   ├── LoginPage.jsx          # /login
│   ├── MyBookingsPage.jsx     # /bookings
│   ├── MyReviewsPage.jsx      # /reviews
│   ├── RegisterPage.jsx       # /register
│   ├── PropertyDetailPage.jsx # /property/:id
│   └── PropertyListPage.jsx   # /
├── utils/
│   ├── booking.js             # Status styles, nights, cancel eligibility
│   ├── calendar.js            # Current + next week (14 days) builder
│   ├── errors.js              # API error message helper
│   └── format.js              # INR/date formatting helpers
├── App.jsx                    # Navbar (auth state) + routes
├── App.css
├── index.css
└── main.jsx                   # Entry point (BrowserRouter + AuthProvider + Bootstrap CSS)
```

## Related Repository

Backend (Spring Boot + MySQL): [ByteSH/VILLO](https://github.com/ByteSH/VILLO)
