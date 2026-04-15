# Obelix

Obelix is a Laravel boilerplate for building products with AI agents: one solid base, one set of rules every agent follows, kept up to date with the official Laravel React starter kit.

These rules win over the generic guidelines below when they conflict.

## Project

- Stack: Laravel 13, PHP 8.4, Fortify, Inertia 3, React 19, TypeScript, Tailwind CSS 4, Wayfinder, Pest 5, Vite+. SQLite by default.
- Commands: `composer setup` installs everything, `composer dev` runs the app, `composer ci:check` is the gate every change must pass, `npm run check:fix` formats the frontend.
- UI: primitives live in `resources/js/components/ui`, app components in `resources/js/components`, shells in `resources/js/layouts`, pages in `resources/js/pages`, design tokens in `resources/css/app.css`.
- Upstream: `.github/starter-kit-upstream` holds the last reviewed starter kit commit. When porting upstream changes, update it in the same commit.
- `vite` is an alias of `vite-plus-core`. Change it only together with `vite-plus`, following the starter kit.

## Branding

- Obelix is a template; the product built on it has its own name and logo. Never hard-code a product name: read `config('app.name')` in PHP and the shared `name` prop in React.
- The brand lives only in: `APP_NAME` (`.env`, `.env.example`, the fallbacks in `config/app.php` and `resources/js/start-app.tsx`), `resources/js/components/app-logo-icon.tsx`, `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, the tokens in `resources/css/app.css` with `DESIGN.md`, `.github/assets/logo-*.svg`, and `name` in `composer.json` and `package.json`. A new logo or name goes there and nowhere else.
- To rebrand, update every place above in one commit, keep the logo an inline SVG in `currentColor`, generate the favicons from the same mark, and replace Obelix's name in `README.md` and `DESIGN.md` headings. Leave the Obelix references in `docs/adr` and the upstream workflow; they describe the template.

## Architecture decisions

- `docs/adr` holds the hard rules. Read the relevant ADR before touching the build, routing, auth or UI foundations. Never work against an accepted ADR; propose a new one instead.
- 0001: signed-in pages are never served from `public/`. Signed-out pages live in `pages/auth/` or `pages/welcome.tsx`; `resources/js/app.tsx` must not import the app shell or a signed-in page.
- 0002: `DESIGN.md` and the tokens in `resources/css/app.css` are the only design source. Tokens only, no raw palette or hex classes, light theme only.
- 0003: third-party keys live in encrypted settings classes (`app/Settings`), never `.env` or page props. Check permissions (`app/Enums/Permission.php`), never role names.
- 0004: no hard-coded UI text: `t()` from `@/lib/i18n` in React, `__()` in PHP, English text as the key, Turkish in `lang/tr.json` (signed-out) or `lang/dashboard/tr.json` (signed-in). Page (GET) routes, public and signed-in, are marked `->translate()` (enesthedev/translated-routes) with URIs in `lang/{locale}/routes.php`; link to them with `route('name')` in PHP and `useLocalizedRoute(...)` in React.
- 0005: the first account is made on the setup screen and is the super admin (`admin`, locked, every permission). Roles are data, edited on the Users page; permissions stay in the enum. Delegation stays within the actor's own permissions (`User::canGrant`, `canAssign`, `canManage`), checked on the server and hidden in the UI.

## Worktrees

- For parallel work run `bin/worktree create <branch> [base]`. It creates `.worktrees/<branch>` with its own dependencies, `.env` and SQLite database. `bin/worktree remove <branch>` removes it and keeps the branch.

## Agent files

- `AGENTS.md` is generated. Edit `.ai/guidelines`, then run `composer agents` (it ignores a local Herd URL so the output matches CI) and commit both.
- Project skills live in `.ai/skills`. The copies in agent directories are generated.

## Language

- Always reply in the language the user writes in, including questions and summaries. Follow them when they switch.
- Write code, comments, file names, commit messages, rules and plans in English.
- Write UI text in the application's locale.

## Scope

- Change exactly what was asked. Never restyle, move, rename or "improve" something next to it. Suggest it instead.
- When asked for a report, options or a plan, deliver that and wait before changing code.
- Finish an approved plan completely. Say plainly what was skipped.

## UI

- Before UI work read `DESIGN.md` if it exists, and use the design skills available to you without being reminded.
- For a new screen or a redesign with no set direction, agree on the direction before building it.
- Reuse existing components and their variants before writing new ones.
- Use design tokens (`bg-background`, `text-muted-foreground`), not raw palette or hex classes.
- App pages sit in a centered column capped at 1230px, like Ghost Admin's dashboard. Auth and reading pages may be narrower.
- Every screen works on mobile and has loading, empty and error states.
- Written content (posts, pages, descriptions) uses the Tiptap editor in `resources/js/components/editor` with `HasRichContent`; follow the `rich-text-editor` skill.

## Verification

- Verify with tests, checks and builds. Visual sign-off belongs to the user.
- Don't open a browser, take screenshots, record videos or start the dev server unless asked.

## Git

- Commit only when asked. Push only when asked.
- Commits are atomic Conventional Commits (`feat:`, `fix:`, `docs:`), each passing the checks.
- No AI attribution in commits, pull requests or comments: no co-author trailers, no "Generated with" lines.

## Dependencies

- Use npm. Don't introduce another lockfile.
- Add UI primitives with `npx shadcn@latest add <name>` (configured in `components.json`; `packageManager` makes it install with npm). Then restyle through tokens, not by editing the file.
- Before hand-writing an integration look for a maintained package, and ask before adding it.
