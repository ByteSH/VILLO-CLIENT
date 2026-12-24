# VILLO Client — Application & API Guide

This document explains how the VILLO React frontend is put together, where each feature lives, and exactly which backend APIs (`VILLO/docs/API_DOCUMENTATION.md`) are used — and which ones are not used yet.

---

## 1. Application overview

| | |
|---|---|
| App | VILLO — village house booking platform (India) |
| Frontend | React 19 + Vite 8, React Router 7, Axios, Bootstrap 5 + custom CSS |
| Backend | Spring Boot at `http://localhost:8080` (dev proxy `/api` set in `vite.config.js`) |
| Auth | Phone + OTP → JWT. Phone is the only identity (no username/email/password) |
| Token storage | `localStorage` key `villo_access_token`; sent as `Authorization: Bearer <token>` by Axios interceptor (`src/api/client.js`) |
| Theme | Indigo primary `#5b56e8`, cool off-white background `#f5f5fb`, cards with soft shadows; tokens in `src/index.css` |
| Entry | `src/main.jsx` → `BrowserRouter` + `AuthProvider` → `App.jsx` |

### High-level flow

```
Browser
  └─ App.jsx (navbar + routes + guards)
       ├─ /                      PropertyListPage (home)
       │     ├─ FilterBar (villa search, city dropdown, Filters button)
       │     ├─ FilterDrawer (max budget, max guests, Pool/Turf checkboxes)
       │     ├─ PropertyCard → AvailabilityCalendar (2-week dots)
       │     └─ QueriesModal (support query API + success card)
       ├─ /property/:id          PropertyDetailPage
       │     ├─ PropertyGallery (arrows + thumbnails)
       │     └─ AvailabilityPanel (BookingCalendar + dates + Book Property)
       ├─ /login, /register      Phone + OTP (OtpForm)
       ├─ /bookings, /bookings/:id   MyBookingsPage, BookingDetailPage
       └─ /host...               Host pages (dashboard, bookings, property form, images)
```

---

## 2. Routes and pages

| Route | File | What happens |
|---|---|---|
| `/` | `src/pages/PropertyListPage.jsx` | Fetches all properties once. Search by title, city multi-select, week-range navigator (client-side computed 2-week window), Filters drawer (max budget, max guests, Pool/Turf), Queries modal trigger. All filtering is client-side after the single list call. |
| `/property/:id` | `src/pages/PropertyDetailPage.jsx` | Fetches one property (images, `bookedDates` 90 days, description, facts). Compact layout: gallery + About/The stay + booking sidebar. |
| `/login` | `src/pages/LoginPage.jsx` | Phone → `POST /api/auth/login` (OTP) → `OtpForm` → `POST /api/auth/login/verify` → stores token + user. |
| `/register` | `src/pages/RegisterPage.jsx` | Name + phone + role (GUEST/HOST) → `POST /api/auth/register` (OTP) → `OtpForm` verifies and logs in. |
| `/bookings` | `src/pages/MyBookingsPage.jsx` | Logged-in user's bookings with status badges; guest cancel via `BookingCard`. |
| `/bookings/:id` | `src/pages/BookingDetailPage.jsx` | Booking detail + price summary + cancel action. |
| `/host` | `src/pages/HostPropertiesPage.jsx` | **Host module** — host's properties + stats. |
| `/host/bookings` | `src/pages/HostBookingsPage.jsx` | **Host module** — booking requests with confirm/reject. |
| `/host/properties/new` | `src/pages/HostPropertyFormPage.jsx` | **Host module** — create property. |
| `/host/properties/:id/edit` | `src/pages/HostPropertyFormPage.jsx` | **Host module** — edit property + `PropertyImageManager` (upload/delete/set cover). |
| `*` | `src/App.jsx` (`NotFoundPage`) | 404 state. |

### Route guards

- `src/components/RequireAuth.jsx` — redirects logged-out users to `/login` (remembers `from` path).
- `src/components/HostOnly.jsx` — blocks non-HOST users with a friendly message.

---

## 3. Where each feature lives

