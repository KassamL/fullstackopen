/**
 * PAGE COMPONENT: Dashboard
 *
 * WHAT IS A PAGE COMPONENT?
 * Page components are the "screens" of your app - they're rendered based on
 * the URL. Each route in App.jsx maps to a page component.
 *
 * Pages typically:
 * 1. Call hooks to get data (useCycleData)
 * 2. Compose smaller components (PhaseCard, GuidanceCard)
 * 3. Handle page-level logic (like determining what to show)
 *
 * COMPONENT COMPOSITION:
 * This page "composes" smaller components together:
 *
 *   Dashboard (this file)
 *   ├── PhaseCard (shows current phase)
 *   └── GuidanceCard (shows tips) OR empty state
 *
 * The page gets data from the hook and passes it down as props.
 * This is called "prop drilling" - data flows from parent to child.
 */

import { Link } from 'react-router-dom'
import { useCycleData } from '../hooks/useCycleData.js'
import { PhaseCard } from '../components/PhaseCard.jsx'
import { GuidanceCard } from '../components/GuidanceCard.jsx'
import './Dashboard.css'

/**
 * Main dashboard page - the home screen of the app.
 * Shows current cycle phase and relationship guidance.
 */
export function Dashboard() {
  // ═══════════════════════════════════════════════════════════════════
  // CALLING THE HOOK
  // useCycleData() returns an object with all the data we need.
  // We destructure it to get individual variables.
  // ═══════════════════════════════════════════════════════════════════

  const {
    periods,           // Array of logged periods
    settings,          // User settings (partnerName, etc.)
    cycleLength,       // Calculated or default cycle length
    currentCycleDay,   // What day of the cycle is today (1-28)
    currentPhase,      // Which phase (menstrual, follicular, etc.)
    daysIntoPhase,     // How many days into current phase
    isInPmsWindow,     // Are we in the PMS window?
    isInFertileWindow, // Are we in the fertile window?
    daysUntilPeriod    // Days until next period (if in PMS window)
  } = useCycleData()

  // Derived values - simple logic based on the data
  const hasData = periods.length > 0

  // Dynamic title: "Partner's Cycle" or "Cycle Sync"
  // This uses a ternary: condition ? valueIfTrue : valueIfFalse
  const title = settings.partnerName
    ? `${settings.partnerName}'s Cycle`
    : 'Cycle Sync'

  return (
    <div className="dashboard-page">
      {/* Dynamic title shows partner name if set */}
      <h1>{title}</h1>

      <div className="dashboard-content">
        {/* PhaseCard always shows - it handles its own empty state */}
        {/* PASSING PROPS: Each prop is data from the hook */}
        <PhaseCard
          phase={currentPhase}
          cycleDay={currentCycleDay}
          cycleLength={cycleLength}
          daysIntoPhase={daysIntoPhase}
        />

        {/* CONDITIONAL RENDERING with ternary:
            hasData ? <GuidanceCard /> : <EmptyState />
            - If hasData is true (periods exist) → show GuidanceCard
            - If hasData is false → show empty state with CTA link */}
        {hasData ? (
          <GuidanceCard
            phase={currentPhase}
            isInPmsWindow={isInPmsWindow}
            isInFertileWindow={isInFertileWindow}
            daysUntilPeriod={daysUntilPeriod}
          />
        ) : (
          <div className="dashboard-empty">
            <p>Start tracking to see cycle insights and relationship guidance.</p>
            {/* Link from react-router-dom creates a navigation link
                Unlike <a href>, Link doesn't reload the page */}
            <Link to="/log" className="dashboard-cta">
              Log Your First Period
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
