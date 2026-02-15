# Cycle Sync - Implementation Plan

A menstrual cycle tracker for couples. Partner A logs period dates; Partner B sees phases and relationship guidance.

## 1. Project Structure

```
cycle-sync/
├── src/
│   ├── components/
│   │   ├── CycleRing/          # Circular phase visualization
│   │   ├── PhaseCard/          # Current phase display
│   │   ├── PeriodForm/         # Date entry form
│   │   ├── PeriodHistory/      # Past entries list
│   │   ├── GuidanceCard/       # Relationship tips
│   │   ├── Navigation/         # Bottom nav bar
│   │   └── Layout/             # Page wrapper
│   ├── pages/
│   │   ├── Dashboard/          # Main view (phase + guidance)
│   │   ├── LogPeriod/          # Log start/end dates
│   │   ├── History/            # View/edit past entries
│   │   └── Settings/           # Preferences
│   ├── hooks/
│   │   ├── useLocalStorage.js  # Persist state
│   │   └── useCycleData.js     # Main data hook
│   ├── utils/
│   │   ├── cycleCalculations.js # Phase math
│   │   ├── dateHelpers.js      # Date utilities
│   │   └── guidance.js         # Relationship advice
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## 2. Data Model (localStorage)

```javascript
// Key: 'cycleSync_periods'
[
  {
    id: "unique-id",
    startDate: "2024-01-15",    // ISO date (YYYY-MM-DD)
    endDate: "2024-01-20",      // null if ongoing
    notes: ""
  }
]

