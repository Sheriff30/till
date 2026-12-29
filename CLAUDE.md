# Working in this repository

Angular 22 + TypeScript + Supabase. `pnpm check` must pass before anything is finished.

## Where code goes

- `core/`: what the whole app shares and there is one of: session, theme, language, the Supabase client.
- `pages/<name>/`: a page, its parts, and its `<name>.api.ts`. Something moves to `shared/` once two pages need it.
- `ui/`: no words, no routes, no data. Import from `@/ui`, never from a file inside it.
- Only `*.api.ts` files inject `SUPABASE`. They take and return the app's own types, never raw rows, and throw errors.

## State

| What                            | Where                                          |
| ------------------------------- | ---------------------------------------------- |
| What the server knows           | `resource`, in the page                        |
| A list's page, search and order | The address, read as inputs, `injectListState` |
| Who is signed in                | `SessionService`                               |
| Everything else                 | A `signal` in the component                    |

`computed` for what follows from other values, `linkedSignal` for what follows until someone changes it. `effect` only for something outside Angular. No RxJS where a signal does.

## Angular

- Standalone components, `input()`, `output()`, `model()`, `inject()`. No decorators for inputs, no constructors for injection, no NgModules.
- `@if`, `@for` with `track`, `@switch`. No `ngIf`, `ngFor`, `ngClass`.
- `@Service()` for services. What a template reads is `protected`; the rest is `private`.
- Files are named after what they hold, without `.component`. A template over about 40 lines gets its own `.html`.
- Handlers are `handleX`, booleans are `isX` or `hasX`. `type`, not `interface`. No `any`, no `!`.

## Look and words

- Semantic colours only (`bg-surface`, `text-fg-muted`), never a palette step or a hex, so both themes work.
- `start` and `end`, `ps-` and `me-`, never left and right. Arrows get `rtl:-scale-x-100`.
- Every word goes through `t()` and exists in `en.json` and `ar.json`. Counted words take `count` and write their forms with `|` (see `counting.transpiler.ts`).
- What a person typed goes in `<bdi>`; emails and passwords are `dir="ltr"`.
- An icon button has an `aria-label`; an icon beside a word is `aria-hidden`.

## Forms

Signal forms with `submission(…)` from `core/submission.ts`, `app-field` around each `appInput`, and `app-form-error` on top. A problem is a `kind`, and its words are under `errors` in the locale files, so they follow the language. Never lose what was typed.

## Supabase

- The project is shared by several apps: everything of this one is in the `till` schema.
- Guests are real, anonymous users. `fill_demo()` gives each one sample data of their own.
- Every table has Row Level Security and policies in the same migration. The guards are for showing the right page, not for protection.
- Everything in `environments/` is public. The secret (`service_role`) key never comes near this repository.
- Searching, sorting and paging happen in Postgres, and every order ends with the id.

## Tests

Test what a person sees and does, through `renderApp('/address')` with the APIs replaced. Not the names of methods, and no snapshots.
