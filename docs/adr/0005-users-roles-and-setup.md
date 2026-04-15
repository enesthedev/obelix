# 0005: Users and roles are managed in the app, within the manager's own permissions

Status: Accepted (2026-12-13), amends 0003 on roles and the first account

## Context

ADR 0003 fixed two roles in code (`admin` with every permission, `user` with none), and the first account to register became the admin. Products need roles of their own (an editor, a support agent), and someone has to create and look after accounts without a deploy. Handing out access is itself a permission, so it needs a rule that stops anyone from raising themselves.

## Decision

- **First run:** while the install has no accounts, every GET page redirects to the setup screen (`/setup`, `RedirectToSetup`). The account created there is a verified super admin and is signed in. Once any account exists, setup returns 404.
- **Permissions stay in code** (`app/Enums/Permission.php`); **roles become data.** The Users page (`/users`) lists, searches, adds, edits and deletes accounts; the Roles tab (`/users/roles`) adds roles and sets their permissions. Both need `manage-users`. Each account has one role.
- **Built-in roles** (`app/Enums/Role.php`) stay: `admin`, shown as "Super admin", always holds every permission and can't be edited or deleted. `user` is the default for sign-ups; its permissions can change, its name can't, and it can't be deleted. A role someone still holds can't be deleted.
- **Delegation stays within what you hold** (`User::canGrant`, `canAssign`, `canManage`): a super admin hands out everything. Anyone else only ticks permissions they hold, only assigns roles within them, and only edits or deletes accounts within them. Only a super admin makes, edits or deletes a super admin. Permissions they don't hold stay untouched when they save a role. The pages hide what the viewer can't do, and the server refuses it with 403.
- **Guard rails:** nobody deletes their own account from the Users page (Settings does that), and the last super admin keeps the role.
- Checks still go through permissions, as in 0003. The only role name the code reads is `admin`, the locked super admin role.

## Consequences

- Sign-up no longer makes the first account the admin; setup does. Registration after setup always gives the `user` role.
- A new permission is still a case on `Permission` plus a migration; that migration grants it to `admin`. It then shows up in the role editor with its `label()`.
- Accounts made on the Users page start verified: an admin vouches for the address.

## Enforcement

`tests/Feature/SetupTest.php` covers the redirect, the super admin and the 404 after setup. `tests/Feature/UsersTest.php` and `tests/Feature/RolesTest.php` cover the permission, search and paging, the locked role, the last super admin and delegation (nothing above your own permissions, 403 on the server).
