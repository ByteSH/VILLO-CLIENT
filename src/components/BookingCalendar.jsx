/*
 * Month calendar for bookings: month dropdown + arrows, available/booked/selected/in-range states, booked-range validation, clear-dates button, same-day deselect and out-of-window notice.
 */

import { useMemo, useState } from 'react'
import { WEEKDAY_LABELS } from '../utils/calendar'
import {
  addDaysToInputValue,
  formatLocalDate,
  toDateInputValue,
} from '../utils/format'

const MONTHS_AHEAD = 3
const BOOKING_WINDOW_DAYS = 90

function getMonthOptions(now = new Date()) {
  return Array.from({ length: MONTHS_AHEAD + 1 }, (_, offset) => {
    const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    return {
      offset,
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      }),
    }
  })
}

function getMonthCells(year, month) {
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

export default function BookingCalendar({
  bookedDates = [],
  checkIn = '',
  checkOut = '',
  onChange,
  onClear,
}) {
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectionError, setSelectionError] = useState(null)

  const todayValue = toDateInputValue(new Date())
  const maxSelectableValue = addDaysToInputValue(
    todayValue,
    BOOKING_WINDOW_DAYS - 1,
  )

  const monthOptions = useMemo(() => getMonthOptions(), [])
  const activeMonth = monthOptions[monthOffset] || monthOptions[0]
  const cells = useMemo(
    () => getMonthCells(activeMonth.year, activeMonth.month),
    [activeMonth.year, activeMonth.month],
  )
  const bookedSet = useMemo(
    () => new Set(Array.isArray(bookedDates) ? bookedDates : []),
    [bookedDates],
  )

  function handleDayClick(dayValue) {
    if (dayValue > maxSelectableValue) {
      setSelectionError(
        'You can only select dates within the next 3 months online. Use the Queries button on the home page for other dates.',
      )
      return
    }
    if (dayValue < todayValue || bookedSet.has(dayValue)) return

    setSelectionError(null)

    if (checkIn && !checkOut && dayValue === checkIn) {
      onChange?.({ checkIn: '', checkOut: '' })
      return
    }

    if (!checkIn || (checkIn && checkOut)) {
      onChange?.({ checkIn: dayValue, checkOut: '' })
      return
    }
    if (dayValue <= checkIn) {
      onChange?.({ checkIn: dayValue, checkOut: '' })
      return
    }

    const bookedList = Array.isArray(bookedDates) ? bookedDates : []
    const includesBookedNight = bookedList.some(
      (date) => date >= checkIn && date < dayValue,
    )
    if (includesBookedNight) {
      setSelectionError(
        'Your selected range includes booked dates. Please choose different dates.',
      )
      return
    }

    onChange?.({ checkIn, checkOut: dayValue })
  }

  return (
    <div className="booking-calendar">
      <div className="cal-header">
        <button
          type="button"
          className="cal-nav-btn"
          onClick={() => setMonthOffset((offset) => Math.max(0, offset - 1))}
          disabled={monthOffset <= 0}
          aria-label="Previous month"
        >
          â€¹
        </button>

        <select
          className="cal-month-select"
          aria-label="Select month"
          value={monthOffset}
          onChange={(event) => setMonthOffset(Number(event.target.value))}
        >
          {monthOptions.map((month) => (
            <option key={month.offset} value={month.offset}>
              {month.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="cal-nav-btn"
          onClick={() =>
            setMonthOffset((offset) =>
              Math.min(monthOptions.length - 1, offset + 1),
            )
          }
          disabled={monthOffset >= monthOptions.length - 1}
          aria-label="Next month"
        >
          â€º
        </button>
      </div>

      <div className="cal-legend">
        <span className="legend-item">
          <span className="legend-dot is-available" />
          Available
        </span>
        <span className="legend-item">
          <span className="legend-dot is-booked" />
          Booked
        </span>
        <span className="legend-item">
          <span className="legend-dot is-selected" />
          Selected
        </span>
        {(checkIn || checkOut) && onClear && (
          <button
            type="button"
            className="cal-clear-btn"
            onClick={onClear}
            aria-label="Clear selected dates"
            title="Clear selected dates"
          >
            âœ•
          </button>
        )}
      </div>

      <div className="cal-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="cal-weekday">
            {label}
          </span>
        ))}
      </div>

      <div className="cal-grid">
        {cells.map((cell, index) => {
          if (!cell) {
            return (
              <span
                key={`empty-${index}`}
                className="cal-empty"
                aria-hidden="true"
              />
            )
          }

          const isPast = cell.value < todayValue
          const isOutOfRange = cell.value > maxSelectableValue
          const isBooked = bookedSet.has(cell.value)
          const isSelected = cell.value === checkIn || cell.value === checkOut
          const isInRange = Boolean(
            checkIn && checkOut && cell.value > checkIn && cell.value < checkOut,
          )
          const isToday = cell.value === todayValue

          const state = isPast
            ? 'past'
            : isBooked
              ? 'booked'
              : isOutOfRange
                ? 'out-of-range'
                : 'available'

          const stateLabel =
            state === 'past'
              ? 'Past date'
              : state === 'booked'
                ? 'Booked'
                : state === 'out-of-range'
                  ? 'Out of range'
                  : 'Available'

          const classes = [
            'cal-day',
            `is-${state}`,
            isSelected ? 'is-selected' : '',
            isInRange ? 'is-in-range' : '',
            isToday ? 'is-today' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const dateText = formatLocalDate(cell.value)

          return (
            <button
              key={cell.value}
              type="button"
              className={classes}
              disabled={isPast || isBooked}
              aria-label={`${dateText} â€” ${stateLabel}`}
              aria-pressed={isSelected}
              title={`${dateText} â€” ${stateLabel}`}
              onClick={() => handleDayClick(cell.value)}
            >
              {cell.day}
            </button>
          )
        })}
      </div>

      {selectionError && (
        <p className="calendar-error" role="alert">
          {selectionError}
        </p>
      )}
    </div>
  )
}
