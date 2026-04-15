# Obelix design

The signed-in app follows Ghost Admin 5's classic dashboard (light): a white page, a full-height light grey sidebar with a hairline on its right, 32px bold page titles, hairline cards with large bold numbers, Ghost 5's blue-grey ink and greys, and sky blue only for data. Values come from Ghost 5.80's admin CSS (`1rem` there is 10px). Read this before any UI work. Tokens live in `resources/css/app.css`; change both together (ADR 0002).

## Principles

- **Neutral first.** Black, white and a cool grey ramp carry the interface. Every selection (active nav row, tab, metric) is black or grey, never a colour.
- **Colour is data.** `brand` (sky) and the other `chart-*` colours appear only in charts, data bars and map fills. `positive` and `destructive` mark trends and errors.
- **Quiet chrome.** Hairline borders, no shadows on cards, text-only menus and tabs. The page title and the numbers are the loudest things on a page.
- **Numbers are the content.** Values are bold, tight and tabular; labels are short; a trend is an arrow and a percentage in green or red (no badge), the full sentence on hover.
- **Motion answers people.** Selections slide. Nothing moves on its own after that.

## Color

Ink and greys are Ghost 5's (`--black`, `--midgrey`, `--whitegrey`); the tinted fills keep the hue-255 `oklch` ramp.

