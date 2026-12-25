# VILLO Client — Application & API Guide

This document explains how the VILLO React frontend is put together, where each feature lives, and how it maps to the current backend contract (21 endpoints).

---

## 1. Application overview

| | |
|---|---|
| App | VILLO — village house booking platform (India) |
| Frontend | React 19 + Vite 8, React Router 7, Axios, Bootstrap 5 + custom CSS |
| Backend | Spring Boot at `http://localhost:8080` (dev proxy `/api` in `vite.config.js`) |
| Auth | Phone + OTP → JWT. Phone is the only identity (no username/email/password) |
| Role restrictions | `/api/host/**` is HOST-only (GUEST gets 403). All `/host/**` routes use `HostOnly`; `GuestOnly` redirects HOST accounts away from guest pages. Hosts can never book or switch to guest. |
| Token storage | `localStorage` key `villo_access_token`; Axios request interceptor adds `Authorization: Bearer <token>` |
| 401 handling | `src/api/client.js` response interceptor clears token and redirects to `/login` |
| Roles | `GUEST` and `HOST` only. Registration is GUEST-only; HOST accounts are created by the VILLO team. |
| Guest theme | Indigo `#5b56e8`, cool off-white `#f5f5fb`; tokens in `src/index.css` |
| Host theme | Teal `#0f766e` shell scoped under `.host-shell` (header + nav in `HostLayout`) |
| Notifications | Toast stack via `ToastProvider` / `useToast` (`src/context/ToastProvider.jsx`, `src/context/toast.js`) |
| Entry | `src/main.jsx` → `BrowserRouter` + `AuthProvider` + `ToastProvider` → `App.jsx` |

### High-level flow

```
Browser
  └─ App.jsx (guest navbar/routes; owner routes use HostLayout header)
       ├─ /                      PropertyListPage (GUEST/logged-out; HOST → /host)
       │     ├─ FilterBar (villa search, city dropdown, Filters button)
       │     ├─ FilterDrawer (max budget, max guests, Pool/Turf checkboxes)
       │     ├─ PropertyCard → AvailabilityCalendar (2-week dots)
       │     ├─ QueriesModal (POST /api/queries → success animation)
       │     └─ GuestOnly (HOST users are redirected, no guest UI access)
       ├─ /property/:id          PropertyDetailPage (GUEST/logged-out; HOST → /host/properties/:id)
       │     ├─ PropertyGallery (arrows + thumbnails)
       │     └─ AvailabilityPanel (calendar + dates + client-side preview + Book Property)
       ├─ /login, /register      Phone + OTP; Owner login mode; OwnerRequestModal
       ├─ /bookings, /bookings/:id   MyBookingsPage, BookingDetailPage (GUEST; HOST → host shell)
       └─ /host...               HostLayout (teal owner shell, avatar details menu) + host pages
             ├─ /host            HostPropertiesPage (my properties)
             ├─ /host/bookings   HostBookingsPage
             ├─ /host/bookings/:id  BookingDetailPage (inside host shell)
             ├─ /host/properties HostAllPropertiesPage (all properties, read-only)
             ├─ /host/properties/:id  HostBrowseDetailPage (host dossier, read-only)
             └─ /host/properties/new, /:id/edit  HostPropertyFormPage
```

---

## 2. Routes and pages

