/**
 * CUSTOM HOOK: useCycleData
 *
 * This is the "brain" of the app - it manages all cycle data and calculations.
 * Every page that needs cycle info calls this hook.
 *
 * DATA FLOW IN THIS APP:
 * ┌─────────────────────────────────────────────────────────┐
 * │                     useCycleData                        │
 * │  ┌─────────────┐    ┌──────────────────────────────┐   │
 * │  │ localStorage │───▶│ periods[] & settings{}       │   │
 * │  └─────────────┘    └──────────────────────────────┘   │
 * │                              │                          │
 * │                              ▼                          │
 * │                     ┌────────────────┐                  │
 * │                     │ Calculations   │                  │
 * │                     │ (useMemo)      │                  │
 * │                     └────────────────┘                  │
 * │                              │                          │
 * │                              ▼                          │
 * │  Returns: { periods, currentPhase, addPeriod, ... }    │
 * └─────────────────────────────────────────────────────────┘
 *                              │
 *         ┌────────────────────┼────────────────────┐
 *         ▼                    ▼                    ▼
 *    Dashboard            LogPeriod             History
 *    (displays)           (adds data)          (deletes)
 *
 * WHY useMemo?
 * useMemo "memoizes" (caches) expensive calculations.
 * - Without useMemo: calculations run on EVERY render
 * - With useMemo: calculations only run when dependencies change
 *
 * Syntax: useMemo(() => expensiveCalculation(), [dependencies])
 * - First arg: function that returns the calculated value
 * - Second arg: array of values to watch - recalculates when these change
 *
 * Example:
 *   const doubled = useMemo(() => numbers.map(n => n * 2), [numbers])
 *   // Only recalculates when `numbers` array changes
 *
 * WHY useCallback?
 * useCallback memoizes FUNCTIONS (not values).
 * - Without useCallback: new function created on every render
 * - With useCallback: same function reference unless dependencies change
 *
 * Why does this matter? If you pass a function as a prop to a child component,
 * React thinks props changed (new function = different reference) and re-renders.
 * useCallback prevents unnecessary re-renders.
 *
 * Syntax: useCallback((args) => doSomething(args), [dependencies])
 */

import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage.js'
import {
  calculateCycleDay,
  calculateAverageCycleLength,
  predictNextPeriod,
  determinePhase,
  identifyPmsWindow,
  identifyFertileWindow
} from '../utils/cycleCalculations.js'

/**
 * Default settings used when no settings exist in localStorage yet.
 * These are medically typical values for a menstrual cycle.
 */
const DEFAULT_SETTINGS = {
  averageCycleLength: 28,   // Most common cycle length
  averagePeriodLength: 5,   // Typical period duration
  pmsWindowDays: 7,         // Days before period to show PMS alert
  partnerName: ''           // Optional - shown on dashboard
}

/**
 * Main hook for managing cycle data throughout the app.
 *
 * This hook does three things:
 * 1. Manages persistent state (periods and settings in localStorage)
 * 2. Calculates derived values (current phase, days until period, etc.)
 * 3. Provides CRUD functions (add, update, delete periods)
 *
 * @returns {Object} Everything the app needs for cycle tracking
 */
