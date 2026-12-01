# Design System — Dracin Prompt Studio

## Visual World & Mode

- **Mode:** Operate (production console for AI dracin creators)
- **Visual World:** NLE Colorist & Production Timeline Console (`seed: db857168`, code-led)
- **Surface Character:** Matte broadcast monitor charcoal with deep well bays, crisp 1px slate dividers, zero decorative gradients, and high-contrast status semantics.

## Color Tokens (`src/styles/tokens.css`)

- **Wells & Console Grounds:**
  - `--bg-well: #090a0d` (prompt bays, monitor frame, scrollbar track)
  - `--bg-console: #111317` (topbar, shot rail, output bay)
  - `--bg-panel: #171a20` (inspector column, cards, form surfaces)
  - `--bg-elevated: #1d2129` (interactive buttons, segmented active state)
  - `--bg-input: #0d0f13` (inputs, textareas, selects)
- **Rules & Borders:**
  - `--border-subtle: #232730`
  - `--border-strong: #323846`
- **Ink Hierarchy:**
  - `--text-primary: #eef0f4`
  - `--text-secondary: #a2aab8`
  - `--text-muted: #788192`
- **Semantic Accents:**
  - `--accent-amber: #e5a93c` (primary action CTA, active tab/shot selection, focus ring)
  - `--status-jade: #2fa883` (copied prompt confirmation & completion bar)
  - `--status-cinnabar: #d94b43` (destructive delete / error banner)
  - Cast Ribbon Palette: `#E5A93C`, `#38BDF8`, `#E85D75`, `#2FA883`, `#A78BFA`, `#FB923C`

## Typography

- **UI & Labels:** `Manrope`, system sans fallback (`14px` base, `1.5` line-height)
- **Code, Shot Codes & Prompt Outputs:** `JetBrains Mono` (`12.5px`, `tabular-nums` on shot numbers, duration, and counters)

## Layout & Responsive Grammar (`src/styles/app.css`)

- **Desktop (`> 1120px`):** Sticky control bar + 3-column studio grid (`276px` shot rail | `minmax(360px, 1.05fr)` shot inspector | `minmax(360px, 1.05fr)` dual prompt output bay).
- **Tablet (`761px – 1120px`):** `240px` shot rail + inspector, with dual prompt bay stacking cleanly beneath.
- **Mobile (`≤ 760px`):** Single-column stacked workspace (`minmax(0, 1fr)`), 2-column top control grid, horizontal scrollable tab bar.

## Interactive States & Motion

- **Focus:** `2px solid #e5a93c` outline with `2px` offset.
- **Transitions:** `150ms cubic-bezier(0.16, 1, 0.3, 1)` on hover/selection; `scaleX` transform on progress bar (no layout-property transitions).
- **Browser Surfaces:** Amber-tinted `::selection`, `caret-color: #e5a93c`, themed dark scrollbars.
