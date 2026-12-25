/*
 * Status tabs shared by host booking requests and guest "My bookings".
 * Keeps each status (Pending, Confirmed, Completed, Cancelled) separate with counts.
 * Hosts can optionally add a Calendar view tab.
 */

import { useRef } from 'react'

const BOOKING_STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
]

const CALENDAR_TAB = { key: 'CALENDAR', label: 'Calendar' }

export default function BookingStatusTabs({
  activeTab,
  counts,
  totalCount,
  onChange,
  showCalendar = false,
}) {
  const tabRefs = useRef({})
  const tabs = showCalendar
    ? [...BOOKING_STATUS_TABS, CALENDAR_TAB]
    : BOOKING_STATUS_TABS

  function handleKeyDown(event, index) {
    let nextIndex = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }
    if (nextIndex == null) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    onChange(nextTab.key)
    tabRefs.current[nextTab.key]?.focus()
  }

  return (
    <div
      className="booking-tabs"
      role="tablist"
      aria-label={showCalendar ? 'Booking views' : 'Filter bookings by status'}
    >
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.key
        const isCalendar = tab.key === 'CALENDAR'
        const count = tab.key === 'ALL' ? totalCount : counts[tab.key] || 0
        const tabId = `booking-tab-${tab.key.toLowerCase()}`

        return (
          <button
            key={tab.key}
            ref={(node) => {
              tabRefs.current[tab.key] = node
            }}
            id={tabId}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls="booking-tabpanel"
            tabIndex={isActive ? 0 : -1}
            className={`booking-tab booking-tab--${tab.key.toLowerCase()}${
              isActive ? ' is-active' : ''
            }`}
            onClick={() => onChange(tab.key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span className="booking-tab-dot" aria-hidden="true" />
            <span className="booking-tab-label">{tab.label}</span>
            {!isCalendar && (
              <span className="booking-tab-count">{count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