| Route | File | What happens |
|---|---|---|
| `/` | `src/pages/PropertyListPage.jsx` | Fetches properties via `GET /api/properties`. Search by title, city multi-select, week-range navigator, Filters drawer, Queries modal. Guest/Logged-out only — HOST users are redirected to `/host` (no Switch to Host button). All filtering is client-side. |
| `/property/:id` | `src/pages/PropertyDetailPage.jsx` | Fetches one property (images, 90-day `bookedDates`, description, facts). No host section. Compact layout with booking sidebar. HOST users are redirected to `/host/properties/:id` so they never see booking controls. |
| `/login` | `src/pages/LoginPage.jsx` | Phone → `POST /api/auth/login` → `OtpForm` → `POST /api/auth/login/verify`. Works for GUEST and existing HOST accounts. "Login as Owner" switches helper text (same endpoint); "Request for Owner / Create Owner Account" opens `OwnerRequestModal`. HOST lands on `/host` (or host `from` path), GUEST on `/` (or `from` path). |
| `/register` | `src/pages/RegisterPage.jsx` | Name + Phone only (role always GUEST) → `POST /api/auth/register` → OTP verification. Helper text + "Request for Owner / Host" and "Owner Login" actions. Logged-in HOST redirects to `/host`. |
| `/bookings` | `src/pages/MyBookingsPage.jsx` | Logged-in guest's bookings with status tabs (`All`, `Pending`, `Confirmed`, `Completed`, `Cancelled`) + counts, status badges and guest cancel via `BookingCard`. HOST users redirect to `/host` (hosts cannot book). |
| `/bookings/:id` | `src/pages/BookingDetailPage.jsx` | Guest booking detail + price summary + cancel action. Logged-out → `/login`; HOST → `/host/bookings/:id`. |
| `/host` | `src/pages/HostPropertiesPage.jsx` | Owner dashboard (HOST only, wrapped in `HostLayout`) with host's own properties and edit links. |
| `/host/bookings` | `src/pages/HostBookingsPage.jsx`, `src/components/HostBookingsCalendar.jsx` | Owner booking requests with status tabs (`All`, `Pending`, `Confirmed`, `Completed`, `Cancelled`) + counts and confirm/reject, plus a separate **Calendar** tab and a **Calendar** header button beside **My properties** (both open the calendar view). Date-wise month calendar shows **green = available, yellow = pending, red = booked/confirmed** with property filter, month navigation, always-visible **Back to current month** button and monthly counts; updates instantly after confirm/reject. Compact cards sorted by check-in (earliest first) with check-in highlighted; 3-column grid on wide screens. Host cards link to host-shell routes. |
| `/host/bookings/:id` | `src/pages/BookingDetailPage.jsx` | Host booking request detail inside `HostLayout` (role-aware back/property links, no guest cancel). |
| `/host/properties` | `src/pages/HostAllPropertiesPage.jsx` | All properties browse for HOST accounts (`GET /api/host/properties-all`): host-themed read-only directory with owner details, search, no booking buttons. |
| `/host/properties/:id` | `src/pages/HostBrowseDetailPage.jsx` | Host property dossier (`GET /api/host/properties-all/{id}`): read-only description, facts, owner card, images, 90-day booked dates and listing dates. No booking calendar/form/button. |
| `/host/properties/new` | `src/pages/HostPropertyFormPage.jsx` | Owner create property. |
| `/host/properties/:id/edit` | `src/pages/HostPropertyFormPage.jsx` | Owner edit property + `PropertyImageManager`. |
| `*` | `src/App.jsx` (`NotFoundPage`) | 404 state. |

### Route guards

- `src/components/RequireAuth.jsx` — redirects logged-out users to `/login` (remembers `from`).
- `src/components/HostOnly.jsx` — allows only HOST accounts; guests see "Host account required" and owner accounts are created by the VILLO team.
- `GuestOnly` (in `src/App.jsx`) — HOST accounts are redirected from guest routes: `/` → `/host`, `/property/:id` → `/host/properties/:id`, `/bookings` → `/host`. Booking detail redirects HOST from `/bookings/:id` to `/host/bookings/:id`.
- Backend mirrors these restrictions: `SecurityConfig` requires HOST role for `/api/host/**` (guests get `403 You do not have permission to perform this action`).

---

## 3. Where each feature lives

