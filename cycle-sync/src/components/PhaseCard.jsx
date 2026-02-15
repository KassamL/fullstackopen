/**
 * REACT COMPONENT: PhaseCard
 *
 * This component demonstrates several React patterns:
 *
 * 1. RECEIVING PROPS
 *    Props are passed from parent to child, like function arguments.
 *    function PhaseCard({ phase, cycleDay }) ← destructures props object
 *
 * 2. CONDITIONAL RENDERING
 *    React lets you conditionally render elements using JavaScript:
 *
 *    // If-else with early return:
 *    if (!phase) {
 *      return <div>No data</div>  ← Returns early if no data
 *    }
 *    return <div>Has data</div>   ← Normal return
 *
 *    // Inline with && (AND operator):
 *    {isVisible && <Component />}  ← Only renders if isVisible is true
 *
 *    // Inline with ternary:
 *    {isLoggedIn ? <Profile /> : <Login />}  ← If-else in one line
 *
 * 3. DYNAMIC CSS CLASSES
 *    Template literals let you build class names dynamically:
 *    className={`phase-card phase-card-${phase}`}
 *    If phase="menstrual", this becomes "phase-card phase-card-menstrual"
 *
 * 4. OBJECT LOOKUP
 *    Instead of if-else chains, we use an object to map values:
 *    PHASE_NAMES[phase] looks up the display name for each phase
 */

import './PhaseCard.css'

/**
 * Maps internal phase names to user-friendly display names.
 * Object lookup is cleaner than switch/case or if-else chains.
 */
const PHASE_NAMES = {
  menstrual: 'Menstrual Phase',
  follicular: 'Follicular Phase',
  ovulation: 'Ovulation',
  luteal: 'Luteal Phase'
}

/**
 * Displays the current cycle phase with color-coded background.
 *
 * Props flow: Dashboard → PhaseCard
 *   <PhaseCard phase="menstrual" cycleDay={3} cycleLength={28} />
 *
 * @param {Object} props - Data passed from parent component
 * @param {string|null} props.phase - Current phase ('menstrual', 'follicular', etc.)
 * @param {number|null} props.cycleDay - Current day in cycle (1-28)
 * @param {number} props.cycleLength - Total cycle length
 * @param {number|null} props.daysIntoPhase - Days into current phase
 */
export function PhaseCard({ phase, cycleDay, cycleLength, daysIntoPhase }) {
  // CONDITIONAL RENDERING: Early return for empty state
  // If no phase or cycleDay, show a placeholder message
  if (!phase || cycleDay === null) {
    return (
      <div className="phase-card phase-card-empty">
        <p>Log a period to get started</p>
      </div>
    )
  }

  // Normal render when we have data
  return (
    // DYNAMIC CLASS NAME:
    // `phase-card phase-card-${phase}` creates classes like:
    // "phase-card phase-card-menstrual" or "phase-card phase-card-ovulation"
    // CSS uses these to set different background colors per phase
    <div className={`phase-card phase-card-${phase}`}>
      {/* OBJECT LOOKUP: PHASE_NAMES[phase] gets the display name */}
      {/* PHASE_NAMES['menstrual'] returns 'Menstrual Phase' */}
      <h2 className="phase-card-title">{PHASE_NAMES[phase]}</h2>

      {/* EMBEDDING JAVASCRIPT: {cycleDay} inserts the value into the text */}
      <p className="phase-card-day">
        Day {cycleDay} of {cycleLength}
      </p>

      {/* CONDITIONAL RENDERING with && operator:
          The right side only renders if left side is truthy.
          daysIntoPhase !== null && <p>...</p>
          - If daysIntoPhase is null → nothing renders
          - If daysIntoPhase is 3 → <p>Day 3 of this phase</p> renders */}
      {daysIntoPhase !== null && (
        <p className="phase-card-subtext">
          Day {daysIntoPhase} of this phase
        </p>
      )}
    </div>
  )
}
