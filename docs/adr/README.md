# Architecture decisions

Hard rules for Obelix. Every agent and contributor follows the accepted ones. To change one, write a new ADR that supersedes it; never work around an accepted ADR in code.

| ADR                                              | Decision                                                            | Status   |
| ------------------------------------------------ | ------------------------------------------------------------------- | -------- |
| [0001](0001-private-app-bundle.md)               | Signed-in pages are never served from `public/`                     | Accepted |
| [0002](0002-design-source.md)                    | `DESIGN.md` and tokens are the only design source; light theme only | Accepted |
| [0003](0003-integration-keys-and-permissions.md) | Integration keys in encrypted settings; access by permission        | Accepted |
| [0004](0004-every-string-is-translatable.md)     | Every string is translatable; public URLs carry their language      | Accepted |
| [0005](0005-users-roles-and-setup.md)            | Users and roles managed in the app, within your own permissions     | Accepted |

## Format

`NNNN-short-title.md` with: Status, Context, Decision, Consequences, Enforcement. Keep it to one screen. Add the ADR to this table and to the one-line list in `.ai/guidelines/obelix.md`.