| Feature | Main files | Notes |
|---|---|---|
| Auth state / session restore | `src/context/AuthProvider.jsx`, `src/context/auth.js` | Calls `GET /api/auth/me` with stored token; exposes `user`, `initializing`, `verifyOtp`, `logout`. |
| Phone + OTP forms | `src/components/OtpForm.jsx` | Verify code, resend OTP (`POST /api/auth/login`), dev OTP "Fill OTP" shortcut. |
| Owner request | `src/components/OwnerRequestModal.jsx`, `src/api/owner.js` | Name + phone + optional note. Logged-in users record `OWNER_REQUEST` via `POST /api/queries`; logged-out users hit the isolated stub `requestOwnerAccount()` (TODO until backend adds a public owner-request endpoint). |
| API layer | `src/api/client.js`, `auth.js`, `properties.js`, `bookings.js`, `host.js`, `queries.js`, `owner.js` | Central Axios instance + endpoint helpers. |
| Home search + city | `src/components/FilterBar.jsx` | Villa name search + city multi-select popover + Filters button. |
| Home filters drawer | `src/components/FilterDrawer.jsx` | Max budget, max guests, Pool/Turf checkboxes; draft state; Apply/Clear. |
| 2-week availability dots | `src/components/AvailabilityCalendar.jsx`, `src/utils/calendar.js` | 14-day grid; green available, red booked, muted past, ring today; week navigator client-side. |
| Property card | `src/components/PropertyCard.jsx` | Cover, title, location, guest count, chips, availability grid, price, Book Property. |
| Property gallery | `src/components/PropertyGallery.jsx` | Main image with prev/next arrows + thumbnails; image-failure fallback. |
| Booking calendar | `src/components/BookingCalendar.jsx` | Month dropdown + arrows; green/red/gold states; disables booked nights; rejects ranges spanning booked nights; same-day deselect; ✕ clear dates. |
| Booking sidebar | `src/components/AvailabilityPanel.jsx` | Price, guest cap, calendar, date inputs. **Client-side validation** (`checkIn >= today`, `checkOut > checkIn`, no booked nights in range) + **estimated total preview** (`pricePerNight × nights`). **Book Property** calls `POST /api/bookings` directly (`guests: 1`) — no availability API call. Handles 400/401/404/409 inline + toast. |
| My bookings / booking card | `src/pages/MyBookingsPage.jsx`, `src/components/BookingCard.jsx`, `src/components/BookingStatusTabs.jsx`, `src/utils/booking.js` | Status tabs + counts (`All` / `Pending` / `Confirmed` / `Completed` / `Cancelled`), status badges, date-derived fallback; cancel; host confirm/reject; toasts. Host-mode cards link to `/host/properties/:id` and `/host/bookings/:id`. |
| Booking detail | `src/pages/BookingDetailPage.jsx` | Stay details + cancel for eligible future guest bookings; role-aware links/status text; host request detail renders at `/host/bookings/:id` inside `HostLayout`. |
| Queries modal | `src/components/QueriesModal.jsx`, `src/api/queries.js` | Home `Queries` button opens modal with a support card; click sends `POST /api/queries` with `{ queryType: "CONTACT_SUPPORT" }` (no phone in body) + Bearer token; animated success state "Your request has been sent to our team". Logged-out click shows login hint. |
| Owner/Host workspace | `src/components/HostLayout.jsx`, `HostPropertiesPage.jsx`, `HostBookingsPage.jsx`, `HostPropertyFormPage.jsx`, `PropertyImageManager.jsx`, `api/host.js` | Separate teal shell + owner nav (My Properties, Booking Requests, Add Property, Properties). Top-right circular owner avatar opens owner details (name + phone from `/api/auth/me`) and Logout. No Switch to Guest, no booking actions. |
| Host all-properties browse | `src/pages/HostAllPropertiesPage.jsx`, `src/api/host.js` | `GET /api/host/properties-all` — read-only host directory of every property: cover, listing id, title, location/address, price, capacity/facts, Pool/Turf, host `{id, name, joinedAt}` (no phone), listed/updated dates, search. No Book Property button. |
| Host property dossier | `src/pages/HostBrowseDetailPage.jsx`, `src/api/host.js` | `GET /api/host/properties-all/{id}` — read-only host detail: image grid, description, facts, owner card, listed/updated dates and booked dates (next 90 days). No booking calendar/form/button. |
| Toast notifications | `src/context/ToastProvider.jsx`, `src/context/toast.js` | Top-right auto-dismissing success/error messages for booking, cancel, host actions, images, queries, owner request. |
| Theme / styling | `src/index.css`, `src/App.css` | Global tokens in `index.css`; guest + `.host-shell` styles in `App.css`. |

---

## 4. Booking flow (client-side checks, no availability API)

1. User opens `/property/:id`; `GET /api/properties/{id}` supplies details + 90-day `bookedDates`.
2. Calendar disables booked nights and past dates; user picks check-in/check-out (or uses date inputs).
3. `AvailabilityPanel` validates locally:
   - `checkIn` and `checkOut` selected, `checkIn >= today`, `checkOut > checkIn`
   - no `bookedDates` date in `[checkIn, checkOut)`
   - `guests` (1) `<= maxGuests`
   - shows estimated total = `pricePerNight × nights`.
