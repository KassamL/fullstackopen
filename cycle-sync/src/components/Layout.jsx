/**
 * REACT COMPONENT: Layout
 *
 * WHAT IS A COMPONENT?
 * A component is a reusable piece of UI. Think of it like a custom HTML tag.
 * Components are functions that return JSX (HTML-like syntax).
 *
 * WHAT IS JSX?
 * JSX lets you write HTML-like code in JavaScript. It looks like HTML but:
 * - Use className instead of class (class is reserved in JS)
 * - Use camelCase for attributes (onClick, htmlFor, etc.)
 * - JavaScript expressions go inside {curly braces}
 * - Must have one root element (or use <> </> fragments)
 *
 * Example:
 *   <div className="container">     ← JSX (looks like HTML)
 *     <h1>{title}</h1>              ← {title} inserts a JS variable
 *   </div>
 *
 * WHAT ARE PROPS?
 * Props (short for "properties") are how parent components pass data to children.
 * They work like HTML attributes but can pass any JavaScript value.
 *
 * Example:
 *   // Parent passes data:
 *   <Layout>
 *     <Dashboard />                 ← This is passed as props.children
 *   </Layout>
 *
 *   // Child receives it:
 *   function Layout({ children }) { ← Destructure children from props
 *     return <main>{children}</main>
 *   }
 *
 * WHAT IS props.children?
 * Special prop containing whatever is placed BETWEEN the component tags.
 * <Layout><h1>Hello</h1></Layout> → children = <h1>Hello</h1>
 */

import { Navigation } from './Navigation.jsx'
import './Layout.css'

/**
 * Layout wrapper that provides consistent structure across all pages.
 * Renders page content in a scrollable area with fixed navigation at bottom.
 *
 * @param {Object} props - Component props (passed by parent)
 * @param {React.ReactNode} props.children - Page content to display
 */
export function Layout({ children }) {
  // This component receives "children" as a prop
  // children = whatever is placed between <Layout> and </Layout>

  return (
    // JSX looks like HTML but it's actually JavaScript
    // React converts this to real DOM elements
    <div className="layout">
      {/* Main content area - scrollable */}
      <main className="layout-content">
        {/* {children} renders whatever page component was passed in */}
        {/* Could be <Dashboard />, <Settings />, etc. */}
        {children}
      </main>

      {/* Navigation is always shown at the bottom */}
      {/* No props needed - Navigation manages itself */}
      <Navigation />
    </div>
  )
}