| Token                                         | Value                                 | Use                                                                        |
| --------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------- |
| `background` / `card` / `popover` / `surface` | `#FFFFFF`                             | Page, cards, menus, dialogs                                                |
| `sidebar`                                     | gray-50 `oklch(99% 0.0004 255)`       | Sidebar                                                                    |
| `muted` / `accent`                            | gray-100 `oklch(97.83% …)`            | Tiles, menu item hover, empty-state discs                                  |
| `secondary` / `sidebar-accent`                | gray-200 `oklch(94.47% …)`            | Active sidebar row                                                         |
| `border` / `border-default` / `input`         | whitegrey `#EBEEF0`                   | Hairlines, card and input borders                                          |
| `row-hover`                                   | `#FAFAFB`                             | Table and list row hover                                                   |
| `chart-grid`                                  | `rgb(200 204 217 / 0.65)`             | Dashed chart gridlines and the chart baseline                              |
| `tab-active`                                  | gray-700 at 10%                       | Active pill tab, secondary button, ghost button hover                      |
| `foreground` / `primary`                      | black `#15171A`                       | Text, primary buttons, every selection                                     |
| `muted-foreground`                            | midgrey `#7C8B9A`                     | Descriptions, labels, meta, chart cursor (Ghost's value; ≈3.5:1, accepted) |
| `ring` / `sidebar-ring`                       | gray-600 `oklch(70.33% …)`            | Focus ring (grey, never coloured)                                          |
| `brand` / `brand-soft`                        | sky `oklch(0.685 0.18 230)` / sky-200 | Main data series, data bars, map fills                                     |
| `positive` / `destructive`                    | green-700 / red-600                   | Trends and errors only                                                     |
| `chart-1…5`                                   | sky, teal, purple, grey, green        | Series in this order; single-series charts and share bars use `chart-1`    |

Never use raw palette (`bg-blue-500`) or hex classes in app code.

## Type

- **Inter** 400 / 500 / 600 through the Vite font plugin. `font-mono` for values in tooltips and ranked lists.
- Body and controls are **13px** (`body` in `app.css`; 1rem stays 16px, so write `text-[13px]`), line height 1.5, letter spacing 0.01em.
- Scale (Ghost 5): 11 column headers and chart dates · 12 tooltip date · 13 body, controls, mini-metric labels · 14 (`text-sm`) table rows, range menu · 15 card titles, tabs, trend · 15.5 KPI labels · 26 mini-metric values · 32 KPI values and the page title.
- Weights: 400 body, 500 labels and controls, 600 card titles, tabs and table names, 700 page title, KPI labels and every large number.
- Sentence case everywhere, with one exception: **table and list column headers** are uppercase 11px, `font-medium tracking-[0.03em] text-muted-foreground`.
- Numbers use `tabular-nums` and `leading-none`; tracking −0.8px at 32px, −0.4px at 26px, −0.3px on bold 15px labels, −0.05em on the page title.
- Text is translated and Turkish runs about 30% longer than English: no fixed-width labels or buttons, let text wrap or truncate.

## Shape and space

- Radius: `sm` 4px (thumbnails), `md` 6px (cards, inputs, nav rows, menus), `lg` 8px (segmented tabs), 9px chart tooltips, `rounded-full` share bars. Menu items and trend badges 3px. Buttons, selects in headers, badges, pill tabs and the search button are pills.
- 4px grid. Controls (button, input, select, nav row, header row) are **32px** high.
- Cards (Ghost's `gh-dashboard-box`): 1px `border-default`, `rounded-md`, padding 28px top and 24px sides and bottom (`px-6 pt-7 pb-6`), no shadow. Gap between cards 24px (`gap-6`).
- Shadows: none on cards, `shadow-sm` search hover, `shadow-md` select content and tooltips, `shadow-lg` dropdown menus and chart tooltips, `shadow-control-outline` the 0.5px hairline of outline buttons (they have no border), `shadow-control-pressed` pressed ghost and secondary buttons.

## Layout

A typical data page (the starter dashboard ships empty):

```
┌──────────────────┬────────────────────────────────────────────────┐
│ ◼ Obelix       ⌕ │  Dashboard                   Last 30 days ⌄    │  32px/700 title, quiet text menu right
│                  │  ┌ KPI card ─────────────────────────────────┐  │
│ ⌂ Dashboard      │  │ Visitors     │ Page views   │ Sessions    │  │  15.5px/700 label
│ ▤ Analytics      │  │ 12,345 ↑4%   │ 40,120 ↑2%   │ 15,002 ↓1%  │  │  32px/700 number, 15px trend
│                  │  └───────────────────────────────────────────┘  │
│ ⚙ Integrations   │  ┌ chart card ───────────────────────────────┐  │
│                  │  │ Visitors ⌄                                │  │  metric menu as the title
│                  │  │ ┊~~~┊~~~┊~~ monotone area, dashed days ┊~~ │  │
│                  │  │ Dec 1                               Dec 28│  │
│                  │  │ Bounce rate │ Avg. engagement │ Online now │  │  mini metrics, 26px, sparkline
│                  │  └───────────────────────────────────────────┘  │
│                  │  ┌ table card ───────────────────────────────┐  │
│                  │  │ Top pages  Top sources                    │  │  text tabs
│ ◯ ⌄          ⚙   │  │ PAGE          VIEWS   SHARE               │  │  uppercase 11px headers, thin bars
│                  │      ← centered column, max 1230px →          │
└──────────────────┴────────────────────────────────────────────────┘
 sidebar: 320px, full height, `bg-sidebar` with a right hairline; collapses to icons with cmd+B or the edge rail (the expand button shows only when collapsed); a sheet on mobile
```

- App pages sit in a **centered column** of Ghost 5's dashboard width: `mx-auto w-full max-w-[1230px]`, gutter 20px, 48px from 800px (Ghost's side padding). Forms and reading content inside may be narrower (`max-w-xl`).
- **Signed-out pages** (`layouts/auth/auth-split-layout.tsx`): from `lg` a `bg-muted` panel with a right hairline takes 5/12 of the width, the app name at its top left and the mark large in its centre; the form column holds the mark and name (phones only) and the language switcher in a top row, then a left-aligned 360px column with the 32px/700 page title, a 14px muted description and the form. Below `lg` the panel goes.
- **Home page** (`pages/welcome.tsx`, the fresh install's page a product replaces): a 64px header with the mark, the name and the language switcher in the 1230px column, then a vertically centred bold title (40px, 56px from `sm`, −0.05em) and `lg` pills: "Register" and an outline "Log in", or "Dashboard" when signed in. Nothing else. The home page is the only place for type above 32px.
- Sidebar (Ghost's classic one): the logo and app name with a search icon on the right; navigation groups from `resources/js/navigation.ts`, separated by 32px of space with no visible group names; at the bottom the avatar with a chevron (the account menu) and a settings gear on the right. Nav rows 36px, 14.5px, 18px icons, `gap-3.5`; text at 80% ink, hover full ink, no row background. The active row is semibold full ink with an ink icon, no background, accent colour or indicator bar.

## Components

- **Buttons** (`components/ui/button.tsx`): 36px pills, 14px, no shadow, no press scale. `default` black and semibold; `outline` no border, only the hairline `shadow-control-outline`; `secondary` `bg-tab-active`; `ghost` hover `bg-tab-active`; `subtle` hover `bg-accent` (for "View all"); `destructive`; `link`. Sizes `sm` 32px (13px), `lg` 44px, `icon` 36px. One primary per card.
- **Badge:** an 18px pill, 11px semibold. `secondary`, `destructive` (tinted red), `success` (tinted `positive`), `outline`.
- **Inputs and selects:** 32px, `rounded-md`, `border-input`, white, no shadow. Focus is a grey ring (`border-ring ring-2 ring-ring/25`). Menus: `rounded-md border-border/60 p-1`, items 13px `rounded-[3px]` with a `bg-muted` hover, labels semibold.
- **Tooltip:** black, `rounded-md`, 11px.
- **Search / command palette** (`components/command-palette.tsx`): cmd+K or the search icon next to the logo. Lists everything in `navigation.ts`; add a page there and it is searchable.
- **Page header** (`components/page-header.tsx`, Ghost's `gh-canvas-header`): 32px vertical padding, a `text-[32px] font-bold leading-[1.3] tracking-[-0.05em]` title, and on the right of the same row a 14px muted meta line or quiet controls. The range menu is text, not a button: `text-sm font-medium` ink with a muted `ChevronDown`, hover muted. Section tabs go in a second, sticky, blurred row: pill links `h-8 px-3 rounded-full text-[13px] font-medium text-muted-foreground`, active `bg-tab-active text-foreground`. Settings uses the same header.
- **Card** (`components/panel.tsx`, `Panel`; `components/ui/card.tsx`): `px-6 pt-7 pb-6`, `rounded-md`, title 15px semibold `leading-none` 20px above the content, description 13px muted.
- **Columns:** cards split into columns with `border-l` hairlines, 24px either side of each line and none at the card's edges; on phones they stack with `border-t` and 16px between.
- **Tabs** (`components/ui/tabs.tsx`): the default is a segmented muted track (`h-8 rounded-lg`) with a white `shadow-md` active segment. List cards use small pill tabs (`h-6 rounded-full px-2 text-xs font-medium`, active `bg-tab-active`).
- **KPI card** (`KpiCard` in `components/metrics-card.tsx`): columns of a `text-[15.5px] font-bold tracking-[-0.3px]` label, 8px, then the value `text-[32px] font-bold tracking-[-0.8px] leading-none` with the change beside it: an `ArrowUp`/`ArrowDown` and the percentage, `text-[15px] font-medium`, `text-positive` or `text-destructive` by whether the change is good news (a falling bounce rate is green), muted when flat, no badge; the trend sentence is its tooltip.
- **Chart card** (`ChartCard`): the title is a metric menu (`text-[15px] font-bold tracking-[-0.3px]` with a muted chevron); under it one 200px chart, then optional mini metrics in columns: a 13px/500 muted label over a `text-[26px] font-bold tracking-[-0.4px]` value with a 40px sparkline on the right.
- **Charts** (`components/analytics-chart.tsx`, `recharts`, Ghost's chart.js options): a monotone line, 2px stroke, a fill fading from 20% to 10%, a dashed (`3 4`) vertical gridline per day and a solid baseline in `chart-grid`, no value axis; the first and last date under the chart at both ends, 11px/500 muted. Cursor: a dashed `3 4` `muted-foreground` line. Tooltip: white, `rounded-[9px] p-3 shadow-lg`, a 12px/500 muted date over a 9px series dot, a 15px bold value and the 14px muted metric name. Sparklines (`spark`) are the line and fill only.
- **Table card** (`components/ranked-table.tsx`, Ghost's dashboard list): text tabs (`text-[15px] font-semibold`, active ink, others muted, 20px apart), then a header row of uppercase 11px labels over a hairline, then rows (`min-h-9 py-1.5`, hover `bg-row-hover`) on a name / value / share grid: the name `text-sm font-semibold` truncated, the value `text-sm font-medium tabular-nums`, the share as a 4px `rounded-full bg-muted` track with a `bg-chart-1` fill and the percentage in 13px muted. A footer link sits under a hairline, 20px below.
- **Table:** no header fill, uppercase 11px column labels, 13px cells `p-2.5`, hairline rows, hover `bg-row-hover`, status as a pill badge. Rows run edge to edge in their card, the first and last cells inset 16px (24px from `sm`), so the hover band meets the card's sides and the footer hairline.
- **Record lists** (`pages/users`, Ghost's member list): no row menus. The whole row opens the record in a right-hand sheet (the name is the button, its `::after` covers the row); a muted chevron shows on hover and focus, the open row stays selected, and a row the viewer can't change shows a 14px lock instead. The sheet: a header with avatar, name and meta over a hairline, the form, then a footer bar with the destructive action as a ghost button on the left and Cancel / Save on the right. Delete always asks in a dialog.
- **Empty states:** centred, `py-20` inside a card: a `size-12 rounded-full bg-muted` disc with a 16px muted icon, a 14px medium title, a 12px muted description, then actions.
- **Skeletons:** `skullet` (`Skeleton` with a sample in the final shape, `SkeletonBox` for charts), tokens `--skullet-*` in `app.css`. Every deferred block loads this way, never as a spinner. `components/ui/skeleton.tsx` is a flat `bg-primary/10` pulse for anything outside skullet.
- Every data view has loading (skeleton in the final shape), empty (what to do next) and error states.

## Long-form content

- **`.rich-text`** (`app.css`) styles written content, in the editor and on the page that shows it alike: 16px body (not the UI's 13px), line height 1.7, 1.25em between blocks; headings 600 with −0.02em tracking at 24 / 20 / 16px (the page title stays the only h1); links underlined in ink; blockquotes muted behind a 2px `border-default` rule; images `rounded-md`, full width or floated at 45% beside the text from `sm`.
- **Full-page editor** (`components/editor/editor-page.tsx`): no app shell. A 56px sticky header with a hairline (back link, save state, language tabs, SEO, actions) inside the 1230px column; the writing sits in a 720px column under it with a 32px/700 title (40px from `sm`). Formatting menus are popovers (`bg-popover`, `rounded-md border shadow-md`, 32px tools); the "+" block button is a 32px outlined circle beside an empty line.

## Motion

Built with `motion` (`motion/react`); shared values live in `resources/js/lib/motion.ts`.

- Easing `ease` = `--ease-smooth` (`cubic-bezier(0.22, 1, 0.36, 1)`). 150ms CSS transitions for hover and press; no scale on press.
- **Page change:** content fades up 8px (`PageTransition`). Pages in one section (settings) keep their header and only swap the content.
- **First load:** cards play `rise` one after another (`stagger`); rows inside them follow.
- **Selection:** nav rows and page tabs slide with `layoutId` and the `slide` spring; card tabs and the metric menu switch instantly, as in Ghost.
- Reduced motion: `MotionConfig reducedMotion="user"` drops transforms, and a guard in `app.css` shortens CSS transitions.

## Not in this theme

Dark mode (ADR 0002), gradients as decoration (the chart's fade is data, not decoration), glassmorphism, a global top bar, colour for selections, Ghost's brand (logo, name, the pink publication accent and the pink-to-purple chart gradient; our series stay `chart-*`).
