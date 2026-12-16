# VILLO — Client

React frontend for **VILLO**, a village house booking platform for rural India. Guests can browse active village stays, view detailed property information and guest reviews, and check date-wise availability with an instant price quote.

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19 + Vite 8 |
| Routing | React Router 7 |
| HTTP | Axios |
| Styling | Bootstrap 5 + custom CSS |
| Lint | ESLint |

## Features

- **Property listing** (`/`) — responsive cards showing cover image, location, host, rating/review count, price per night, and guest capacity.
  - `ACTIVE` properties use a light green card and green status badge; `DRAFT` / `INACTIVE` use light red.
  - Booking button: red disabled **Booked** button when the property has an active booking (`PENDING` / `CONFIRMED`), green **Book Property** button when available.
  - Loading, empty, error + retry states.
- **Property detail** (`/property/:id`) — full property info with image gallery, description, amenities/facts, host info, and booking sidebar.
- **Guest reviews** — paginated reviews (5 per page) loaded from the backend, newest first.
- **Availability check** — pick check-in/check-out dates to check whether they are free and get a nights × price total quote. Shows green when available (with a **Book Property** button) and red when dates overlap an existing booking.
- Friendly 404 state for missing or non-public properties.

> **Note:** `Book Property` currently shows a placeholder message — the booking creation API (`POST /api/bookings`) is not implemented yet.

## Backend API

The app expects the VILLO Spring Boot backend at `http://localhost:8080`. In development, Vite proxies `/api` requests to it (see `vite.config.js`), so no CORS configuration is needed.

| Method | Endpoint | Used for |
|---|---|---|
| GET | `/api/properties` | Property listing |
| GET | `/api/properties/{id}` | Property detail |
| GET | `/api/properties/{id}/reviews?page=&size=` | Paginated reviews |
| GET | `/api/properties/{id}/availability?checkIn=&checkOut=` | Date availability + price quote |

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
│   └── properties.js          # Axios instance + property/review/availability calls
├── components/
│   ├── AvailabilityPanel.jsx  # Date picker, availability check, price quote
│   ├── PropertyCard.jsx       # Listing card
│   ├── PropertyGallery.jsx    # Cover image + thumbnails
│   └── ReviewsSection.jsx     # Paginated guest reviews
├── pages/
│   ├── PropertyDetailPage.jsx # /property/:id
│   └── PropertyListPage.jsx   # /
├── utils/
│   ├── errors.js              # API error message helper
│   └── format.js              # INR/date formatting helpers
├── App.jsx                    # Navbar + routes
├── App.css
├── index.css
└── main.jsx                   # Entry point (BrowserRouter + Bootstrap CSS)
```

## Related Repository

Backend (Spring Boot + MySQL): [ByteSH/VILLO](https://github.com/ByteSH/VILLO)
