# Obelix design

The signed-in app is a quiet, editorial admin in the spirit of Ghost's: a white page, a light grey sidebar, hairline cards, near-black text and actions, and one cobalt accent for what matters. Read this before any UI work. Tokens live in `resources/css/app.css`; change both together (ADR 0002).

## Principles

- **Neutral first.** Black, white and greys carry the interface. Color is information, not decoration.
- **One accent.** `brand` (cobalt) marks the selected thing and the main data line: active metric, chart, focus, icon in an active nav row.
- **Pages read top-down.** Every page opens with a large title, then its content in cards. No top bar.
- **Numbers are the content.** Values are large and tabular; their labels are short and muted, trends are a signed percentage with the full sentence on hover.
- **Motion answers people.** Pages fade in, selections slide, numbers count. Nothing moves on its own after that.

## Color

| Token                                         | Value                                   | Use                                          |
| --------------------------------------------- | --------------------------------------- | -------------------------------------------- |
| `background` / `card` / `popover` / `surface` | `#FFFFFF`                               | Page, cards, menus, dialogs                  |
| `sidebar`                                     | `#F9FAFB`                               | Sidebar surface                              |
| `muted` / `secondary` / `accent`              | `#F3F4F6`                               | Tiles, hover and selected rows, empty states |
| `sidebar-accent`                              | `#ECEEF1`                               | Active and hovered sidebar rows              |
| `foreground` / `primary`                      | `#0F1115`                               | Text, primary buttons                        |
| `muted-foreground`                            | `#5B616E`                               | Descriptions, labels, meta                   |
| `border` / `input`                            | `#E5E7EB`                               | Hairlines, inputs                            |
| `brand` / `brand-soft`                        | `#2C55F5` / `#E9EEFF`                   | Selection, chart, focus ring, icon tiles     |
| `positive` / `destructive`                    | `#13804B` / `#D23B3B`                   | Trends and errors only                       |
| `chart-1…5`                                   | brand, light brand, ink, grey, positive | Series in this order                         |

Never use raw palette (`bg-blue-500`) or hex classes in app code.

## Type

- **Inter** 400 / 500 / 600 / 700 through the Vite font plugin.
- Scale: 12 meta · 14 body (default) · 16 card title · 28 page title and KPI values.
- Page titles 700, card titles and values 600, labels 500. Sentence case everywhere; no all-caps labels.
- Numbers use `tabular-nums`.
- Text is translated and Turkish runs about 30% longer than English: no fixed-width labels or buttons, let text wrap or truncate.

## Shape and space

- Cards `rounded-xl` with a 1px border, 20px padding (24px from `md`), `hover:shadow-xs`. Rows and nav items `rounded-md`/`rounded-lg`. Buttons, selects, badges and the search button are pills.
- Page gutter 16px on mobile, 32px from `md`. Gap between cards 16px.
- Shadows only on hover lift and floating layers (menus, dialogs, tooltips).

## Layout

A typical data page (the starter dashboard ships empty):

```
┌──────────────┬─────────────────────────────────────────────┐
│ ◼ Obelix     │ Dashboard                     [Last 30 ▾]   │  page header
│ (⌕ Search ⌘K)│ How your product is doing                   │
│              │ ┌ metrics ────────────────────────────────┐ │
│ ▦ Dashboard  │ │ Revenue │ Subscribers │ Active users    │ │
│              │ │ ~~~~~~~~ chart of the selected metric ~ │ │
│              │ └─────────────────────────────────────────┘ │
│              │ ┌ recent customers ─────────┐ ┌ plans ────┐ │
│              │ └───────────────────────────┘ └───────────┘ │
│ ◯ Name       │                                             │
│   email      │                                             │
└──────────────┴─────────────────────────────────────────────┘
 sidebar 256px, collapses to icons with the button next to the logo, cmd+B or the edge rail; a sheet on mobile
```

- App pages are full width. Forms and reading content inside them may be narrow (`max-w-xl`).
- Sidebar: app name, search, navigation groups from `resources/js/navigation.ts`, and the account menu at the bottom; Settings opens from that menu.

## Components

- **Buttons:** pills (the one edit to `components/ui/button.tsx`). `default` is ink; `outline` the quiet alternative; one primary per card.
- **Search / command palette** (`components/command-palette.tsx`): cmd+K or the sidebar button. Lists everything in `navigation.ts`; add a page there and it is searchable.
- **Page header** (`components/page-header.tsx`): title, description, actions on the right, optional link tabs with a sliding underline (settings uses them).
- **Card** (`components/panel.tsx`, `Panel`): title, description and an optional action in the header.
- **Metrics card:** tabs (`components/ui/tabs.tsx`) of label, value and a change pill: `+12%` on `positive`, `−8%` on `destructive`, muted at 0, judged by whether the change is good (a falling bounce rate is green); the trend sentence is the tab's tooltip. The selected tab gets a cobalt dot and underline and drives one large area chart (`components/analytics-chart.tsx`, with `recharts`).
- **Ranked list:** a card with tabs for related lists and the ranking column's name on the right; rows `h-8`, label left (a country gets its flag), value right, behind them a `bg-muted` bar sized to the row's share of the largest.
- **Table:** muted header, hairline rows, row hover `bg-accent/50`, status as an outline pill.
- **Skeletons:** `skullet` (`Skeleton` with a sample in the final shape, `SkeletonBox` for charts), tokens `--skullet-*` in `app.css`. Every deferred block loads this way, never as a spinner.
- Every data view has loading (skeleton in the final shape), empty (what to do next) and error states.

## Motion

Built with `motion` (`motion/react`); shared values live in `resources/js/lib/motion.ts`.

- Easing `ease` = `--ease-smooth` (`cubic-bezier(0.22, 1, 0.36, 1)`). 150ms CSS transitions for hover and press; buttons scale to 98% on press.
- **Page change:** content fades up 8px (`PageTransition`). Pages in one section (settings) keep their header and only swap the content.
- **First load:** cards play `rise` one after another (`stagger`); rows inside them follow.
- **Selection:** nav rows, page tabs and metric tabs slide with `layoutId` and the `slide` spring.
- Reduced motion: `MotionConfig reducedMotion="user"` drops transforms, and a guard in `app.css` shortens CSS transitions.

## Not in this theme

Dark mode (ADR 0002), gradients as decoration, glassmorphism, a top bar.