export function useCycleData() {
  // ═══════════════════════════════════════════════════════════════════
  // PERSISTENT STATE
  // These values are stored in localStorage and survive page refreshes
  // ═══════════════════════════════════════════════════════════════════

  // Array of period entries: [{ id, startDate, endDate, notes }, ...]
  const [periods, setPeriods] = useLocalStorage('cycleSync_periods', [])

  // User preferences object
  const [settings, setSettings] = useLocalStorage('cycleSync_settings', DEFAULT_SETTINGS)

  // ═══════════════════════════════════════════════════════════════════
  // DERIVED CALCULATIONS (useMemo)
  // These are computed from the raw data. We use useMemo so they only
  // recalculate when the underlying data changes, not on every render.
  // ═══════════════════════════════════════════════════════════════════

  // Calculate cycle length from history, or use default from settings
  const cycleLength = useMemo(() => {
    // Need at least 2 periods to calculate an average
    const calculatedCycleLength = calculateAverageCycleLength(periods)
    return periods.length >= 2 ? calculatedCycleLength : settings.averageCycleLength
  }, [periods, settings.averageCycleLength])
  // ↑ Only recalculates when periods array or settings.averageCycleLength changes

  // What day of the cycle is it today? (1-28, etc.)
  const currentCycleDay = useMemo(
    () => calculateCycleDay(periods, new Date(), cycleLength),
    [periods, cycleLength]
  )

  // Which phase are we in? (menstrual, follicular, ovulation, luteal)
  // We destructure the returned object to get individual values
  const { currentPhase, daysIntoPhase } = useMemo(() => {
    const phaseData = determinePhase(currentCycleDay, cycleLength, settings.averagePeriodLength)
    return {
      // The ?. is "optional chaining" - returns undefined instead of error if phaseData is null
      // The ?? is "nullish coalescing" - returns right side if left is null/undefined
      currentPhase: phaseData?.phase ?? null,
      daysIntoPhase: phaseData?.daysIntoPhase ?? null
    }
  }, [currentCycleDay, cycleLength, settings.averagePeriodLength])

  // When is the next period expected?
  const nextPeriodDate = useMemo(
    () => predictNextPeriod(periods, cycleLength),
    [periods, cycleLength]
  )

  // Are we in the PMS window? How many days until period?
  const { isInPmsWindow, daysUntilPeriod } = useMemo(
    () => identifyPmsWindow(currentCycleDay, cycleLength, settings.pmsWindowDays),
    [currentCycleDay, cycleLength, settings.pmsWindowDays]
  )

  // Are we in the fertile window? What's the fertility level?
  const { isInFertileWindow, fertilityLevel, ovulationDay } = useMemo(
    () => identifyFertileWindow(currentCycleDay, cycleLength),
    [currentCycleDay, cycleLength]
  )

  // ═══════════════════════════════════════════════════════════════════
  // CRUD OPERATIONS (useCallback)
  // These functions modify the data. We use useCallback so the function
  // reference stays stable - this prevents unnecessary re-renders in
  // child components that receive these functions as props.
  // ═══════════════════════════════════════════════════════════════════

  /**
   * Adds a new period entry to the list.
   */
  const addPeriod = useCallback((startDate, endDate = null) => {
    const newPeriod = {
      // Date.now() gives milliseconds since 1970 - unique enough for our ID
      id: Date.now().toString(),
      startDate,
      endDate,
      notes: ''
    }
    // prev => [...prev, newPeriod] adds new item to end of array
    // We use a function to get the previous value, ensuring we have the latest
    setPeriods(prev => [...prev, newPeriod])
  }, [setPeriods])
  // ↑ Dependency: setPeriods. The function only changes if setPeriods changes.

  /**
   * Updates an existing period (e.g., adding an end date).
   */
  const updatePeriod = useCallback((id, updates) => {
    setPeriods(prev =>
      // .map() transforms each item in the array
      prev.map(period =>
        // If this is the period we want to update, merge in the updates
        // Otherwise, keep it unchanged
        period.id === id ? { ...period, ...updates } : period
      )
    )
  }, [setPeriods])

  /**
   * Deletes a period by ID.
   */
  const deletePeriod = useCallback((id) => {
    // .filter() keeps only items where the condition is true
    // So we keep all periods EXCEPT the one with matching ID
    setPeriods(prev => prev.filter(period => period.id !== id))
  }, [setPeriods])

  /**
   * Updates user settings (merges with existing settings).
   */
  const updateSettings = useCallback((newSettings) => {
    // { ...prev, ...newSettings } merges objects
    // Existing settings are kept, new ones override or add
    setSettings(prev => ({ ...prev, ...newSettings }))
  }, [setSettings])

  // ═══════════════════════════════════════════════════════════════════
  // RETURN VALUE
  // Everything the app needs, organized into categories
  // ═══════════════════════════════════════════════════════════════════

  return {
    // Raw data (from localStorage)
    periods,
    settings,

    // Calculated values (derived from raw data)
    cycleLength,
    currentCycleDay,
    currentPhase,
    daysIntoPhase,
    nextPeriodDate,
    isInPmsWindow,
    daysUntilPeriod,
    isInFertileWindow,
    fertilityLevel,
    ovulationDay,

    // Functions to modify data
    addPeriod,
    updatePeriod,
    deletePeriod,
    updateSettings
  }
}