| Feature | Main files | Notes |
|---|---|---|
| Auth state / session restore | `src/context/AuthProvider.jsx`, `src/context/auth.js` | On load, calls `GET /api/auth/me` with stored token; exposes `user`, `initializing`, `verifyOtp`, `logout`. |
| Phone + OTP forms | `src/components/OtpForm.jsx` | Verify code, resend OTP (`POST /api/auth/login`), dev OTP "Fill OTP" shortcut when backend returns `devOtp`. |
| API layer | `src/api/client.js`, `src/api/auth.js`, `src/api/properties.js`, `src/api/bookings.js`, `src/api/host.js`, `src/api/queries.js` | Central Axios instance + endpoint helpers. |
| Home search + city | `src/components/FilterBar.jsx` | Villa name search (case-insensitive `title` match) + city multi-select popover with search + Filters button (badge shows active drawer filters). |
| Home filters drawer | `src/components/FilterDrawer.jsx` | Right-side floating card over dark backdrop. Draft state for max budget, max guests, Pool/Turf checkboxes; Apply commits, Clear resets draft. Esc/backdrop/× closes. |
| 2-week availability dots | `src/components/AvailabilityCalendar.jsx`, `src/utils/calendar.js` | 14-day grid (Mon–Sun × 2). Green = available, red = booked, muted = past, ring = today. Week navigator (`‹ ›`) shifts window client-side. |
| Property card | `src/components/PropertyCard.jsx` | Cover, title, location, guest count, Pool/Turf chips, availability grid, price, Book Property. |
| Property gallery | `src/components/PropertyGallery.jsx` | Main image with prev/next arrows + thumbnail buttons; fallback when image fails. |
| Booking calendar | `src/components/BookingCalendar.jsx` | Month dropdown + arrows (current + next 3 months). Green available / red booked / gold selected with ring / gold outline in-range. Blocks ranges spanning booked nights; select same check-in again deselects; ✕ icon clears dates; dates beyond 3 months show inline message. |
| Booking sidebar + booking action | `src/components/AvailabilityPanel.jsx` | Price, guest cap, calendar, check-in/out inputs. **Book Property** does availability check first; if available, immediately creates booking (`guests: 1`) and navigates to `/bookings` with a success flash. Handles own property, logged-out redirect, 409 conflict, inline errors. |
| My bookings / booking card | `src/pages/MyBookingsPage.jsx`, `src/components/BookingCard.jsx`, `src/utils/booking.js` | Status styling + fallback derived from dates if API omits `status`; guest cancel; host confirm/reject actions. |
| Booking detail | `src/pages/BookingDetailPage.jsx` | Stay details + cancel for eligible future bookings. |
| Queries modal | `src/components/QueriesModal.jsx`, `src/api/queries.js` | Home page `Queries` button opens modal with support **card**; clicking card calls `POST /api/queries` with `{ phone, queryType: 'SUPPORT_QUERY' }` + Bearer token; success state animates "Your request has been sent to our team". Nothing is sent on modal open. Logged-out click shows login hint. |
| Host module | `src/pages/HostPropertiesPage.jsx`, `HostBookingsPage.jsx`, `HostPropertyFormPage.jsx`, `src/components/PropertyImageManager.jsx`, `src/api/host.js` | **Decision pending** — currently functional and wired to host APIs; product owner plans to review/remove host side later. |
| Theme / styling | `src/index.css`, `src/App.css` | CSS variables in `index.css`; all component styles in `App.css`. |

---

## 4. Verified booking flow

1. User opens `/property/:id` and picks check-in/check-out on `BookingCalendar` (or date inputs).
2. Clicks **Book Property** (`AvailabilityPanel.handleBook`):
   - Validates dates, redirects to `/login` if logged out, blocks own property.
   - Calls `GET /api/properties/{id}/availability?checkIn=&checkOut=` (price quote + availability).
   - If unavailable → shows "Not available for these dates".
   - If available → calls `POST /api/bookings` with `{ propertyId, checkIn, checkOut, guests: 1 }` (token attached).
   - On success navigates to `/bookings` with a flash message; a 409 conflict sets the unavailable message.
