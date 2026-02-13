# Work Order Schedule Timeline

An interactive **Work Order Schedule Timeline** built with Angular 17+. Visualize, create, and edit work orders across multiple work centers with Day/Week/Month zoom levels, overlap detection, localStorage persistence, and a slide-out panel for order management.

## Quick Start

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

Build for production:

```bash
npm run build
```

## Features

### Core

- **Timeline grid** with three zoom levels: Day, Week, and Month. The date range dynamically spans from the earliest to the latest work order with appropriate padding.
- **Work order bars** showing order name, status badge, and a three-dot action menu (Edit / Delete). Bars are color-coded by status: Open and In Progress (blue), Complete (green), Blocked (orange).
- **Responsive bars** — when a bar is too narrow for its content (short date range), it gracefully collapses to a colored rectangle. Full details are always available via the hover tooltip.
- **Current period indicator** — a vertical blue line marks today's date with a label that adapts to the timescale ("Current day", "Current week", "Current month").
- **"Today" button** — one-click navigation to scroll the timeline so today is centered in the viewport.

### Create / Edit Panel

- **Create**: Click any empty area on a timeline row to open a slide-out panel. Start date is pre-filled from the click position; end date defaults to +7 days.
- **Edit**: Three-dot menu → Edit opens the panel with existing order data.
- **Delete**: Three-dot menu → Delete removes the order immediately.
- **Form validation**: Required fields, end-date-after-start validation, and overlap detection with a descriptive error message showing the conflicting order name and date range.
- **ngb-datepicker** for date selection (from `@ng-bootstrap/ng-bootstrap`).
- **ng-select** for the status dropdown with color-coded status badges.

### Bonus Features

- **localStorage persistence** — work orders survive page refresh. All creates, edits, and deletes are persisted automatically.
- **Tooltip on bar hover** — shows order name, status, and full date range. Especially useful for narrow bars.
- **Smooth transitions** — slide-in panel animation, hover states, fade-in backdrop.
- **Overlap error detail** — when an overlap is detected, the error message names the conflicting order and its date range so users can adjust quickly.

## Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| **Angular** | 17.3+ | Standalone components, signals, control flow (`@for`, `@if`), effects |
| **@ng-bootstrap/ng-bootstrap** | 16.x | Date picker (`ngbDatepicker`), tooltips (`ngbTooltip`) |
| **@ng-select/ng-select** | 12.x | Status dropdown with custom templates |
| **RxJS** | 7.8 | BehaviorSubject for reactive state management |
| **TypeScript** | 5.4 | Strict mode throughout |
| **SCSS** | — | All styling, including CSS container queries for responsive bars |

## Architecture

### Project Structure

```
src/app/
├── components/
│   ├── timeline/                 # Main timeline container (scroll, layout, today indicator)
│   ├── timeline-header/          # Column headers (dates/weeks/months)
│   ├── timeline-row/             # Single work center row with grid lines
│   ├── work-order-bar/           # Individual order bar (colors, tooltip, action menu)
│   └── work-order-panel/         # Slide-out create/edit form
├── data/
│   └── sample-data.ts            # 5 work centers, 15 work orders (Feb 2025 – Jun 2026)
├── models/
│   ├── timeline.model.ts         # Timescale, TimelineRange, TimelineColumn types
│   ├── work-center.model.ts      # WorkCenterDocument type
│   └── work-order.model.ts       # WorkOrderDocument, WorkOrderStatus types
├── services/
│   ├── work-order.service.ts     # CRUD, overlap detection, localStorage persistence
│   ├── timeline-calc.service.ts  # Date range, column, and position calculations
│   └── ngb-date-string-adapter.ts # Adapter: NgbDateStruct ↔ ISO string
├── app.component.*               # Root layout, controls, panel orchestration
├── app.config.ts
└── app.routes.ts
```

### Key Design Decisions

- **Signals & computed** for reactive state — `range`, `columns`, `todayPercent`, and `totalTimelineWidth` are all computed signals that recalculate when inputs change.
- **Data-driven date range** — the timeline range spans from the earliest to latest work order date (with padding), rather than a fixed window. This ensures all orders are always visible regardless of timescale.
- **Custom NgbDateAdapter** — converts between ISO date strings (`"2025-02-10"`) and `NgbDateStruct` so form controls store plain strings while ngb-datepicker works natively.
- **CSS container queries** — bars that are too narrow (< 100px) automatically hide their text content and show just the colored rectangle.
- **Fixed-position dropdowns** — the three-dot action menu uses `position: fixed` with viewport-relative coordinates so it's never clipped by scroll containers.
- **localStorage with graceful fallback** — data is seeded from sample data on first run, then persisted on every mutation. Storage errors are silently caught.

## Font

**Circular Std** — loaded from the spec URL in `index.html`:

```html
<link rel="stylesheet" href="https://naologic-com-assets.naologic.com/fonts/circular-std/circular-std.css">
```
