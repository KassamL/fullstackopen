/**
 * REACT COMPONENT: GuidanceCard
 *
 * This component demonstrates:
 *
 * 1. RENDERING LISTS WITH .map()
 *    React renders arrays of elements automatically.
 *    We use .map() to transform data arrays into JSX arrays:
 *
 *    ['Apple', 'Banana'].map((fruit, index) => (
 *      <li key={index}>{fruit}</li>
 *    ))
 *    // Renders: <li>Apple</li><li>Banana</li>
 *
 * 2. THE KEY PROP
 *    When rendering lists, React needs a "key" prop to track items.
 *    - Keys should be unique among siblings
 *    - Keys help React efficiently update the DOM
 *    - Using array index as key is OK for static lists that don't reorder
 *
 * 3. CONDITIONAL RENDERING
 *    {isInPmsWindow && <div>...</div>}
 *    Only renders the div if isInPmsWindow is true
 *
 * 4. CONDITIONAL TEXT WITH TERNARY
 *    `day${count === 1 ? '' : 's'}`
 *    - If count is 1: "day"
 *    - Otherwise: "days"
 */

import './GuidanceCard.css'

/**
 * Static data object containing guidance for each phase.
 * Defined outside the component so it's not recreated on each render.
 */
const PHASE_GUIDANCE = {
  menstrual: {
    title: 'Menstrual Phase',
    energy: 'Low - need for rest',
    partnerTips: [
      'Offer to handle more household tasks',
      'Cozy activities at home are ideal',
      'Bring comfort items (heating pad, snacks)'
    ],
    dateIdeas: ['Movie night', 'Cooking comfort food', 'Gentle walks']
  },
  follicular: {
    title: 'Follicular Phase',
    energy: 'Rising - feeling motivated',
    partnerTips: [
      'Great time to plan activities',
      'Support new ideas and projects',
      'Good time for important conversations'
    ],
    dateIdeas: ['Try a new restaurant', 'Hiking', 'Creative projects']
  },
  ovulation: {
    title: 'Ovulation',
    energy: 'Peak - most confident',
    partnerTips: [
      'Plan special dates now',
      'Compliments especially appreciated',
      'Great time for adventures'
    ],
    dateIdeas: ['Fancy date night', 'Adventure activities', 'Social events']
  },
  luteal: {
    title: 'Luteal Phase',
    energy: 'Decreasing - nesting instinct',
    partnerTips: [
      'Be understanding of mood changes',
      "Don't take irritability personally",
      'Comfort and reassurance help'
    ],
    dateIdeas: ['Spa evening at home', 'Comfort food', 'Low-key socializing']
  }
}

/**
 * Displays relationship guidance based on current cycle phase.
 * Shows energy level, partner tips, date ideas, and special alerts.
 *
 * @param {Object} props
 * @param {string|null} props.phase - Current phase name
 * @param {boolean} props.isInPmsWindow - Show PMS alert?
 * @param {boolean} props.isInFertileWindow - Show fertility alert?
 * @param {number|null} props.daysUntilPeriod - Days countdown (if in PMS window)
 */
export function GuidanceCard({ phase, isInPmsWindow, isInFertileWindow, daysUntilPeriod }) {
  // Early return: If no phase data, render nothing
  // "return null" means "don't render anything"
  if (!phase) {
    return null
  }

  // Look up guidance data for the current phase
  // PHASE_GUIDANCE['menstrual'] returns the menstrual guidance object
  const guidance = PHASE_GUIDANCE[phase]

  return (
    <div className="guidance-card">
      {/* Energy level section - always shown */}
      <div className="guidance-section">
        <h3>Energy Level</h3>
        <p>{guidance.energy}</p>
      </div>

      {/* CONDITIONAL RENDERING: PMS alert
          Only shows if isInPmsWindow is true */}
      {isInPmsWindow && (
        <div className="guidance-alert guidance-alert-pms">
          <strong>PMS Window</strong>
          <p>
            Extra patience and support appreciated.
            {/* NESTED CONDITIONAL: Only add days text if we have the number */}
            {/* TERNARY for pluralization: 1 day vs 2 days */}
            {daysUntilPeriod && ` Period expected in ${daysUntilPeriod} day${daysUntilPeriod === 1 ? '' : 's'}.`}
          </p>
        </div>
      )}

      {/* CONDITIONAL RENDERING: Fertile window alert */}
      {isInFertileWindow && (
        <div className="guidance-alert guidance-alert-fertile">
          <strong>Fertile Window</strong>
          <p>This is the fertile window of the cycle.</p>
        </div>
      )}

      {/* Partner tips - uses .map() to render a list */}
      <div className="guidance-section">
        <h3>Partner Tips</h3>
        <ul>
          {/* RENDERING LISTS:
              .map() transforms each tip string into a <li> element
              key={index} gives React a way to track each item
              Using index as key is fine here since the list never changes */}
          {guidance.partnerTips.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </div>

      {/* Date ideas - also uses .map() */}
      <div className="guidance-section">
        <h3>Date Ideas</h3>
        <div className="guidance-tags">
          {guidance.dateIdeas.map((idea, index) => (
            <span key={index} className="guidance-tag">{idea}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
