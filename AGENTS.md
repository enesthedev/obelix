<laravel-boost-guidelines>
=== .ai/obelix rules ===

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

=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.4. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `composer show --direct` to list direct dependencies with versions, or `composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain — don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.
- Activate the `deploying-to-cloud` skill whenever deploying to Laravel Cloud, configuring Cloud environments or resources, using the Cloud CLI, or troubleshooting Cloud deployments.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-react-development` when working with Inertia client-side patterns.

# Inertia v3

- Use all Inertia features from v1, v2, and v3. Check the documentation before making changes to ensure the correct approach.
- New v3 features: standalone HTTP requests (`useHttp` hook), optimistic updates with automatic rollback, layout props (`useLayoutProps` hook), instant visits, simplified SSR via `@inertiajs/vite` plugin, custom exception handling for error pages.
- Carried over from v2: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.
- Axios has been removed. Use the built-in XHR client with interceptors, or install Axios separately if needed.
- `Inertia::lazy()` / `LazyProp` has been removed. Use `Inertia::optional()` instead.
- Prop types (`Inertia::optional()`, `Inertia::defer()`, `Inertia::merge()`) work inside nested arrays with dot-notation paths.
- SSR works automatically in Vite dev mode with `@inertiajs/vite` - no separate Node.js server needed during development.
- Event renames: `invalid` is now `httpException`, `exception` is now `networkError`.
- `router.cancel()` replaced by `router.cancelAll()`.
- The `future` configuration namespace has been removed - all v2 future options are now always enabled.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== wayfinder/core rules ===

# Laravel Wayfinder

Use Wayfinder to generate TypeScript functions for Laravel routes. Import from `@/actions/` (controllers) or `@/routes/` (named routes).

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `php artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `php artisan test --compact`.
- Rerun a test after each change to it.
- Run `vendor/bin/pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

=== inertia-react/core rules ===

# Inertia + React

- IMPORTANT: Activate `inertia-react-development` when working with Inertia React client-side patterns.

=== enesthedev/translated-routes/core rules ===

## enesthedev/translated-routes

Localized route URIs for Laravel 12/13 (`/about-us`, `/tr/hakkimizda`) from lang files, with locale detection from the URL, `route()` that follows the current locale, hreflang tags, sitemaps and 301s for renamed URIs. Do not add mcamara/laravel-localization or codezero/laravel-localized-routes next to it.

- Translations live in `lang/{locale}/routes.php` (or one `lang/routes.php` keyed by locale). Key = the route URI as written in the route file, without group prefixes; value = the URI in that locale. Keep `{parameters}` in the value. `*` in a key matches exactly one segment.
- A value may be a list `['current', 'old', ...]`: old URIs 301-redirect to the current one (GET routes only, parameters and query string kept). Use this instead of hand-written redirects when a URI is renamed.
- Mark routes with `->translate()` or wrap them in `Route::translateGroup([...], fn () => ...)`. Inside a `translateGroup`, `->translate()` is redundant (a route is only ever localized once).
- Each route becomes one route per key of `config('translated-routes.supported_locales')`, named `{name}.{locale}` (`about.en`, `about.tr`). The default locale has no URL prefix while `hide_default_locale` is true. The plain name (`about`) no longer exists as a route.
- Generate URLs with `route('about')` (current locale) or `localized_route('about', $params, 'tr')` (a given locale). Do not build `/tr/...` strings by hand.
- The locale comes from the matched route (`App::setLocale` on `RouteMatched`). Do not add locale-detecting middleware for translated routes.
- Group prefixes (`Route::prefix('admin')`) are not translated; only the route's own URI is.
- Put `@hreflang` in the `<head>` of layouts for translated pages; use `TranslatedRoutes::alternates()` for a language switcher.
- Inertia: add the `share-inertia-locale` middleware to the web group; pages get `locale` (`current`, `alternates`) and a once prop `locales` (`default`, `supported`).
- After editing lang route files, run `php artisan translated-routes:validate`; with `route:cache` enabled, re-run `php artisan route:cache`.

</laravel-boost-guidelines>
