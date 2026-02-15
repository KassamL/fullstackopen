/**
 * DATE HELPERS - Utility functions for working with JavaScript Date objects
 *
 * These are "pure functions" - they take inputs, return outputs, and don't
 * modify anything outside themselves. This makes them easy to test and reuse.
 *
 * JavaScript Date objects are tricky:
 * - Months are 0-indexed (January = 0, December = 11)
 * - getTime() returns milliseconds since Jan 1, 1970 (Unix epoch)
 * - Dates can be compared using their millisecond values
 */

/**
 * Formats a Date object as a YYYY-MM-DD string.
 * @param {Date} date - The date to format
 * @returns {string} Date in "YYYY-MM-DD" format
 */
export function formatDate(date) {
  // getFullYear() returns 4-digit year (e.g., 2024)
  const year = date.getFullYear()

  // getMonth() returns 0-11, so we add 1 to get 1-12
  // padStart(2, '0') ensures single digits get a leading zero: 9 → "09"
  const month = String(date.getMonth() + 1).padStart(2, '0')

  // getDate() returns day of month (1-31)
  const day = String(date.getDate()).padStart(2, '0')

  // Template literal builds the string: "2024-01-15"
  return `${year}-${month}-${day}`
}

/**
 * Parses a YYYY-MM-DD string into a Date object at midnight local time.
 * @param {string} dateString - Date string in "YYYY-MM-DD" format
 * @returns {Date} Date object set to midnight local time
 */
export function parseDate(dateString) {
  // split('-') turns "2024-01-15" into ["2024", "01", "15"]
  // .map(Number) converts each string to a number: [2024, 1, 15]
  const [year, month, day] = dateString.split('-').map(Number)

  // new Date(year, month, day) creates a date at midnight
  // We subtract 1 from month because Date() expects 0-11, not 1-12
  return new Date(year, month - 1, day)
}

/**
 * Calculates the absolute number of days between two dates.
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {number} Absolute number of days between the dates
 */
export function daysBetween(date1, date2) {
  // Calculate milliseconds in one day: 1000ms × 60sec × 60min × 24hr
  const msPerDay = 1000 * 60 * 60 * 24

  // getTime() converts dates to milliseconds since 1970
  // Math.abs() makes the result positive regardless of which date is first
  const diff = Math.abs(date1.getTime() - date2.getTime())

  // Math.floor() rounds down to whole days (we don't want partial days)
  return Math.floor(diff / msPerDay)
}

/**
 * Returns a new Date with the specified number of days added.
 * @param {Date} date - The starting date
 * @param {number} days - Number of days to add (can be negative)
 * @returns {Date} New Date object with days added
 */
export function addDays(date, days) {
  // Create a copy so we don't modify the original date
  // (JavaScript passes objects by reference, so without this,
  // we'd be changing the original date object)
  const result = new Date(date)

  // setDate() changes the day of month
  // If you set it to 32, JavaScript automatically rolls over to next month
  result.setDate(result.getDate() + days)

  return result
}

/**
 * Checks if a date range is valid (start is before or equal to end).
 * @param {Date} startDate - Start of the range
 * @param {Date} endDate - End of the range
 * @returns {boolean} True if start is before or equal to end
 */
export function isValidDateRange(startDate, endDate) {
  // Compare millisecond values - smaller number = earlier date
  return startDate.getTime() <= endDate.getTime()
}

/**
 * Checks if a date is in the future (after today).
 * @param {Date} date - The date to check
 * @returns {boolean} True if the date is after today
 */
export function isFutureDate(date) {
  const today = new Date()

  // setHours(0, 0, 0, 0) sets time to midnight (hours, minutes, seconds, ms)
  // This way we compare just the date, not the time of day
  today.setHours(0, 0, 0, 0)

  // Create a copy to avoid modifying the input
  const compareDate = new Date(date)
  compareDate.setHours(0, 0, 0, 0)

  // Compare: is the date after today?
  return compareDate.getTime() > today.getTime()
}
