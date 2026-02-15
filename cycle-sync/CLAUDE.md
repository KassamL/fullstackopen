# Cycle Sync - Menstrual Cycle Tracker for Couples

## What This App Does
Partner A logs period start/end dates. The app calculates cycle phases. Partner B sees current phase and relationship guidance (when to plan dates, when to be extra supportive, etc).

## Tech Stack
- Vite + React 18
- JavaScript (not TypeScript)
- React Router v6 for navigation
- Plain CSS for styling
- localStorage for saving data
- Will deploy to Cloudflare Pages as static site

## Project Structure
src/
  components/     # Reusable UI pieces
  pages/          # Full page components (Dashboard, Settings, etc)
  hooks/          # Custom React hooks
  utils/          # Helper functions for date/cycle math
  App.jsx         # Main app with router
  main.jsx        # Entry point

## Important Constraints
- Mobile-first design (people use this on phones)
- No TypeScript - I am learning React fundamentals
- No UI component libraries - I want to understand CSS
- Keep code simple, avoid unnecessary abstractions
- All cycle calculation logic goes in utils/ as pure functions

## Cycle Biology Reference
- Average cycle: 28 days (can range 21-35)
- Menstrual phase: Days 1-5 (period bleeding)
- Follicular phase: Days 6-13 (energy rising)
- Ovulation: Days 14-16 (fertile window, high energy)
- Luteal phase: Days 17-28 (PMS risk in final 7-10 days)