// Key: 'cycleSync_settings'
{
  partnerName: "Partner",
  averageCycleLength: 28,
  averagePeriodLength: 5,
  pmsWindowDays: 7
}
```

---

## 3. Route Structure

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Dashboard | Current phase, cycle day, guidance |
| `/log` | LogPeriod | Enter period start/end |
| `/history` | History | View/edit past entries |
| `/settings` | Settings | Configure preferences |

---

## 4. Components with Props

### Layout Components

**Layout.jsx**
- Props: `{ children }`
- Wraps page content with Navigation at bottom

**Navigation.jsx**
- Props: none (uses React Router's useLocation)
- Bottom nav with 4 tabs: Dashboard, Log, History, Settings

### Dashboard Components

**PhaseCard.jsx**
- Props: `{ phase, cycleDay, daysUntilNextPhase }`
- Shows current phase with color coding

**CycleRing.jsx**
- Props: `{ cycleDay, cycleLength, phase }`
- SVG circular visualization of cycle position

**GuidanceCard.jsx**
- Props: `{ phase, isInPmsWindow, isInFertileWindow }`
- Relationship tips for Partner B

### Form Components

**PeriodForm.jsx**
- Props: `{ onSubmit, initialData, mode }`
- Date pickers for start/end, submit button

**PeriodHistory.jsx**
- Props: `{ periods, onEdit, onDelete }`
- List of past entries with edit/delete buttons

---

## 5. Cycle Calculation Logic

### 5.1 Calculate Cycle Day

```javascript
function calculateCycleDay(periods, today = new Date()) {
  if (!periods || periods.length === 0) return null;

  // Sort periods, most recent first
  const sorted = [...periods].sort(
    (a, b) => new Date(b.startDate) - new Date(a.startDate)
  );

  const lastPeriodStart = new Date(sorted[0].startDate);
  const daysDiff = Math.floor(
    (today - lastPeriodStart) / (1000 * 60 * 60 * 24)
  );

  return daysDiff + 1;  // Cycle day is 1-indexed
}
```

**Example:** Last period Jan 1, today Jan 15 → Cycle day 15

### 5.2 Calculate Average Cycle Length

```javascript
function calculateAverageCycleLength(periods) {
  if (periods.length < 2) return 28;  // Default

  // Sort oldest first
  const sorted = [...periods].sort(
    (a, b) => new Date(a.startDate) - new Date(b.startDate)
  );

  const gaps = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].startDate);
    const curr = new Date(sorted[i].startDate);
    const daysDiff = Math.floor((curr - prev) / (1000 * 60 * 60 * 24));

    // Only count reasonable gaps (21-45 days)
    if (daysDiff >= 21 && daysDiff <= 45) {
      gaps.push(daysDiff);
    }
  }

  if (gaps.length === 0) return 28;

  const avg = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;
  return Math.max(21, Math.min(35, Math.round(avg)));
}
```

**Example:** Periods on Dec 1, Dec 29, Jan 27 → gaps of 28, 29 → average 28.5 → returns 29

### 5.3 Predict Next Period

```javascript
function predictNextPeriod(periods, averageCycleLength = 28) {
  if (!periods || periods.length === 0) return null;

  const sorted = [...periods].sort(
    (a, b) => new Date(b.startDate) - new Date(a.startDate)
  );

  const lastPeriodStart = new Date(sorted[0].startDate);
  const nextPeriod = new Date(lastPeriodStart);
  nextPeriod.setDate(nextPeriod.getDate() + averageCycleLength);

  return nextPeriod;
}
```

**Formula:** `nextPeriod = lastPeriodStart + averageCycleLength`

### 5.4 Determine Current Phase

```javascript
function determinePhase(cycleDay, cycleLength = 28, periodLength = 5) {
  // Luteal phase is constant ~14 days
  const lutealLength = 14;
  const ovulationStart = cycleLength - lutealLength - 1;  // Day 14 for 28-day
  const ovulationEnd = ovulationStart + 2;  // 3-day window

  if (cycleDay <= periodLength) {
    return { phase: 'menstrual', daysIntoPhase: cycleDay };
  }
  if (cycleDay < ovulationStart) {
    return { phase: 'follicular', daysIntoPhase: cycleDay - periodLength };
  }
  if (cycleDay <= ovulationEnd) {
    return { phase: 'ovulation', daysIntoPhase: cycleDay - ovulationStart + 1 };
  }
  return { phase: 'luteal', daysIntoPhase: cycleDay - ovulationEnd };
}
```

**Phase boundaries (28-day cycle):**
| Phase | Days | Description |
|-------|------|-------------|
| Menstrual | 1-5 | Period bleeding |
| Follicular | 6-13 | Energy rising |
| Ovulation | 14-16 | Fertile window, peak energy |
| Luteal | 17-28 | Winding down, PMS risk |

### 5.5 Identify PMS Window

```javascript
function identifyPmsWindow(cycleDay, cycleLength = 28, pmsWindowDays = 7) {
  const pmsStartDay = cycleLength - pmsWindowDays + 1;  // Day 22 for 28/7
  const isInPmsWindow = cycleDay >= pmsStartDay && cycleDay <= cycleLength;

  return {
    isInPmsWindow,
    daysUntilPeriod: isInPmsWindow ? (cycleLength - cycleDay + 1) : null
  };
}
```

**Formula:** PMS starts at `cycleLength - pmsWindowDays + 1`
- For 28-day cycle with 7-day window: Days 22-28

### 5.6 Identify Fertile Window

```javascript
function identifyFertileWindow(cycleDay, cycleLength = 28) {
  // Ovulation occurs ~14 days before next period
  const ovulationDay = cycleLength - 14;

  // Fertile: 5 days before ovulation through 1 day after
  const fertileStart = ovulationDay - 5;
  const fertileEnd = ovulationDay + 1;

  const isInFertileWindow = cycleDay >= fertileStart && cycleDay <= fertileEnd;

  let fertilityLevel = 'none';
  if (isInFertileWindow) {
    if (cycleDay === ovulationDay || cycleDay === ovulationDay - 1) {
      fertilityLevel = 'peak';
    } else if (cycleDay >= ovulationDay - 2) {
      fertilityLevel = 'high';
    } else {
      fertilityLevel = 'moderate';
    }
  }

  return { isInFertileWindow, fertilityLevel, ovulationDay };
}
```

**Formula:** Fertile window = `[ovulationDay - 5, ovulationDay + 1]`
- For 28-day cycle: Days 9-15 (ovulation on day 14)

---

## 6. Data Flow

```
┌─────────────────────────────────────────────────┐
│                   App.jsx                        │
│              (BrowserRouter)                     │
└─────────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│                 Layout.jsx                       │
│            (Navigation + Content)                │
└─────────────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
   Dashboard      LogPeriod      History
        │             │             │
        └─────────────┴─────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│              useCycleData.js                     │
