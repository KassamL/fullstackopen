/**
 * CYCLE CALCULATIONS - Math and biology logic for menstrual cycle tracking
 *
 * BIOLOGY BACKGROUND:
 * The menstrual cycle has 4 phases that repeat roughly every 28 days:
 *
 * 1. MENSTRUAL (Days 1-5): Period bleeding. Energy is lowest.
 *    Day 1 = first day of bleeding (this is how cycles are counted)
 *
 * 2. FOLLICULAR (Days 6-13): Body prepares an egg. Energy rises.
 *    Estrogen increases, mood often improves.
 *
 * 3. OVULATION (Days 14-16): Egg is released. Peak energy/confidence.
 *    This is the fertile window - pregnancy is possible.
 *
 * 4. LUTEAL (Days 17-28): Body prepares for possible pregnancy.
 *    If no pregnancy, hormone levels drop, causing PMS symptoms
 *    in the final 7-10 days before the next period.
 *
 * KEY INSIGHT: The luteal phase is almost always 14 days. Cycle length
 * varies because the follicular phase varies. So we calculate backwards
 * from the expected period to find ovulation (period - 14 days).
 */

import { parseDate, daysBetween, addDays } from './dateHelpers.js'

/**
 * Calculates which day of the current cycle we're on (1-indexed).
 * Day 1 is the first day of the most recent period.
 */
export function calculateCycleDay(periods, today = new Date(), cycleLength = 28) {
  // No periods logged yet? Can't calculate cycle day
  if (!periods || periods.length === 0) return null

  // Sort periods by start date, most recent first
  // [...periods] creates a copy so we don't modify the original array
  // sort() compares dates by converting to milliseconds (larger = more recent)
  const sorted = [...periods].sort(
    (a, b) => parseDate(b.startDate).getTime() - parseDate(a.startDate).getTime()
  )

  // Get the most recent period's start date
  const lastPeriodStart = parseDate(sorted[0].startDate)

  // Count days since last period started
  const daysDiff = daysBetween(lastPeriodStart, today)

  // Cycle day is 1-indexed (first day = day 1, not day 0)
  const cycleDay = daysDiff + 1

  // WRAP-AROUND LOGIC:
  // If someone is on "day 60 of 28", they probably just forgot to log
  // a new period. We use modulo (%) to wrap around to a reasonable day.
  // Example: day 60 of 28-day cycle → ((60-1) % 28) + 1 = day 4
  if (cycleDay > cycleLength) {
    const wrappedDay = ((cycleDay - 1) % cycleLength) + 1
    return wrappedDay
  }

  return cycleDay
}

/**
 * Calculates the average cycle length from period history.
 * We need at least 2 periods to measure the gap between them.
 */
export function calculateAverageCycleLength(periods) {
  // Need at least 2 periods to calculate a gap
  if (!periods || periods.length < 2) return 28 // Default to 28 days

  // Sort oldest first so we can measure gaps chronologically
  const sorted = [...periods].sort(
    (a, b) => parseDate(a.startDate).getTime() - parseDate(b.startDate).getTime()
  )

  // Measure the gap between each consecutive pair of periods
  const gaps = []
  for (let i = 1; i < sorted.length; i++) {
    const prev = parseDate(sorted[i - 1].startDate)
    const curr = parseDate(sorted[i].startDate)
    const daysDiff = daysBetween(prev, curr)

    // OUTLIER FILTERING:
    // Normal cycles are 21-45 days. Anything outside this is probably
    // a missed period or data entry error, so we ignore it.
    if (daysDiff >= 21 && daysDiff <= 45) {
      gaps.push(daysDiff)
    }
  }

  // If all gaps were outliers, fall back to default
  if (gaps.length === 0) return 28

  // Calculate average: sum all gaps, divide by count
  // reduce() adds up all values, starting from 0
  const avg = gaps.reduce((sum, g) => sum + g, 0) / gaps.length

  // CLAMPING: Keep the result between 21-35 days (normal range)
  // Math.max(21, ...) ensures minimum of 21
  // Math.min(35, ...) ensures maximum of 35
  return Math.max(21, Math.min(35, Math.round(avg)))
}

/**
 * Predicts when the next period will start.
 * Simple math: last period + average cycle length = next period
 */
export function predictNextPeriod(periods, averageCycleLength = 28) {
  if (!periods || periods.length === 0) return null

  // Find most recent period
  const sorted = [...periods].sort(
    (a, b) => parseDate(b.startDate).getTime() - parseDate(a.startDate).getTime()
  )

  const lastPeriodStart = parseDate(sorted[0].startDate)

  // Add cycle length days to get predicted next period
  return addDays(lastPeriodStart, averageCycleLength)
}