4. **Book Property** calls `POST /api/bookings` `{ propertyId, checkIn, checkOut, guests: 1 }` with Bearer token.
   - 201 → toast success + navigate `/bookings` with flash; booking appears in My Bookings as `PENDING`.
   - 409 → inline "Selected dates are not available" message + error toast (backend re-validates overlaps).
   - 400 / 401 / 404 → readable error from `getApiErrorMessage`.
5. Guest can cancel via `PATCH /api/bookings/{id}/cancel` (My Bookings card or booking detail page).
6. **HOST restrictions:** hosts never see booking UI — `/`, `/property/:id` and `/bookings*` redirect HOST accounts into the host shell, and host browse pages have no Book Property controls. Backend booking API still validates ownership/dates.

---

## 5. Query & owner request flows

**Support query:**
1. Home **Queries** button opens `QueriesModal` — no request yet.
2. Card button "Click here to connect with our support team" → `POST /api/queries` `{ queryType: "CONTACT_SUPPORT" }` + Bearer token. Phone is taken by backend from JWT.
3. Success animation: "Your request has been sent to our team". Button disabled while in-flight.

**Owner request:**
- From Login/Register → `OwnerRequestModal`: Name, Phone, optional note.
- If logged in → `POST /api/queries` `{ queryType: "OWNER_REQUEST" }` (note is not stored by backend yet).
- If logged out → `requestOwnerAccount()` stub returns simulated submitted state; no nonexistent endpoint is called (TODO in `src/api/owner.js`).
- Never calls `/api/auth/register` with `role: "HOST"` — backend forces GUEST.

**Login as Owner:**
- Same phone + OTP flow (`POST /api/auth/login` → `verify`). Only the page helper text changes; after verify, `user.role === 'HOST'` routes to `/host`.

**Host restrictions (backend + frontend):**
- `/api/host/**` requires HOST role (`SecurityConfig`); GUEST tokens receive `403`, no token `401`. All `/host/**` routes are guarded by `HostOnly` and wrapped in `HostLayout`.
- HOST accounts cannot switch to guest or book: guest routes redirect into host pages (`/` → `/host`, `/property/:id` → `/host/properties/:id`, `/bookings` → `/host`, `/bookings/:id` → `/host/bookings/:id`). The host shell has no Switch to Guest / Book Property controls.
- Host browse APIs return `host { id, name, joinedAt }` only — host phone is hidden by the backend. The owner's own phone in the host avatar menu comes from `GET /api/auth/me`.

---

## 6. Backend API usage map (21 endpoints)

