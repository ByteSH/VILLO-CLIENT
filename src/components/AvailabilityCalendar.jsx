/*
 * Two-week availability grid for property cards (Mon-Sun x 14 days). Green = available, red = booked, muted = past, sky ring = today.
 */

import { useMemo } from 'react'
import { getTwoWeekDays, WEEKDAY_LABELS } from '../utils/calendar'
import { formatLocalDate } from '../utils/format'

export default function AvailabilityCalendar({
  bookedDates,
  weekOffset = 0,
}) {
  const weeks = useMemo(() => {
    const days = getTwoWeekDays(bookedDates, weekOffset)
    return [days.slice(0, 7), days.slice(7, 14)]
  }, [bookedDates, weekOffset])

  const todayWeekday =
    weekOffset === 0
      ? weeks[0].find((day) => day.isToday)?.weekday || null
      : null

  return (
    <div className="card-calendar">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <span className="calendar-title">
          {weekOffset === 0 ? 'Next 2 weeks' : 'Upcoming weeks'}
        </span>
        <span className="calendar-legend">
          <span className="legend-item">
            <span className="legend-dot is-available" aria-hidden="true" />
            Available
          </span>
          <span className="legend-item">
            <span className="legend-dot is-booked" aria-hidden="true" />
            Booked
          </span>
        </span>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span
            key={label}
            className={`calendar-weekday ${
              label === todayWeekday ? 'is-today' : ''
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      {weeks.map((week, weekIndex) => (
        <div className="calendar-week" key={weekIndex}>
          {week.map((day) => {
            const status = day.isPast
              ? 'past'
              : day.isBooked
                ? 'booked'
                : 'available'
            const statusLabel =
              status === 'past'
                ? 'Past date'
                : status === 'booked'
                  ? 'Booked'
                  : 'Available'
            const dateText = formatLocalDate(day.value)

            return (
              <div
                key={day.value}
                className={`calendar-day is-${status}${
                  day.isToday ? ' is-today' : ''
                }`}
                title={`${day.weekday}, ${dateText} â€” ${statusLabel}`}
              >
                <span
                  className="calendar-dot"
                  aria-label={`${day.weekday}, ${dateText}: ${statusLabel}`}
                >
                  {day.dayOfMonth}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
