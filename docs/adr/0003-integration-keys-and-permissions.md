# 0003: Integration keys live in encrypted settings, access goes through permissions

Status: Accepted (2026-12-10), amended by [0005](0005-users-roles-and-setup.md): roles are edited in the app and the first account is made on the setup screen

## Context

Third-party keys (Google Analytics first) used to live in `.env`, so changing one meant a deploy and anyone with server access could read it. Registration is open, so "signed in" is not enough to touch keys or see business figures.

## Decision

- An integration's keys live in a settings class (`app/Settings`, spatie/laravel-settings) and are edited on the Integrations page. Secrets are marked `#[ShouldBeEncrypted]`, so they are encrypted with `APP_KEY`.
- A secret never reaches the browser: pages get only whether one is saved. Logs get Google-style status and message, never a request.
- Access is checked by permission (`app/Enums/Permission.php`), never by role name: routes use `can:<permission>`, code uses `$user->can(Permission::X)`, the frontend reads `auth.permissions`. Roles (`app/Enums/Role.php`) only group permissions. A migration creates both; `admin` has every permission, `user` none. The first account to register becomes the admin.
- A page that needs an integration exists only once it is connected: 404 otherwise, and its nav item carries `feature` so it is hidden.

## Consequences

- Changing `APP_KEY` makes saved secrets unreadable; they have to be entered again.
- A new integration adds a settings class with its settings migration, a card on the Integrations page, and, if it gates a page, a `features` flag in `HandleInertiaRequests`.
- A new permission is a case on `Permission` plus a migration that grants it to roles.

## Enforcement

`tests/Feature/IntegrationsTest.php` checks that the key is stored encrypted, never sent to the page, and that users without the permission get 403. `tests/Feature/AnalyticsTest.php` checks the permission and the 404 before connecting.
