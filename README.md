<p align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
        <img src=".github/assets/logo-light.svg" alt="Obelix" width="280">
    </picture>
</p>

<p align="center">
    A Laravel boilerplate for building with AI agents: one solid base, one set of rules, always up to date.
</p>

## What you get

- **A current stack:** Laravel 13, PHP 8.4, Inertia 3, React 19, TypeScript, Tailwind CSS 4, Pest 5 and Vite+.
- **Auth:** registration, password reset, email verification, two-factor authentication and passkeys.
- **Users and roles:** a first-run setup screen creates the super admin; the Users page lists, searches, adds and edits accounts, and roles with their permissions are edited in the app. Nobody can hand out more than they hold.
- **Rules from the first prompt:** [Laravel Boost](https://laravel.com/docs/boost) turns the project rules into instructions and skills for Claude Code, Codex, Amp, Factory and Grok.
- **Your language:** agents reply in the language you write in. Code stays in English.
- **English and Turkish built in:** every string is translatable, the account picks its language, and every page gets its own URL per language (`/dashboard`, `/tr/panel`) with hreflang links on public pages.
- **Clean history:** commits with AI attribution are rejected locally and in CI.

A dashboard theme and a component set are on the way.

## Getting started

You need PHP 8.4, Composer, Node.js 22, npm and Git 2.31 or newer.

```bash
git clone https://github.com/enesthedev/obelix.git my-app
cd my-app
composer setup
composer dev
```

`composer setup` installs dependencies, creates the database, generates the agent files and turns on the Git hook. On the first visit the app opens its setup screen: the account you create there is the super admin.

## Make it yours

Obelix is a template: a project built on it shows its own name and logo, never Obelix's. The brand lives in these places only, so rebranding touches nothing else:

| What                 | Where                                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| Name                 | `APP_NAME` in `.env` and `.env.example`, and the fallbacks in `config/app.php` and `start-app.tsx` |
| Logo mark            | `resources/js/components/app-logo-icon.tsx` (an inline SVG in `currentColor`)                      |
| Favicon and app icon | `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`                          |
| Colours and type     | Tokens in `resources/css/app.css`, described in `DESIGN.md`                                        |
| README logo          | `.github/assets/logo-light.svg`, `.github/assets/logo-dark.svg`                                    |
| Package names        | `name` in `composer.json` and `package.json`                                                       |

Ask your agent to "rebrand to <name>" with your logo SVG; it follows this table.

## Working with agents

| To                         | Do                                                                   |
| -------------------------- | -------------------------------------------------------------------- |
| Change a rule              | Edit `.ai/guidelines`, then run `composer agents`                    |
| Add a skill                | Create `.ai/skills/<name>/SKILL.md`, then run the same command       |
| Finish a piece of work     | Ask your agent to `ship`: checks, commits and a PR text, no push     |
| Work on tasks side by side | `bin/worktree create <branch>`, later `bin/worktree remove <branch>` |
| Check everything           | `composer ci:check`                                                  |

`AGENTS.md` is generated, so don't edit it by hand.

## Staying up to date

Dependabot proposes Composer and npm updates every day. A daily workflow in this repository opens an issue when the official [Laravel React starter kit](https://github.com/laravel/react-starter-kit) changes. Nothing is merged automatically.
