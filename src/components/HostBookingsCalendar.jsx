/*
 * Month-wise host availability calendar: green = available, yellow = pending,
 * red = booked (confirmed/completed). Property filter + month navigation.
 */

import { useMemo, useState } from 'react'
import { WEEKDAY_LABELS } from '../utils/calendar'
import { nightsBetween, resolveBookingStatus } from '../utils/booking'
import {
  addDaysToInputValue,
  formatLocalDate,
  toDateInputValue,
} from '../utils/format'

function buildMonthCells(year, month) {
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const jsDay = firstDay.getDay() // 0 = Sunday
  const leading = jsDay === 0 ? 6 : jsDay - 1 // Monday-first grid
  const cells = []

  for (let i = 0; i < leading; i += 1) cells.push(null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      value: toDateInputValue(new Date(year, month, day)),
    })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function getCurrentMonth() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export default function HostBookingsCalendar({ bookings = [] }) {
  const [viewMonth, setViewMonth] = useState(getCurrentMonth)
  const [selectedPropertyId, setSelectedPropertyId] = useState('ALL')

  const todayValue = toDateInputValue(new Date())
  const monthOptions = useMemo(() => buildMonthCells(viewMonth.year, viewMonth.month), [viewMonth])
  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(
    'en-IN',
    { month: 'long', year: 'numeric' },
  )

  const properties = useMemo(() => {
    const map = new Map()
    for (const booking of bookings) {
      if (booking.propertyId == null) continue
      const key = String(booking.propertyId)
      if (!map.has(key)) {
        map.set(key, booking.propertyTitle || `Property #${key}`)
      }
    }
    return Array.from(map, ([id, title]) => ({ id, title })).sort((a, b) =>
      a.title.localeCompare(b.title),
    )
  }, [bookings])

  const activePropertyId =
    selectedPropertyId === 'ALL' ||
    properties.some((property) => property.id === selectedPropertyId)
      ? selectedPropertyId
      : 'ALL'

  const propertyBookings = useMemo(
    () =>
      activePropertyId === 'ALL'
        ? bookings
        : bookings.filter(
            (booking) => String(booking.propertyId) === activePropertyId,
          ),
    [bookings, activePropertyId],
  )

  const dayStatuses = useMemo(() => {
    const statuses = new Map()
    for (const booking of propertyBookings) {
      const status = resolveBookingStatus(booking)
      let nextStatus = null
      if (status === 'PENDING') nextStatus = 'PENDING'
      else if (status === 'CONFIRMED' || status === 'COMPLETED') {
        nextStatus = 'BOOKED'
      }
      if (!nextStatus || !booking.checkIn || !booking.checkOut) continue

      const nights = nightsBetween(booking.checkIn, booking.checkOut)
      if (nights <= 0) continue

      let date = booking.checkIn
      for (let i = 0; i < nights; i += 1) {
        if (statuses.get(date) !== 'BOOKED') {
          statuses.set(date, nextStatus)
        }
        date = addDaysToInputValue(date, 1)
      }
    }
    return statuses
  }, [propertyBookings])

  const summary = useMemo(() => {
    const counts = { available: 0, pending: 0, booked: 0 }
    for (const cell of monthOptions) {
      if (!cell) continue
      const status = dayStatuses.get(cell.value) || 'AVAILABLE'
      counts[status.toLowerCase()] += 1
    }
    return counts
  }, [monthOptions, dayStatuses])

  function shiftMonth(delta) {
    setViewMonth(({ year, month }) => {
      const next = new Date(year, month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  function goToCurrentMonth() {
    setViewMonth(getCurrentMonth())
  }

  const isCurrentMonth =
    viewMonth.year === new Date().getFullYear() &&
    viewMonth.month === new Date().getMonth()

  return (
    <section className="host-cal-card" aria-label="Month-wise booking calendar">
      <div className="host-cal-head">
        <div>
          <h2 className="host-cal-title">Availability calendar</h2>
          <p className="host-cal-subtitle mb-0">
            Month-wise view of available, pending and booked dates.
          </p>
        </div>
        <div className="host-cal-controls">
          <label htmlFor="host-cal-property" className="host-cal-control-label">
            Property
          </label>
          <select
            id="host-cal-property"
            className="form-select host-cal-select"
            value={activePropertyId}
            onChange={(event) => setSelectedPropertyId(event.target.value)}
          >
            <option value="ALL">All properties</option>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="host-cal-body">
        <div className="host-cal-main">
          <div className="host-cal-toolbar">
            <div className="host-cal-month-nav">
              <button
                type="button"
                className="host-cal-nav-btn"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                ‹
              </button>
              <span className="host-cal-month-label" aria-live="polite">
                {monthLabel}
              </span>
              <button
                type="button"
                className="host-cal-nav-btn"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                ›
              </button>
            </div>
            <button
              type="button"
              className="host-cal-reset-btn"
              onClick={goToCurrentMonth}
              disabled={isCurrentMonth}
              title={
                isCurrentMonth
                  ? 'Already viewing the current month'
                  : 'Back to current month'
              }
            >
              <span aria-hidden="true">↺</span> Back to current month
            </button>
          </div>

          <div className="host-cal-weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label} className="host-cal-weekday">
                {label}
              </span>
            ))}
          </div>

          <div className="host-cal-grid">
            {monthOptions.map((cell, index) => {
              if (!cell) {
                return (
                  <span
                    key={`empty-${index}`}
                    className="host-cal-empty"
                    aria-hidden="true"
                  />
                )
              }
              const status = dayStatuses.get(cell.value) || 'AVAILABLE'
              const statusLabel =
                status === 'PENDING'
                  ? 'Pending'
                  : status === 'BOOKED'
                    ? 'Booked'
                    : 'Available'
              const dateLabel = formatLocalDate(cell.value)
              const isToday = cell.value === todayValue

              return (
                <span
                  key={cell.value}
                  className={`host-cal-day is-${status.toLowerCase()}${
                    isToday ? ' is-today' : ''
                  }`}
                  title={`${dateLabel} — ${statusLabel}`}
                  aria-label={`${dateLabel} — ${statusLabel}`}
                >
                  {cell.day}
                </span>
              )
            })}
          </div>
        </div>

        <aside className="host-cal-side">
          <div className="host-cal-legend" aria-label="Calendar legend">
            <span className="host-cal-legend-item">
              <span className="host-cal-dot is-available" aria-hidden="true" />
              Available
            </span>
            <span className="host-cal-legend-item">
              <span className="host-cal-dot is-pending" aria-hidden="true" />
              Pending
            </span>
            <span className="host-cal-legend-item">
              <span className="host-cal-dot is-booked" aria-hidden="true" />
              Booked / Confirmed
            </span>
            <span className="host-cal-legend-item">
              <span className="host-cal-dot is-today" aria-hidden="true" />
              Today
            </span>
          </div>

          <div className="host-cal-summary">
            <div className="host-cal-summary-item is-available">
              <span>Available</span>
              <strong>{summary.available}</strong>
            </div>
            <div className="host-cal-summary-item is-pending">
              <span>Pending</span>
              <strong>{summary.pending}</strong>
            </div>
            <div className="host-cal-summary-item is-booked">
              <span>Booked</span>
              <strong>{summary.booked}</strong>
            </div>
          </div>

          <p className="host-cal-note mb-0">
            {activePropertyId === 'ALL'
              ? 'Showing all properties. Select a property to see its dates only.'
              : 'Showing dates for the selected property.'}{' '}
            Check-out day stays available; cancelled requests do not block dates.
          </p>
        </aside>
      </div>
    </section>
  )
}
