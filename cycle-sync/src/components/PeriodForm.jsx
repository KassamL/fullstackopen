/**
 * REACT COMPONENT: PeriodForm
 *
 * This component demonstrates FORM HANDLING in React:
 *
 * 1. CONTROLLED INPUTS
 *    In React, form inputs are "controlled" - their value comes from state:
 *    - value={startDate} ← Input displays what's in state
 *    - onChange={(e) => setStartDate(e.target.value)} ← Typing updates state
 *
 *    This creates a loop: state → input → user types → onChange → setState → re-render
 *
 * 2. EVENT HANDLERS
 *    Events in React use camelCase: onClick, onChange, onSubmit
 *    The handler receives an event object (usually named 'e'):
 *    - e.preventDefault() stops the browser's default behavior
 *    - e.target is the element that triggered the event
 *    - e.target.value is the current value of an input
 *
 * 3. FORM SUBMISSION
 *    <form onSubmit={handleSubmit}>
 *    - Triggered when user clicks submit button or presses Enter
 *    - e.preventDefault() stops the page from refreshing
 *    - Validate data, then call the parent's onSubmit prop
 *
 * 4. PASSING FUNCTIONS AS PROPS
 *    The parent (LogPeriod) passes onSubmit as a prop:
 *    <PeriodForm onSubmit={handleFormSubmit} />
 *    The child calls this function when the form is submitted.
 *    This is how children communicate UP to parents.
 */

import { useState } from 'react'
import { formatDate, parseDate, isValidDateRange, isFutureDate } from '../utils/dateHelpers.js'
import './PeriodForm.css'

/**
 * Form component for logging period start and end dates.
 *
 * @param {Object} props
 * @param {Function} props.onSubmit - Function called with form data when valid
 * @param {Object} [props.initialData] - Optional initial values (for editing)
 */
export function PeriodForm({ onSubmit, initialData = null }) {
  // Get today's date as max value for date inputs (can't log future periods)
  const today = formatDate(new Date())

  // ═══════════════════════════════════════════════════════════════════
  // FORM STATE
  // Each input has its own state variable. This is the "controlled" pattern.
  // ═══════════════════════════════════════════════════════════════════

  // The ?. is optional chaining - if initialData is null, returns undefined
  // The || '' provides a fallback empty string
  const [startDate, setStartDate] = useState(initialData?.startDate || '')
  const [endDate, setEndDate] = useState(initialData?.endDate || '')

  // Error messages for validation - keyed by field name
  const [errors, setErrors] = useState({})

  /**
   * Validates all form inputs.
   * Sets error messages in state and returns whether form is valid.
   */
  const validate = () => {
    const newErrors = {}

    // Check start date (required)
    if (!startDate) {
      newErrors.startDate = 'Start date is required'
    } else if (isFutureDate(parseDate(startDate))) {
      newErrors.startDate = 'Start date cannot be in the future'
    }

    // Check end date (optional, but must be valid if provided)
    if (endDate) {
      if (isFutureDate(parseDate(endDate))) {
        newErrors.endDate = 'End date cannot be in the future'
      } else if (startDate && !isValidDateRange(parseDate(startDate), parseDate(endDate))) {
        newErrors.endDate = 'End date must be after start date'
      }
    }

    // Update errors state (triggers re-render to show error messages)
    setErrors(newErrors)

    // Form is valid if there are no errors
    // Object.keys() returns array of keys, so length 0 = no errors
    return Object.keys(newErrors).length === 0
  }

  /**
   * Handles form submission.
   * This is an EVENT HANDLER - it receives the form submit event.
   */
  const handleSubmit = (e) => {
    // CRITICAL: Prevent the browser's default form behavior
    // Without this, the browser would refresh the page!
    e.preventDefault()

    // Validate and stop if invalid
    if (!validate()) {
      return
    }

    // Call the parent's onSubmit function with the form data
    // The parent passed this function as a prop
    onSubmit({
      startDate,
      endDate: endDate || null  // Convert empty string to null
    })

    // Clear the form after successful submission
    setStartDate('')
    setEndDate('')
    setErrors({})
  }

  return (
    // onSubmit handler is called when form is submitted
    <form className="period-form" onSubmit={handleSubmit}>
      <div className="form-group">
        {/* htmlFor connects label to input (accessibility) - same as HTML "for" */}
        <label htmlFor="startDate">Period Start Date *</label>

        {/* CONTROLLED INPUT:
            - value={startDate} makes React control what's displayed
            - onChange updates state when user types
            - e.target.value is the new value the user entered */}
        <input
          type="date"
          id="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          max={today}  // HTML5 date attribute - prevents selecting future dates
        />

        {/* CONDITIONAL RENDERING: Only show error if it exists */}
        {errors.startDate && (
          <span className="form-error">{errors.startDate}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="endDate">Period End Date (optional)</label>
        <input
          type="date"
          id="endDate"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          max={today}
          min={startDate || undefined}  // Can't end before start
        />
        {errors.endDate && (
          <span className="form-error">{errors.endDate}</span>
        )}
        <span className="form-hint">Leave blank if period is ongoing</span>
      </div>

      {/* type="submit" makes this button trigger the form's onSubmit */}
      <button type="submit">Log Period</button>
    </form>
  )
}
