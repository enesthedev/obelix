# 0002: DESIGN.md and tokens are the only design source

Status: Accepted (2026-12-06)

## Context

Agents restyle what they touch: a new raw color here, a different radius there. After a few features the app has no single look, and every redesign means hunting classes across pages.

## Decision

- `DESIGN.md` describes the look; `resources/css/app.css` holds the tokens it names. They change together, in the same commit.
- App code uses tokens only (`bg-surface`, `text-muted-foreground`, `text-brand`), never raw palette (`bg-blue-500`) or hex (`bg-[#2c55f5]`) classes.
- Obelix ships one light theme. Dark mode is not supported.
- Screens reuse `resources/js/components` and `components/ui` before adding new pieces. A new reusable piece is documented in `DESIGN.md` under Components.

## Consequences

- Rebranding a project built on Obelix means editing tokens and `DESIGN.md`, not pages.
- `components/ui` files come from the starter kit; restyle them through tokens. Edit one only when a token can't express the change (the pill buttons are the one such edit) and note it in `DESIGN.md`.

## Enforcement

The agent guidelines require reading `DESIGN.md` before UI work. A test that rejects raw palette and hex classes is planned once the remaining starter pages are converted.
