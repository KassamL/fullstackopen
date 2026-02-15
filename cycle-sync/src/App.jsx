/**
 * APP.JSX - The Root Component
 *
 * This is the entry point of your React application.
 * main.jsx renders this component into the DOM.
 *
 * REACT ROUTER EXPLAINED:
 *
 * React Router enables "client-side routing" - changing what's displayed
 * based on the URL without reloading the page. This is what makes React
 * apps feel fast and smooth (Single Page Application or SPA).
 *
 * HOW IT WORKS:
 * 1. User clicks a link or types a URL
 * 2. React Router intercepts it (no page reload!)
 * 3. It finds the matching Route
 * 4. It renders that Route's element
 *
 * KEY COMPONENTS:
 *
 * BrowserRouter
 *   - Wraps your entire app
 *   - Enables routing functionality
 *   - Uses the browser's History API for clean URLs (/log, /settings)
 *   - Must be at the top level, wrapping everything that uses routing
 *
 * Routes
 *   - Container for all your Route definitions
 *   - Only renders the FIRST Route that matches the current URL
 *
 * Route
 *   - Defines a mapping: URL path → React component
 *   - path="/" means the root URL (e.g., localhost:3000/)
 *   - path="/log" means localhost:3000/log
 *   - element={<Component />} is what gets rendered when path matches
 *
 * COMPONENT HIERARCHY:
 *
 *   BrowserRouter (provides routing context)
 *   └── Layout (provides consistent UI wrapper)
 *       └── Routes (picks which page to show)
 *           ├── Route "/" → Dashboard
 *           ├── Route "/log" → LogPeriod
 *           ├── Route "/history" → History
 *           └── Route "/settings" → Settings
 *
 * WHY LAYOUT IS INSIDE BROWSERROUTER:
 * Layout contains the Navigation component, which uses NavLink.
 * NavLink needs to be inside BrowserRouter to work, so Layout must be too.
 */

// React Router components for navigation
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Layout wrapper (provides navigation and consistent structure)
import { Layout } from './components/Layout.jsx'

// Page components - one for each route
import { Dashboard } from './pages/Dashboard.jsx'
import { LogPeriod } from './pages/LogPeriod.jsx'
import { History } from './pages/History.jsx'
import { Settings } from './pages/Settings.jsx'

/**
 * Root component of the application.
 * Sets up routing and renders the appropriate page based on URL.
 */
function App() {
  return (
    // BrowserRouter must wrap everything that uses routing
    // It provides the "routing context" that other components need
    <BrowserRouter>
      {/* Layout is rendered on EVERY page - it contains the navigation */}
      {/* The Routes component goes INSIDE Layout as its children */}
      <Layout>
        {/* Routes is the "switch" - it picks which Route to render */}
        {/* Only ONE Route will match and render at a time */}
        <Routes>
          {/* Each Route maps a URL path to a component */}

          {/* path="/" → Dashboard (the home page) */}
          {/* element={<Dashboard />} means "render Dashboard component" */}
          <Route path="/" element={<Dashboard />} />

          {/* path="/log" → LogPeriod page */}
          <Route path="/log" element={<LogPeriod />} />

          {/* path="/history" → History page */}
          <Route path="/history" element={<History />} />

          {/* path="/settings" → Settings page */}
          <Route path="/settings" element={<Settings />} />

          {/* Note: You could add a catch-all 404 route like:
              <Route path="*" element={<NotFound />} />
              The * matches any URL that didn't match above */}
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

// "export default" means this is the main thing exported from this file
// In main.jsx: import App from './App.jsx' gets this component
export default App
