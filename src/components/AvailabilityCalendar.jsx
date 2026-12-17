import { useMemo } from 'react'
import { getTwoWeekDays } from '../utils/calendar'
import { formatLocalDate } from '../utils/format'

export default function AvailabilityCalendar({ bookedDates }) {
  const weeks = useMemo(() => {
    const days = getTwoWeekDays(bookedDates)
    return [days.slice(0, 7), days.slice(7, 14)]
  }, [bookedDates])

  return (
    <div className="card-calendar">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <span className="calendar-title">Next 2 weeks</span>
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
                title={`${day.weekday}, ${dateText} — ${statusLabel}`}
              >
                <span className="calendar-weekday">{day.weekday}</span>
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
