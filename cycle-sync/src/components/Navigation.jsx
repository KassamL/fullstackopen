/**
 * REACT COMPONENT: Navigation
 *
 * This component uses React Router's NavLink for navigation.
 *
 * WHAT IS REACT ROUTER?
 * React Router handles navigation in single-page apps (SPAs).
 * Instead of loading new HTML pages, it swaps components based on URL.
 *
 * NAVLINK VS LINK:
 * - Link: Basic navigation, renders an <a> tag
 * - NavLink: Like Link, but adds "active" class when URL matches
 *
 * NavLink automatically adds the "active" CSS class when the link
 * matches the current URL, so we can style the active tab differently.
 *
 * The "end" prop on the "/" route means "only match exactly /"
 * Without it, "/" would match "/log", "/history", etc. (since they all start with /)
 */

import { NavLink } from 'react-router-dom'
import './Navigation.css'

/**
 * Bottom navigation bar with 4 tabs.
 * Uses NavLink to highlight the currently active route.
 */
export function Navigation() {
  return (
    // <nav> is the semantic HTML element for navigation sections
    <nav className="navigation">
      {/*
        NavLink creates a clickable link that:
        1. Changes the URL when clicked (to="/")
        2. Adds "active" class when URL matches
        3. The "end" prop means exact match only
      */}
      <NavLink to="/" className="nav-tab" end>
        <span className="nav-icon">🏠</span>
        <span className="nav-label">Dashboard</span>
      </NavLink>

      <NavLink to="/log" className="nav-tab">
        <span className="nav-icon">📝</span>
        <span className="nav-label">Log</span>
      </NavLink>

      <NavLink to="/history" className="nav-tab">
        <span className="nav-icon">📅</span>
        <span className="nav-label">History</span>
      </NavLink>

      <NavLink to="/settings" className="nav-tab">
        <span className="nav-icon">⚙️</span>
        <span className="nav-label">Settings</span>
      </NavLink>
    </nav>
  )
}
