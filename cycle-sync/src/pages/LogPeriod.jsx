/**
 * PAGE COMPONENT: LogPeriod
 *
 * This page demonstrates:
 *
 * 1. USING useEffect FOR CLEANUP
 *    useEffect is for "side effects" - things outside React's render cycle.
 *    Common uses: API calls, timers, subscriptions, DOM manipulation.
 *
 *    useEffect(() => {
 *      // This runs AFTER render (like componentDidMount)
 *
 *      return () => {
 *        // This cleanup function runs when component UNMOUNTS
 *        // (like componentWillUnmount)
 *      }
 *    }, []) // Empty array = only run once on mount/unmount
 *
 * 2. USING useRef FOR MUTABLE VALUES
 *    useRef creates a "box" that persists across renders.
 *    Unlike state, changing ref.current doesn't trigger a re-render.
 *    Common uses: storing timer IDs, DOM references, previous values.
 *
 *    const timerRef = useRef(null)
 *    timerRef.current = setTimeout(...)  // Store timer ID
 *    clearTimeout(timerRef.current)      // Clear it later
 *
 * 3. COMPOSING PAGES WITH CHILD COMPONENTS
 *    This page renders PeriodForm and passes a callback:
 *    <PeriodForm onSubmit={handleSubmit} />
 *    When the form submits, it calls handleSubmit with the data.
 */

import { useState, useEffect, useRef } from 'react'
import { useCycleData } from '../hooks/useCycleData.js'
import { PeriodForm } from '../components/PeriodForm.jsx'
import './LogPeriod.css'

/**
 * Page for logging new period entries.
 */
export function LogPeriod() {
  // Get the addPeriod function from our data hook
  const { addPeriod } = useCycleData()

  // Local state for showing/hiding the success message
  const [showSuccess, setShowSuccess] = useState(false)

  // useRef to store the timeout ID
  // We need this so we can cancel the timeout if the component unmounts
  const timeoutRef = useRef(null)

  // ═══════════════════════════════════════════════════════════════════
  // useEffect FOR CLEANUP
  // This effect has an empty dependency array [], so it only runs once.
  // The returned function runs when the component unmounts.
  // ═══════════════════════════════════════════════════════════════════

  useEffect(() => {
    // This function runs when the component UNMOUNTS
    // (when user navigates away from this page)
    return () => {
      // If there's a pending timeout, cancel it
      // This prevents trying to update state on an unmounted component
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, []) // Empty array = only run once (on mount/unmount)

  /**
   * Handles form submission from PeriodForm component.
   * This function is passed as a prop to the child component.
   */
  const handleSubmit = (data) => {
    // Call the hook's addPeriod function to save the data
    addPeriod(data.startDate, data.endDate)

    // Show success message
    setShowSuccess(true)

    // Clear any existing timeout (prevents multiple timeouts stacking up)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set a new timeout to hide the message after 3 seconds
    // We store the timeout ID in the ref so we can cancel it later
    timeoutRef.current = setTimeout(() => {
      setShowSuccess(false)
    }, 3000)
  }

  return (
    <div className="log-period-page">
      <h1>Log Period</h1>

      {/* Utility classes from index.css */}
      <p className="text-muted mb-2">
        Record when your period starts and ends.
      </p>

      {/* CONDITIONAL RENDERING: Only show if showSuccess is true */}
      {showSuccess && (
        <div className="success-message">
          Period logged successfully!
        </div>
      )}

      {/* CHILD COMPONENT:
          - We pass handleSubmit as the onSubmit prop
          - When PeriodForm's form is submitted, it calls this function
          - This is how child communicates UP to parent */}
      <PeriodForm onSubmit={handleSubmit} />
    </div>
  )
}
