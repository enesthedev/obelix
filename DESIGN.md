# Obelix design

The signed-in app is a calm, compact workspace: white panels on a cool grey canvas, one cobalt accent for what matters, near-black pills for actions. Read this before any UI work. Tokens live in `resources/css/app.css`; change both together.

## Principles

- **Canvas, panel, tile.** Depth comes from three flat layers, not shadows: `bg-canvas` page, `bg-surface` panel with a hairline border, `bg-muted` tile inside a panel.
- **One accent.** `brand` (cobalt) marks the single most important thing in view: the key number, the chart line, focus. Never decorate with it.
- **Dense, not cramped.** 13px body, tight vertical rhythm, full-width pages. Whitespace separates groups, not every element.
- **Numbers are the content.** KPIs are large, tabular and in ink; their labels are small and muted.
- **Motion answers people.** Hover and press respond in 150ms. A page plays one entrance at most. Everything stops under reduced motion.

## Color

| Token                          | Value                                   | Use                                                                 |
| ------------------------------ | --------------------------------------- | ------------------------------------------------------------------- |
| `canvas` / `background`        | `#ECEEF2`                               | Page behind panels                                                  |
| `surface` / `card` / `popover` | `#FFFFFF`                               | Panels, menus, dialogs                                              |
| `muted` / `secondary`          | `#F4F5F7`                               | Tiles inside panels, segmented controls, table header               |
| `accent`                       | `#F0F1F4`                               | Hover and selected background (shadcn's meaning, not a brand color) |
| `foreground` / `primary`       | `#15171C`                               | Text, primary pill button                                           |
| `muted-foreground`             | `#696F7B`                               | Labels, meta, secondary text                                        |
| `border` / `input`             | `#E2E5EA` / `#DCDFE5`                   | Hairlines, inputs                                                   |
| `brand` / `brand-soft`         | `#2C55F5` / `#E9EEFF`                   | Key number, chart, focus ring, selected nav icon                    |
| `positive` / `destructive`     | `#13804B` / `#D23B3B`                   | Deltas and errors only                                              |
| `chart-1…5`                    | brand, light brand, ink, grey, positive | Series in this order                                                |

Never use raw palette (`bg-blue-500`) or hex classes in app code (ADR 0002).

## Type

- **Hanken Grotesk** 400 / 500 / 600, loaded through the Vite font plugin.
- Scale: 12 meta · 13 body · 14 controls and table · 16 panel title · 20 page title · 32–40 KPI.
- Titles 600, body 400, labels 500. Sentence case everywhere; no all-caps labels.
- Numbers use `tabular-nums`. Currency and units are smaller and muted next to the value.

## Shape and space

- Radius: panels `rounded-2xl` (16px), tiles and inputs `rounded-xl`/`rounded-lg`, buttons, badges and segmented controls `rounded-full`.
- Panel padding 16px (`p-4`), gap between panels 12px (`gap-3`), page padding 16px on mobile and 20px from `md`.
- Borders are 1px `border-border`. Shadows only on floating layers (menus, dialogs, tooltips).

## Layout

```
┌────┬──────────────────────────────────────────────┐
│ ◼  │ Page title ▾                   …   user  ▾   │  top bar 56px
│ ⌂  ├──────────────────────────────────────────────┤
│ ▤  │ ┌ panel ───────┐ ┌ panel ──────┐ ┌ panel ──┐ │
│ ◎  │ │              │ │             │ │         │ │
│    │ └──────────────┘ └─────────────┘ └─────────┘ │
│ ⚙  │ ┌ panel ───────┐ ┌ panel (table) ──────────┐ │
│ ⇥  │ └──────────────┘ └─────────────────────────┘ │
└────┴──────────────────────────────────────────────┘
 rail 56px, expands to 240px; a sheet on mobile
```

- App pages are full width on a 12-column grid. Auth and reading pages may be narrow.
- The top bar holds the page title (breadcrumbs when nested) on the left and the user menu on the right.
- The rail shows icons with tooltips; the active item is a `brand-soft` square with a `brand` icon.

## Components

- **Buttons:** pills (the one edit to `components/ui/button.tsx`). `default` is the ink pill; `outline` the quiet alternative; `ghost` for icon buttons in bars. One primary per panel.
- **Panel** (`components/panel.tsx`): `bg-surface rounded-2xl border p-4`, title row 16px/600, optional description and action on the right. One inverted (`bg-primary`) panel per page at most, for guidance.
- **Stat** (`components/stat.tsx`): label (12 muted) above value (ink, tabular) above delta (`positive`/`destructive`).
- **Avatar group** (`components/avatar-group.tsx`): initials with a surface ring, `+n` overflow in an ink circle.
- **Charts:** recharts, styled with token CSS variables (`var(--brand)`, `var(--border)`), one series in `brand` with a soft fade fill, tooltip as a small popover.
- **Table:** 14px rows, muted header, row hover `bg-accent`, status as an outline pill, avatars stacked with a white ring.
- **Segmented control:** `bg-muted rounded-full p-1`, selected segment `bg-surface` with a hairline.
- Every data view has loading (skeleton in the final shape), empty (what to do next) and error states.

## Motion

Built with `motion` (`motion/react`); shared values live in `resources/js/lib/motion.ts`.

- Easing `ease` = `--ease-smooth` (`cubic-bezier(0.22, 1, 0.36, 1)`). 150ms CSS transitions for hover and press; buttons scale to 98% on press.
- **Page change:** every page fades up 8px (`PageTransition` in the app and auth layouts). The rail and top bar stay put.
- **First load of a data page:** panels play `rise` one after another (`stagger`), and rows or tiles inside them follow. Use the variants, not new timings.
- **Numbers:** `useCountUp` animates a value to its target and from the old value when it changes (range switches).
- **Indicators:** selected nav item and segmented controls slide with `layoutId` and the `slide` spring.
- Menus and dialogs keep the tw-animate fade/zoom built into the primitives.
- Reduced motion: `MotionConfig reducedMotion="user"` drops transforms, `useCountUp` jumps, and a global guard in `app.css` shortens CSS transitions.

## Not in this theme

Dark mode (ADR 0002), gradients as decoration, glassmorphism, glow on anything except the main chart line.
