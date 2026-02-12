# Work Order Schedule Timeline

Angular 17+ application implementing an interactive **Work Order Schedule Timeline** for a manufacturing ERP: visualize, create, and edit work orders across work centers with Day/Week/Month zoom, overlap detection, and a create/edit slide-out panel.

## Quick start

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

Build for production:

```bash
npm run build
```

## Approach

- **Standalone components** throughout; **Reactive Forms** for the create/edit panel with required fields and end-date-after-start-date validation.
- **Timeline**: Left column shows work center names (fixed); right area is a horizontally scrollable grid. Header and body share the same scroll so columns stay aligned. Bar positions and the current-day line are computed from the visible date range and zoom level (Day/Week/Month).
- **Overlap**: On create/save, the service checks for overlapping orders on the same work center (excluding the order being edited). If overlap is found, an error message is shown and the panel stays open.
- **Data**: In-memory sample data (5 work centers, 8 work orders) with all four statuses and multiple non-overlapping orders on one center. No backend or persistence by default.

## Libraries

| Library | Purpose |
|--------|--------|
| **Native date inputs** | Start/End date in the panel. For pixel-perfect spec match you can add `@ng-bootstrap/ng-bootstrap` (use a version compatible with your Angular; e.g. Angular 18 for ng-bootstrap 17) and swap to `ngb-datepicker`. |
| **@ng-select/ng-select** | Dropdown for Status in the panel. |
| **Angular 17+** | Standalone components, signals, control flow. |

## Features

- **Timeline grid**: Day / Week / Month timescale; current-day vertical line; row hover highlight.
- **Work order bars**: Name, status badge, three-dot menu (Edit / Delete). Status colors: Open (blue), In Progress (blue–purple), Complete (green), Blocked (orange).
- **Create**: Click empty area on a row → slide-out panel opens with Start date from click, End date = Start + 7 days. Validation and overlap check on Create.
- **Edit**: Three-dot menu → Edit → panel with existing data; Save with same validation and overlap check (excluding current order).
- **Delete**: Three-dot menu → Delete removes the order.

## Project structure

- `src/app/components/` – Timeline, header, row, work-order-bar, work-order-panel.
- `src/app/models/` – Work center and work order document types, timeline types.
- `src/app/services/` – Work order CRUD and overlap check; timeline date range and column/position calculations.
- `src/app/data/` – Sample work centers and work orders.

Font: **Circular Std** (loaded from spec URL in `index.html`). Styles: SCSS.