/**
 * Determines which phase of the cycle we're currently in.
 *
 * The key insight is that the LUTEAL phase is always ~14 days.
 * So we calculate backwards from the end of the cycle to find
 * when ovulation starts, then work out the other phases.
 */
export function determinePhase(cycleDay, cycleLength = 28, periodLength = 5) {
  if (cycleDay === null) return null

  // PHASE BOUNDARY CALCULATIONS:
  // Luteal phase is constant at 14 days (biological fact)
  const lutealLength = 14

  // Ovulation is right before luteal phase
  // For 28-day cycle: 28 - 14 - 1 = day 13
  const ovulationStart = cycleLength - lutealLength - 1

  // Ovulation lasts about 3 days
  const ovulationEnd = ovulationStart + 2

  // PHASE DETERMINATION:
  // Check phases in order from earliest to latest in cycle

  // Days 1 through periodLength (usually 1-5) = menstrual phase
  if (cycleDay <= periodLength) {
    return { phase: 'menstrual', daysIntoPhase: cycleDay }
  }

  // After period until ovulation = follicular phase
  if (cycleDay < ovulationStart) {
    return { phase: 'follicular', daysIntoPhase: cycleDay - periodLength }
  }

  // Ovulation window (usually days 13-15 for 28-day cycle)
  if (cycleDay <= ovulationEnd) {
    return { phase: 'ovulation', daysIntoPhase: cycleDay - ovulationStart + 1 }
  }

  // Everything after ovulation until next period = luteal phase
  return { phase: 'luteal', daysIntoPhase: cycleDay - ovulationEnd }
}

/**
 * Checks if we're in the PMS window (final days before period).
 *
 * PMS (Premenstrual Syndrome) symptoms typically appear 7-10 days
 * before the period starts, when hormone levels are dropping.
 */
export function identifyPmsWindow(cycleDay, cycleLength = 28, pmsWindowDays = 7) {
  if (cycleDay === null) {
    return { isInPmsWindow: false, daysUntilPeriod: null }
  }

  // Calculate when PMS window starts
  // For 28-day cycle with 7-day window: 28 - 7 + 1 = day 22
  // So PMS window is days 22-28
  const pmsStartDay = cycleLength - pmsWindowDays + 1

  // Are we in that window?
  const isInPmsWindow = cycleDay >= pmsStartDay && cycleDay <= cycleLength

  return {
    isInPmsWindow,
    // If in PMS window, calculate days until period (day 1 of next cycle)
    daysUntilPeriod: isInPmsWindow ? (cycleLength - cycleDay + 1) : null
  }
}

/**
 * Identifies if we're in the fertile window and fertility level.
 *
 * FERTILITY BIOLOGY:
 * - An egg lives only 12-24 hours after ovulation
 * - Sperm can live up to 5 days inside the body
 * - So the fertile window is: 5 days before ovulation + ovulation day + 1 day after
 *
 * Fertility levels indicate pregnancy likelihood:
 * - Peak: Highest chance (ovulation day or day before)
 * - High: Very good chance (2 days before)
 * - Moderate: Some chance (3-5 days before or 1 day after)
 */
export function identifyFertileWindow(cycleDay, cycleLength = 28) {
  // Ovulation is 14 days before the next period (biological constant)
  // For 28-day cycle: 28 - 14 = day 14
  const ovulationDay = cycleLength - 14

  if (cycleDay === null) {
    return { isInFertileWindow: false, fertilityLevel: 'none', ovulationDay }
  }

  // Fertile window: 5 days before ovulation through 1 day after
  // For 28-day cycle: days 9-15
  const fertileStart = ovulationDay - 5
  const fertileEnd = ovulationDay + 1

  const isInFertileWindow = cycleDay >= fertileStart && cycleDay <= fertileEnd

  // Determine fertility level based on proximity to ovulation
  let fertilityLevel = 'none'
  if (isInFertileWindow) {
    if (cycleDay === ovulationDay || cycleDay === ovulationDay - 1) {
      // Ovulation day or day before = highest fertility
      fertilityLevel = 'peak'
    } else if (cycleDay >= ovulationDay - 2) {
      // 2 days before ovulation = still very high
      fertilityLevel = 'high'
    } else {
      // 3-5 days before or 1 day after = moderate
      fertilityLevel = 'moderate'
    }
  }

  return { isInFertileWindow, fertilityLevel, ovulationDay }
}