│                                                  │
│  - useLocalStorage('periods')                    │
│  - useLocalStorage('settings')                   │
│  - Calls cycleCalculations.js                    │
│                                                  │
│  Returns: {                                      │
│    periods, settings,                            │
│    currentCycleDay, currentPhase,                │
│    nextPeriodDate, isInPmsWindow,                │
│    isInFertileWindow, daysUntilPeriod,           │
│    addPeriod, updatePeriod, deletePeriod         │
│  }                                               │
└─────────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│               localStorage                       │
│   cycleSync_periods, cycleSync_settings          │
└─────────────────────────────────────────────────┘
```

**Key pattern:** Each page calls `useCycleData()` directly. No prop drilling.

---

## 7. Custom Hooks

### useLocalStorage.js

```javascript
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  });

  const setValue = (value) => {
    setStoredValue(value);
    localStorage.setItem(key, JSON.stringify(value));
  };

  return [storedValue, setValue];
}
```

### useCycleData.js

```javascript
function useCycleData() {
  const [periods, setPeriods] = useLocalStorage('cycleSync_periods', []);
  const [settings, setSettings] = useLocalStorage('cycleSync_settings', {
    averageCycleLength: 28,
    averagePeriodLength: 5,
    pmsWindowDays: 7
  });

  // Derived calculations
  const cycleLength = calculateAverageCycleLength(periods) || settings.averageCycleLength;
  const currentCycleDay = calculateCycleDay(periods);
  const { phase: currentPhase } = determinePhase(currentCycleDay, cycleLength);
  const nextPeriodDate = predictNextPeriod(periods, cycleLength);
  const { isInPmsWindow } = identifyPmsWindow(currentCycleDay, cycleLength);
  const { isInFertileWindow } = identifyFertileWindow(currentCycleDay, cycleLength);

  // CRUD operations
  const addPeriod = (period) => { /* ... */ };
  const updatePeriod = (id, updates) => { /* ... */ };
  const deletePeriod = (id) => { /* ... */ };

  return {
    periods, settings, currentCycleDay, currentPhase,
    nextPeriodDate, isInPmsWindow, isInFertileWindow,
    addPeriod, updatePeriod, deletePeriod, setSettings
  };
}
```

---

## 8. Relationship Guidance Content

```javascript
const phaseGuidance = {
  menstrual: {
    title: "Menstrual Phase",
    energy: "Low - need for rest",
    partnerTips: [
      "Offer to handle more household tasks",
      "Cozy activities at home are ideal",
      "Bring comfort items (heating pad, snacks)"
    ],
    dateIdeas: ["Movie night", "Cooking comfort food", "Gentle walks"],
    avoid: ["High-energy plans", "Criticism"]
  },
  follicular: {
    title: "Follicular Phase",
    energy: "Rising - feeling motivated",
    partnerTips: [
      "Great time to plan activities",
      "Support new ideas and projects",
      "Good time for important conversations"
    ],
    dateIdeas: ["Try a new restaurant", "Hiking", "Creative projects"],
    avoid: ["Being too sedentary"]
  },
  ovulation: {
    title: "Ovulation",
    energy: "Peak - most confident",
    partnerTips: [
      "Plan special dates now",
      "Compliments especially appreciated",
      "Great time for adventures"
    ],
    dateIdeas: ["Fancy date night", "Adventure activities", "Social events"],
    fertility: "This is the fertile window"
  },
  luteal: {
    title: "Luteal Phase",
    energy: "Decreasing - nesting instinct",
    partnerTips: [
      "Be understanding of mood changes",
      "Don't take irritability personally",
      "Comfort and reassurance help"
    ],
    dateIdeas: ["Spa evening at home", "Comfort food", "Low-key socializing"],
    pmsNote: "Final 7-10 days may bring PMS symptoms"
  }
};
```

---

## 9. Implementation Sequence

### Phase 1: Project Setup
1. `npm create vite@latest . -- --template react`
2. `npm install react-router-dom`
3. Create folder structure
4. Set up base CSS variables

### Phase 2: Data Layer
1. `useLocalStorage.js`
2. `dateHelpers.js`
3. `cycleCalculations.js` (all functions)
4. `useCycleData.js`

### Phase 3: Core Pages
1. Layout + Navigation
2. LogPeriod with PeriodForm
3. History with PeriodHistory
4. Test CRUD operations

### Phase 4: Dashboard
1. PhaseCard
2. CycleRing (SVG)
3. GuidanceCard
4. Assemble Dashboard

### Phase 5: Polish
1. Settings page
2. Empty states
3. Mobile optimization
4. Cloudflare Pages deployment

---

## 10. Verification

1. **Test cycle calculations:** Add mock periods in localStorage DevTools, verify phase calculations in console
2. **Test CRUD:** Log periods, edit them, delete them, verify localStorage updates
3. **Test phase display:** Manually set dates to test each phase shows correctly
4. **Mobile test:** Use Chrome DevTools device mode
5. **Deploy:** Build with `npm run build`, deploy `dist/` to Cloudflare Pages