3. `/bookings` (`MyBookingsPage`) calls `GET /api/bookings/my` and displays the newly created `PENDING` booking; cancel uses `PATCH /api/bookings/{id}/cancel`.

> Tested manually: a booking created from the detail page appears properly in **My Bookings**.

---

## 5. Query flow

1. Home page **Queries** button (`PropertyListPage`) opens `QueriesModal` — no API call happens at this point.
2. Modal shows a card-style button: "Click here to connect with our support team".
3. Clicking the card calls `createQuery({ phone: user.phone, queryType: 'SUPPORT_QUERY' })` → `POST /api/queries` with Bearer token.
4. Backend saves a row in `user_queries` (phone from JWT + `queryType`) and returns `{ id, phone, queryType, createdAt }`.
5. Modal swaps the card to an animated success state: **"Your request has been sent to our team"**.

Notes:
- Logged-out users see "Please login to send a request to our support team." (backend requires JWT for this endpoint).
- The backend `QueryCreateRequest` only defines `queryType`; it derives `phone` from JWT, so the `phone` field sent by the frontend is currently redundant/ignored by the backend (harmless).
- No `tel:` link is used anymore, so browsers won't show an "Open app?" dialog.

---

## 6. Backend API usage map

Base URL in dev: `/api` via Vite proxy → `http://localhost:8080`. Backend reference: `VILLO/docs/API_DOCUMENTATION.md` (21 endpoints).

### Used by the frontend

| # | Backend endpoint | Frontend helper (`src/api/...`) | Called from | Auth | Notes |
|---|---|---|---|---|---|
| 2 | `GET /api/properties` | `properties.js` → `getProperties()` | `PropertyListPage` | Public | Called once to load all properties. **`?city=` query param is NOT used** — city filtering happens client-side from the returned list. |
| 3 | `GET /api/properties/{id}` | `properties.js` → `getProperty(id)` | `PropertyDetailPage`, `PropertyImageManager` (for images) | Public | Uses title, description, address, city/district/state, pricePerNight, maxGuests, bedrooms, bathrooms, pool, turf, images, bookedDates. **`host`, `createdAt`, `updatedAt` are not displayed.** |
| 4 | `GET /api/properties/{id}/availability` | `properties.js` → `checkPropertyAvailability(id, { checkIn, checkOut })` | `AvailabilityPanel.handleBook` | Public | Response used only for `available`; price total is recomputed/ignored in UI now (booking button is one-click). |
| 5 | `POST /api/auth/register` | `auth.js` → `registerUser({ name, phone, role })` | `RegisterPage` | Public | Returns OTP response (`devOtp` used in dev). |
| 6 | `POST /api/auth/login` | `auth.js` → `requestLoginOtp(phone)` | `LoginPage`, `OtpForm` (resend OTP) | Public | Sends OTP; used for login and OTP resend. |
| 7 | `POST /api/auth/login/verify` | `auth.js` → `verifyLoginOtp({ phone, otp })` | `AuthProvider.verifyOtp` (via `OtpForm`) | Public | Returns `accessToken` + `user`; token saved in `localStorage`. |
| 8 | `GET /api/auth/me` | `auth.js` → `getMe()` | `AuthProvider` mount restore | JWT | Restores session on reload; clears token on failure. |
| 15 | `POST /api/bookings` | `bookings.js` → `createBooking({ propertyId, checkIn, checkOut, guests })` | `AvailabilityPanel.handleBook` | JWT | Always sends `guests: 1` (guests input removed from UI). |
| 16 | `GET /api/bookings/my` | `bookings.js` → `getMyBookings()` | `MyBookingsPage` | JWT | Guest's bookings list. |
| 17 | `GET /api/bookings/{id}` | `bookings.js` → `getBooking(id)` | `BookingDetailPage` | JWT | Booking detail. |
| 18 | `PATCH /api/bookings/{id}/cancel` | `bookings.js` → `cancelBooking(id)` | `BookingDetailPage`, `BookingCard` | JWT | Guest cancel. |
| 21 | `POST /api/queries` | `queries.js` → `createQuery({ phone, queryType })` | `QueriesModal` card click | JWT | Sends `queryType: "SUPPORT_QUERY"` (plus `phone` field; backend uses JWT phone). |

