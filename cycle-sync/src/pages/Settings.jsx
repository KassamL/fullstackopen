/**
 * PAGE COMPONENT: Settings
 *
 * This page demonstrates a COMPLETE FORM PATTERN:
 *
 * 1. INITIALIZING STATE FROM PROPS/HOOK
 *    We get current settings from useCycleData, then copy them to local state.
 *    This lets users edit without immediately affecting the saved data.
 *
 * 2. MULTIPLE CONTROLLED INPUTS
 *    Each input has its own state variable. On submit, we gather them all.
 *
 * 3. VALIDATION WITH CLAMPING
 *    Instead of showing errors, we "clamp" values to valid ranges.
 *    User enters 100? We silently convert to 35 (the max).
 *
 * 4. FORM SUBMISSION WITH FEEDBACK
 *    Show a success message that auto-hides after 3 seconds.
 *    Same pattern as LogPeriod: useRef + useEffect for cleanup.
 */

import { useState, useEffect, useRef } from 'react'
import { useCycleData } from '../hooks/useCycleData.js'
import './Settings.css'

/**
 * Clamps a value to stay within min/max bounds.
 * Defined outside component so it's not recreated on each render.
 *
 * @param {number} value - The value to clamp
 * @param {number} min - Minimum allowed value
 * @param {number} max - Maximum allowed value
 * @returns {number} The value, constrained to [min, max]
 */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

/**
 * Settings page for configuring app preferences.
 */
export function Settings() {
  // Get current settings and the update function from the hook
  const { settings, updateSettings } = useCycleData()

  // Success message state
  const [showSuccess, setShowSuccess] = useState(false)
  const timeoutRef = useRef(null)

  // ═══════════════════════════════════════════════════════════════════
  // FORM STATE
  // Each setting has its own state variable, initialized from saved settings.
  // This creates a "local copy" that users can edit without immediate saving.
  // ═══════════════════════════════════════════════════════════════════

  const [partnerName, setPartnerName] = useState(settings.partnerName)
  const [averageCycleLength, setAverageCycleLength] = useState(settings.averageCycleLength)
  const [averagePeriodLength, setAveragePeriodLength] = useState(settings.averagePeriodLength)
  const [pmsWindowDays, setPmsWindowDays] = useState(settings.pmsWindowDays)

  // Cleanup timeout on unmount (same pattern as LogPeriod)
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  /**
   * Handles form submission.
   */
  const handleSubmit = (e) => {
    // Prevent browser's default form submission (page reload)
    e.preventDefault()

    // VALIDATION BY CLAMPING:
    // Convert string inputs to numbers and ensure they're in valid ranges
    // If user entered 100, clamp(100, 21, 35) returns 35
    const validatedCycleLength = clamp(Number(averageCycleLength), 21, 35)
    const validatedPeriodLength = clamp(Number(averagePeriodLength), 3, 7)
    const validatedPmsWindow = clamp(Number(pmsWindowDays), 5, 14)

    // Update local state to show clamped values in the inputs
    setAverageCycleLength(validatedCycleLength)
    setAveragePeriodLength(validatedPeriodLength)
    setPmsWindowDays(validatedPmsWindow)

    // Save to localStorage via the hook's function
    updateSettings({
      partnerName,
      averageCycleLength: validatedCycleLength,
      averagePeriodLength: validatedPeriodLength,
      pmsWindowDays: validatedPmsWindow
    })

    // Show success message
    setShowSuccess(true)

    // Auto-hide after 3 seconds (with cleanup)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => setShowSuccess(false), 3000)
  }

  return (
    <div className="settings-page">
      <h1>Settings</h1>

      {/* Success message - conditionally rendered */}
      {showSuccess && (
        <div className="success-message">
          Settings saved successfully!
        </div>
      )}

      {/* Form with controlled inputs */}
      <form className="settings-form" onSubmit={handleSubmit}>
        {/* TEXT INPUT */}
        <div className="form-group">
          <label htmlFor="partnerName">Partner Name</label>
          <input
            type="text"
            id="partnerName"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            placeholder="Enter name (optional)"
          />
          <span className="form-hint">Shown on the dashboard heading</span>
        </div>

        {/* NUMBER INPUT with min/max
            HTML min/max provide basic browser validation,
            but we also clamp in JavaScript for extra safety */}
        <div className="form-group">
          <label htmlFor="averageCycleLength">Average Cycle Length (days)</label>
          <input
            type="number"
            id="averageCycleLength"
            value={averageCycleLength}
            onChange={(e) => setAverageCycleLength(e.target.value)}
            min="21"
            max="35"
          />
          <span className="form-hint">Used before enough data is logged (21-35 days)</span>
        </div>

        <div className="form-group">
          <label htmlFor="averagePeriodLength">Average Period Length (days)</label>
          <input
            type="number"
            id="averagePeriodLength"
            value={averagePeriodLength}
            onChange={(e) => setAveragePeriodLength(e.target.value)}
            min="3"
            max="7"
          />
          <span className="form-hint">Duration of menstrual phase (3-7 days)</span>
        </div>

        <div className="form-group">
          <label htmlFor="pmsWindowDays">PMS Window (days)</label>
          <input
            type="number"
            id="pmsWindowDays"
            value={pmsWindowDays}
            onChange={(e) => setPmsWindowDays(e.target.value)}
            min="5"
            max="14"
          />
          <span className="form-hint">Days before period to show PMS alert (5-14 days)</span>
        </div>

        <button type="submit">Save Settings</button>
      </form>
    </div>
  )
}
