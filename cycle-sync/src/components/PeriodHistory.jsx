/**
 * REACT COMPONENT: PeriodHistory
 *
 * This component demonstrates:
 *
 * 1. RECEIVING DATA AND CALLBACKS AS PROPS
 *    Props can be data (periods array) or functions (onDelete callback).
 *    - Data flows DOWN: parent → child via props
 *    - Events flow UP: child → parent via callback functions
 *
 * 2. RENDERING LISTS WITH UNIQUE KEYS
 *    When rendering a list, each item needs a unique "key" prop.
 *    Here we use period.id which is guaranteed unique.
 *    key={period.id} helps React track which items changed.
 *
 * 3. INLINE EVENT HANDLERS
 *    onClick={() => { ... }}
 *    The arrow function runs when clicked. We need the arrow function
 *    to pass the period.id to onDelete - otherwise it would run immediately!
 *
 *    WRONG: onClick={onDelete(period.id)} ← Runs immediately on render!
 *    RIGHT: onClick={() => onDelete(period.id)} ← Runs only on click
 *
 * 4. CONFIRMATION DIALOGS
 *    window.confirm() shows a browser dialog with OK/Cancel buttons.
 *    It returns true if user clicks OK, false if Cancel.
 */

import { parseDate } from '../utils/dateHelpers.js'
import './PeriodHistory.css'

/**
 * Formats a date string for user-friendly display.
 * Defined OUTSIDE the component so it's not recreated on each render.
 *
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {string} Formatted like "Jan 15, 2024"
 */
const formatDisplayDate = (dateString) => {
  const date = parseDate(dateString)
  // toLocaleDateString formats dates according to user's locale
  // undefined = use browser's locale setting
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Displays a list of logged periods with delete buttons.
 *
 * Props flow: History page → PeriodHistory
 *   <PeriodHistory periods={periods} onDelete={deletePeriod} />
 *
 * @param {Object} props
 * @param {Array} props.periods - Array of period objects to display
 * @param {Function} props.onDelete - Callback when user deletes a period
 */
export function PeriodHistory({ periods, onDelete }) {
  // EARLY RETURN: Show empty state if no data
  if (!periods || periods.length === 0) {
    return (
      <div className="period-history-empty">
        <p>No periods logged yet.</p>
      </div>
    )
  }

  // Sort periods by start date, newest first
  // [...periods] creates a copy - never mutate props directly!
  // sort() would mutate the original array, so we copy first
  const sortedPeriods = [...periods].sort(
    (a, b) => parseDate(b.startDate).getTime() - parseDate(a.startDate).getTime()
  )

  return (
    // <ul> is the semantic HTML element for unordered lists
    <ul className="period-history">
      {/* .map() transforms each period object into a <li> element */}
      {sortedPeriods.map((period) => (
        // KEY PROP: React uses this to efficiently update the list
        // period.id is unique, so it's a good key
        // Never use array index as key if list items can be reordered/deleted
        <li key={period.id} className="period-history-item">
          <div className="period-history-dates">
            <span className="period-history-start">
              {formatDisplayDate(period.startDate)}
            </span>
            <span className="period-history-separator">→</span>
            <span className="period-history-end">
              {/* TERNARY for conditional text */}
              {period.endDate ? formatDisplayDate(period.endDate) : 'Ongoing'}
            </span>
          </div>

          {/* INLINE EVENT HANDLER with confirmation dialog */}
          <button
            className="period-history-delete"
            onClick={() => {
              // window.confirm returns true if user clicks OK
              if (window.confirm('Are you sure you want to delete this period?')) {
                // Call the onDelete prop function passed from parent
                // This is how the child tells the parent to delete something
                onDelete(period.id)
              }
            }}
            aria-label="Delete period"  // Accessibility: describes button for screen readers
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  )
}
