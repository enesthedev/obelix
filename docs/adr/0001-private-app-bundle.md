# 0001: Signed-in pages are never served from public/

Status: Accepted (2026-12-06)

## Context

Inertia ships every React page as JavaScript. With one Vite build, the dashboard, settings and every admin screen land in `public/build`, and anyone can download them without an account: components, routes, props and business rules included.

## Decision

- Two bundles from one codebase:
    - **Public** (`resources/js/app.tsx`): `pages/welcome.tsx` and `pages/auth/**` only, with the auth layout. Built to `public/build`.
    - **Private** (`resources/js/app-private.tsx`): every page and the app shell. Built by `vp build --mode private` to `storage/app/private/_app`, outside the web root.
- Laravel serves the private build at `/_app/{path}` behind `auth` (`PrivateAssetController`), with `Cache-Control: private` so no shared cache keeps it.
- `app.blade.php` and `HandleInertiaRequests::version()` pick the bundle with `App\Support\Vite::buildFor()`. The two sides have different asset versions, so login and logout force a full reload into the other bundle.
- `npm run build` always builds both. Deploys must run it and keep `storage/app/private/_app`.

## Consequences

- A new signed-out page goes in `pages/auth/` (or is added to the public glob in `app.tsx` with a reason). Everything else is private by default.
- Never import the app shell, `layouts/app*`, `layouts/settings` or a signed-in page from `app.tsx` or from anything it imports. Shared UI primitives are fine.
- Private assets pass through PHP. That is fine at boilerplate scale; put a web-server internal redirect (X-Accel-Redirect / X-Sendfile) in front when traffic needs it.
- `composer dev` uses one Vite dev server for every page; the split applies to builds.
- The public CSS is built from every source file, so utility class names (not components or logic) from signed-in pages appear in it.
- SSR is off. If it is turned on it may only render public pages.

## Enforcement

`tests/Feature/PrivateBundleTest.php`, run by `composer ci:check` after `composer setup` builds both bundles:

- guests are redirected from `/_app/*`, signed-in users get it with a private cache header, paths cannot escape the build;
- crossing login returns Inertia's 409 reload;
- guest HTML references only `/build`, signed-in HTML only `/_app`;
- `public/build/manifest.json` contains no page outside `welcome` and `auth/*`.