| # | Backend endpoint | Frontend helper | Called from | Auth | Notes |
|---|---|---|---|---|---|
| 1 | `GET /api/properties` | `properties.js` → `getProperties()` | `PropertyListPage` | Public | `?city=` param not used (client-side city filter). |
| 2 | `GET /api/properties/{id}` | `properties.js` → `getProperty(id)` | `PropertyDetailPage`, `PropertyImageManager` | Public | No `host` object in response; `createdAt`/`updatedAt` not displayed. |
| 3 | `POST /api/auth/register` | `auth.js` → `registerUser({ name, phone })` | `RegisterPage` | Public | Guest only, no `role` field. |
| 4 | `POST /api/auth/login` | `auth.js` → `requestLoginOtp(phone)` | `LoginPage`, `OtpForm` resend | Public | Same for GUEST and existing HOST. |
| 5 | `POST /api/auth/login/verify` | `auth.js` → `verifyLoginOtp({ phone, otp })` | `AuthProvider.verifyOtp` via `OtpForm` | Public | Stores token + user; role decides landing. |
| 6 | `GET /api/auth/me` | `auth.js` → `getMe()` | `AuthProvider` | JWT | Restores session on reload. |
| 7 | `POST /api/properties` | `host.js` → `createProperty(payload)` | `HostPropertyFormPage` | HOST | |
| 8 | `PUT /api/properties/{id}` | `host.js` → `updateProperty(id, payload)` | `HostPropertyFormPage` | HOST | |
| 9 | `GET /api/host/properties` | `host.js` → `getHostProperties()` | `HostPropertiesPage`, `HostPropertyFormPage` | HOST | |
| 10 | `POST /api/properties/{id}/images` | `host.js` → `uploadPropertyImage(id, file)` | `PropertyImageManager` | HOST | multipart field `file`. |
| 11 | `DELETE /api/properties/{id}/images/{imageId}` | `host.js` → `deletePropertyImage(id, imageId)` | `PropertyImageManager` | HOST | 204 no content. |
| 12 | `PATCH /api/properties/{id}/images/{imageId}/cover` | `host.js` → `setPropertyCoverImage(id, imageId)` | `PropertyImageManager` | HOST | |
| 13 | `POST /api/bookings` | `bookings.js` → `createBooking({ propertyId, checkIn, checkOut, guests })` | `AvailabilityPanel` | JWT | `guests: 1`. |
| 14 | `GET /api/bookings/my` | `bookings.js` → `getMyBookings()` | `MyBookingsPage` | JWT | |
| 15 | `GET /api/bookings/{id}` | `bookings.js` → `getBooking(id)` | `BookingDetailPage` | JWT | |
| 16 | `PATCH /api/bookings/{id}/cancel` | `bookings.js` → `cancelBooking(id)` | `BookingDetailPage`, `BookingCard` | JWT | |
| 17 | `GET /api/host/bookings` | `bookings.js` → `getHostBookings()` | `HostBookingsPage` | HOST | |
| 18 | `PATCH /api/host/bookings/{id}/confirm` | `bookings.js` → `decideHostBooking(id, status)` | `BookingCard` (HostBookingsPage) | HOST | `CONFIRMED` or `CANCELLED`. |
| 19 | `POST /api/queries` | `queries.js` → `createQuery({ queryType })` | `QueriesModal`, `OwnerRequestModal` (logged-in) | JWT | Body only `queryType` (`CONTACT_SUPPORT` / `OWNER_REQUEST`); phone from JWT. |
| 20 | `GET /api/host/properties-all` | `host.js` → `getAllHostBrowseProperties()` | `HostAllPropertiesPage` | HOST | All properties (not only own) with `host { id, name, joinedAt }`, `coverImage`, listing/update dates. `403` GUEST. |
| 21 | `GET /api/host/properties-all/{id}` | `host.js` → `getHostBrowseProperty(id)` | `HostBrowseDetailPage` | HOST | Any property with `host`, `images[]`, `bookedDates[]` (next 90 days), full facts/dates. `403` GUEST, `404` unknown id. |

### Removed from backend — never call

- `GET /public/health-check`
- `GET /api/properties/{id}/availability` — replaced by client-side validation + estimated total from `bookedDates` and `pricePerNight`.
- `hostName` in public property list and `host` object in public property detail — removed from responses. (Host-only browse APIs intentionally include `host { id, name, joinedAt }`, never phone.)
- `host` phone in host browse responses — removed by backend; current user's phone comes only from `GET /api/auth/me`.
- `role` in `POST /api/auth/register` — removed; registration always creates GUEST.
- Reviews, Admin and property status endpoints (already removed earlier).

### Unused / partial frontend details

- `GET /api/properties?city=` is supported by backend but frontend filters cities locally from the fetched list.
- Public detail `createdAt`/`updatedAt` are not shown in the guest UI; host browse pages do display listing/update dates.
- `POST /api/queries` owner request note is not stored by backend yet; `src/api/owner.js` stub is used for logged-out owner requests until a public endpoint exists.
- Guest booking UI has no guests selector (uses `guests: 1`), per earlier product decision.
- Host browse pages are read-only; no booking actions exist for hosts.

---

## 7. Local development

```bash
npm install
npm run dev   # http://localhost:5173, proxies /api -> http://localhost:8080
npm run build
npm run lint
```

Optional: set `VITE_API_PROXY` to point the dev proxy at a different backend URL.

### Test accounts (seeded backend, login via OTP with devOtp)

- HOST: `9876543210` (Ramesh Patil), `9876543211` (Sunita Devi)
- GUEST: `9876543212` (Aarav Sharma), `9876543213` (Priya Nair), `9876543214` (Imran Qureshi)

### Related files

- Frontend README: `README.md`
- Backend API reference: `../VILLO/docs/API_DOCUMENTATION.md`
- Backend repo: https://github.com/ByteSH/VILLO
- Frontend repo: https://github.com/ByteSH/VILLO-CLIENT
