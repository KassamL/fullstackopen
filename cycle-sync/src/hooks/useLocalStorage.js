/**
 * CUSTOM HOOK: useLocalStorage
 *
 * WHAT IS A CUSTOM HOOK?
 * A custom hook is a JavaScript function that:
 * 1. Starts with "use" (naming convention React requires)
 * 2. Can call other hooks (like useState, useEffect)
 * 3. Lets you reuse stateful logic across components
 *
 * Think of it as extracting repeated patterns into a reusable function.
 * This hook combines useState with localStorage persistence.
 *
 * WHAT IS useState?
 * useState is React's way of adding "memory" to a component.
 * - Components re-render when state changes
 * - useState returns [currentValue, setterFunction]
 * - When you call the setter, React re-renders the component with new value
 *
 * Example:
 *   const [count, setCount] = useState(0)
 *   // count starts at 0
 *   // calling setCount(5) updates count to 5 and re-renders
 *
 * WHAT IS localStorage?
 * localStorage is browser storage that persists even after closing the tab.
 * - Data stays until explicitly cleared
 * - Only stores strings (hence JSON.stringify/parse)
 * - Shared across all tabs of the same website
 *
 * WHY JSON.stringify AND JSON.parse?
 * localStorage can only store strings, but we want to store objects/arrays.
 * - JSON.stringify({a: 1}) → '{"a":1}' (object to string)
 * - JSON.parse('{"a":1}') → {a: 1} (string back to object)
 */

import { useState } from 'react'

/**
 * Custom hook that syncs React state with localStorage.
 * Works exactly like useState, but the value persists across page refreshes.
 *
 * @param {string} key - The localStorage key to store the value under
 * @param {*} initialValue - Default value if nothing in localStorage
 * @returns {[*, Function]} Tuple of [storedValue, setValue] like useState
 *
 * @example
 * // In a component:
 * const [periods, setPeriods] = useLocalStorage('cycleSync_periods', [])
 *
 * // periods will be loaded from localStorage if it exists,
 * // otherwise it starts as an empty array []
 *
 * // When you call setPeriods([...]), it updates both:
 * // 1. React state (triggers re-render)
 * // 2. localStorage (persists for next visit)
 */
export function useLocalStorage(key, initialValue) {
  // Initialize state with a "lazy initializer" function
  // The () => {...} function only runs ONCE when the component first mounts
  // This is more efficient than reading localStorage on every render
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Try to get existing value from localStorage
      const item = localStorage.getItem(key)

      // If item exists, parse it from JSON string back to JavaScript object
      // If not, use the provided initialValue
      return item !== null ? JSON.parse(item) : initialValue
    } catch (error) {
      // localStorage.getItem or JSON.parse might fail if:
      // - localStorage is disabled (privacy mode)
      // - Data is corrupted or invalid JSON
      // In these cases, fall back to initialValue
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  /**
   * Custom setter that updates both React state AND localStorage.
   * Mirrors the useState API - can accept a value or an updater function.
   *
   * @param {*|Function} value - New value OR function that receives old value
   *
   * @example
   * // Direct value:
   * setValue([newPeriod])
   *
   * // Updater function (receives previous value):
   * setValue(prev => [...prev, newPeriod])
   */
  const setValue = (value) => {
    try {
      // Support functional updates like useState does
      // If value is a function, call it with current state to get new value
      // Otherwise, use the value directly
      const valueToStore = value instanceof Function ? value(storedValue) : value

      // Update React state (this triggers a re-render)
      setStoredValue(valueToStore)

      // Also save to localStorage (converts to JSON string)
      localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      // localStorage.setItem might fail if:
      // - Storage quota exceeded (usually 5-10MB)
      // - localStorage is disabled
      console.warn(`Error writing localStorage key "${key}":`, error)
    }
  }

  // Return the same [value, setter] tuple pattern as useState
  // This makes the hook feel familiar to React developers
  return [storedValue, setValue]
}