### Host APIs currently wired to the Host module (decision pending)

These are implemented in the frontend today and used by the host pages, but per current plan the host-side functionality will be reviewed/removed later — do not treat them as permanent guest-facing APIs:

| # | Backend endpoint | Frontend helper | Called from |
|---|---|---|---|
| 9 | `POST /api/properties` | `host.js` → `createProperty(payload)` | `HostPropertyFormPage` |
| 10 | `PUT /api/properties/{id}` | `host.js` → `updateProperty(id, payload)` | `HostPropertyFormPage` |
| 11 | `GET /api/host/properties` | `host.js` → `getHostProperties()` | `HostPropertiesPage`, `HostPropertyFormPage` |
| 12 | `POST /api/properties/{id}/images` | `host.js` → `uploadPropertyImage(id, file)` | `PropertyImageManager` |
| 13 | `DELETE /api/properties/{id}/images/{imageId}` | `host.js` → `deletePropertyImage(id, imageId)` | `PropertyImageManager` |
| 14 | `PATCH /api/properties/{id}/images/{imageId}/cover` | `host.js` → `setPropertyCoverImage(id, imageId)` | `PropertyImageManager` |
| 19 | `GET /api/host/bookings` | `bookings.js` → `getHostBookings()` | `HostBookingsPage` |
| 20 | `PATCH /api/host/bookings/{id}/confirm` | `bookings.js` → `decideHostBooking(id, status)` | `BookingCard` (via `HostBookingsPage`) |

Host frontend surface: routes `/host`, `/host/bookings`, `/host/properties/new`, `/host/properties/:id/edit`; components `HostOnly`, `PropertyImageManager`; pages listed above; `src/api/host.js`; host-related helpers in `src/api/bookings.js`. Removing the host module later would also remove these routes, links in `UserMenu` (Host Dashboard / Booking Requests), and the Host role option on `/register` (if guests-only registration is desired).

### Backend APIs NOT used by the frontend

| # | Backend endpoint | Status | Reason / note |
|---|---|---|---|
| 1 | `GET /public/health-check` | **Not used** | No frontend call; only for backend uptime/debug checks. |

Partially used details (backend returns them, frontend does not consume them):

- `GET /api/properties` — optional `?city=` query filter is **unused**; frontend fetches the full list and filters by city on the client. `hostName` field is also not displayed on cards.
- `GET /api/properties/{id}` — `host` (id/name/joinedAt), `createdAt`, `updatedAt` are unused in the UI.
- `GET /api/properties/{id}/availability` — only `available` is used to gate booking; `nights`/`pricePerNight`/`totalAmount` are not rendered in the panel anymore (server still computes `totalAmount` when the booking is created).
- `POST /api/queries` — backend accepts only `queryType`; frontend also sends `phone` (currently ignored, phone comes from JWT).
- `POST /api/bookings` — `guests` is sent as `1` because the guests input was removed from the detail page.

### Backend reference endpoints that no longer exist (already removed from backend docs)

Reviews (`/properties/{id}/reviews`, etc.), admin dashboard APIs and property status API were removed from the backend and corresponding frontend files (`api/reviews.js`, `api/admin.js`, `AdminOnly.jsx`, reviews/admin pages, `PropertyStatusActions.jsx`) were deleted — do not re-add them.

---

## 7. Local development

```bash
npm install
npm run dev   # http://localhost:5173, proxies /api -> http://localhost:8080
npm run build
npm run lint
```

Optional: set `VITE_API_PROXY` to point the dev proxy at a different backend URL.

### Related files

- Frontend README: `README.md`
- Backend API reference: `../VILLO/docs/API_DOCUMENTATION.md`
- Backend repo: https://github.com/ByteSH/VILLO
- Frontend repo: https://github.com/ByteSH/VILLO-CLIENT
