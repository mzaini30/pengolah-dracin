# Design System — Dracin Prompt Studio

## Visual World & Mode

- **Mode:** Operate (daylight production console for AI dracin creators)
- **Visual World:** Daylight Studio Paper & Script Supervisor Desk (`seed: db857168`, adapted to light mode per user request)
- **Surface Character:** Warm studio stone and crisp white work panels with hairline stone dividers, zero decorative gradients, and high-contrast ink hierarchy.

## Color Tokens (`src/styles/tokens.css`)

- **Wells & Studio Grounds:**
  - `--bg-well: #ece8df` (prompt code bays, background well, scrollbar track)
  - `--bg-console: #f7f5f0` (topbar, shot sequence rail, bay headers)
  - `--bg-panel: #ffffff` (inspector column, cards, form surfaces)
  - `--bg-elevated: #e7e2d7` (secondary buttons, tab counts, segmented active state)
  - `--bg-input: #ffffff` (inputs, textareas, selects)
- **Rules & Borders:**
  - `--border-subtle: #dad3c5`
  - `--border-strong: #bdb4a2`
- **Ink Hierarchy:**
  - `--text-primary: #181614`
  - `--text-secondary: #433e37`
  - `--text-muted: #655f55`
- **Semantic Accents:**
  - `--accent-amber: #b45309` (primary action CTA, active tab/shot selection, focus ring)
  - `--status-jade: #157a5b` (copied prompt confirmation & completion bar)
  - `--status-cinnabar: #b92b27` (destructive delete / error banner)

## Typography

- **UI & Labels:** `Manrope`, system sans fallback (`14px` base, `1.5` line-height)
- **Code, Shot Codes & Prompt Outputs:** `JetBrains Mono` (`12.5px`, `tabular-nums` on shot numbers, duration, and counters)

## Layout & Responsive Grammar (`src/styles/app.css`)

- **Desktop (`> 1120px`):** Sticky control bar + 3-column studio grid (`276px` shot rail | `minmax(360px, 1.05fr)` shot inspector | `minmax(360px, 1.05fr)` dual prompt output bay).
- **Tablet (`761px – 1120px`):** `240px` shot rail + inspector, with dual prompt bay stacking beneath.
- **Mobile (`≤ 760px`):** Single-column stacked workspace (`minmax(0, 1fr)`), 2-column top control grid, horizontal scrollable tab bar.

## Interactive States & Motion

- **Focus:** `2px solid #b45309` outline with `2px` offset.
- **Transitions:** `150ms cubic-bezier(0.16, 1, 0.3, 1)` on hover/selection; `scaleX` transform on progress bar.
- **Browser Surfaces:** Amber-tinted `::selection`, `caret-color: #b45309`, themed light scrollbars.
