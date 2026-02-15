/**
 * PAGE COMPONENT: History
 *
 * This is the simplest page - it just:
 * 1. Gets data from the hook
 * 2. Passes it to a child component
 *
 * PASSING CALLBACKS:
 * We pass deletePeriod function as a prop. When the user clicks delete
 * in PeriodHistory, it calls this function with the period ID.
 *
 * Data flow:
 *   useCycleData hook
 *         ↓
 *      History page (gets periods, deletePeriod)
 *         ↓
 *      PeriodHistory component (receives as props)
 *         ↓
 *      User clicks delete → calls onDelete(id) → calls deletePeriod(id)
 *         ↓
 *      Data is deleted from localStorage → React re-renders
 */

import { useCycleData } from '../hooks/useCycleData.js'
import { PeriodHistory } from '../components/PeriodHistory.jsx'
import './History.css'

/**
 * Page for viewing and managing period history.
 */
export function History() {
  // Get the data we need from the hook
  // - periods: array of logged period entries
  // - cycleLength: calculated average (shown as a stat)
  // - deletePeriod: function to delete a period by ID
  const { periods, cycleLength, deletePeriod } = useCycleData()

  return (
    <div className="history-page">
      <h1>Period History</h1>

      {/* CONDITIONAL RENDERING:
          Only show cycle stats if we have enough data to calculate.
          Need at least 2 periods to measure a gap between them. */}
      {periods.length >= 2 && (
        <div className="history-stats">
          <p>
            Average cycle length: <strong>{cycleLength} days</strong>
          </p>
        </div>
      )}

      {/* CHILD COMPONENT:
          - periods: the data to display
          - onDelete: callback function when user deletes a period

          PeriodHistory handles:
          - Rendering the list of periods
          - Showing empty state if no periods
          - Calling onDelete when user confirms deletion */}
      <PeriodHistory periods={periods} onDelete={deletePeriod} />
    </div>
  )
}
