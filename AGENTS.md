## Guides

Read the guide for the files you're editing:

- `packages/opui/components/AGENTS.md`: the Astro, Nunjucks, React, Solid, Svelte and Vue components and their type files.
- `scripts/AGENTS.md`: the example generator, its modules and the test behind each one.
- `src/component-api/AGENTS.md`: the `api.ts` data behind the API tables and anatomy diagrams.
- `src/docs/components/AGENTS.md`: the component docs pages and their examples.

## Workflows

- An example: write the `.astro` file in `src/component-examples/<slug>/`, run `pnpm build-examples`, commit the HTML, Nunjucks, React, Solid, Svelte and Vue files it writes.
- A block: write `src/blocks/<slug>/<Name>.astro` with the components, list it in `src/utils/blocks-data.ts`, run `pnpm build-examples`, commit the HTML, Nunjucks, React, Solid, Svelte and Vue files it writes.
- A component: write the `.astro` file, `types.ts` and `types.astro.ts`, declare a bound value as the `model` in its `api.ts`, then run `pnpm build-components`, which compiles the Nunjucks macro, the React, Solid, Svelte and Vue files and the four framework type files from them (`scripts/build-components.ts`). When it refuses a construct it names it, with a code that `pnpm build-components --explain <code>` explains: support the construct, or list the files in `scripts/hand-written-components.json` with the reason and write them by hand with `/port-component <Name>` (`.claude/skills/port-component/SKILL.md`), which loops on the component tests until the four frameworks render the same markup.

## Fredahead log

- [Fredahead](https://github.com/felix-bohlin/fredahead) is an app built on the 6.0 prereleases, and [its friction log](https://github.com/felix-bohlin/fredahead/blob/main/docs/opui-log.md) records the bugs and gaps it finds in this library, each checked against this source and with a suggested fix. [Issue 443](https://github.com/felix-bohlin/ui/issues/443) lists the open entries. Read a component's entries before changing it, and note in the log when a change here resolves one.

## Characters

- Never write the em dash (U+2014) or the middle dot (U+00B7): `pnpm check-characters` fails on them in every tracked or new text file, and `scripts/check-commits.mjs` in commit messages and pull request titles.

## Colors

- Write every color as `oklch()`, relative colors too (`oklch(from var(--x) l c h / 50%)`): `pnpm check-colors` fails on any other syntax in every tracked or new file, except in comments, tests, `TODO.md`, generated files, released CHANGELOG entries and the `value` of `<input type="color">`.

## Sorting

Sort lists, arrays, query results and data displays in ascending order (lowest to highest, A-Ö, oldest to newest), unless their order carries meaning, such as a visual order, a reading order or a fixed key order.

## Comments

- Never remove comments unless asked to.
- Never add your own comments unless asked to do so. Only retain comments that are already present in the code.

## Typescript

- Prefer inference over explicit types.
- `pnpm lint` fails on `interface` and on annotations a literal already implies. Files that need declaration merging are listed in the `overrides` of `.oxlintrc.json`.
- No `enum`: `erasableSyntaxOnly` in `tsconfig.json` makes `pnpm typecheck` refuse one, and `tests/unit/typescript-config.test.ts` checks the option.

## Dependencies

- Never pin a dependency to an exact version: `tests/unit/dependencies.test.ts` fails on one in a `package.json` or the pnpm catalog.

## Commit messages

- Say what changed, not why.
- `scripts/check-commits.mjs` checks the prefix (`chore`, `docs`, `feat`, `fix`, `refactor` or `revert`), a subject of at most 100 characters and the forbidden characters. It runs as the `commit-msg` hook that `pnpm install` sets up, and on pull requests with their title.

## Changelog and What's new

- Log every user-facing change to the package in `packages/opui/CHANGELOG.md` under the unreleased version heading at the top, `## <version> - Unreleased` (`## 6.0.0 - Unreleased` now, dated by `scripts/release.mjs`), in `Breaking`, `Removed`, `Added`, `Changed` or `Fixed`.
- Entries describe the change since the last release. When you rework something already added or changed in the unreleased version, update that entry instead of adding a `Changed` or `Fixed` one.
- `tests/unit/changelog.test.ts` checks the entries, including that the component an `Added`, `Breaking` or `Changed` entry starts with has a What's new note of that kind, a `Breaking` one a section in `packages/opui/MIGRATING.md`, and that new classes and theme tokens are named. `tests/unit/migrating.test.ts` checks the MIGRATING tables.
- For `Added`, `Breaking` and `Changed` entries, add or update a short note for the component page in `src/utils/whats-new.ts`. It renders the What's new callout on the page (a note that starts with `Breaking:` goes in the Migrating from 5.x callout instead). The sidebar's New badge is off for now; Bring the New badges back with 6.1 in `docs/releases/6.0.0-checklist.md` turns it back on. The components page lists a highlighted page under New components when the version adds the component and its slug is in `added` too, and under Updated components otherwise.
- Key a note by framework (the ids in `src/utils/framework.js`, with `default` for the rest) when the notes differ per framework (classes vs props). A framework without a note gets no callout or badge.
- Link each note to the section on the page that documents the change (`<a href="#line">`). `tests/unit/whats-new.test.ts` and `pnpm check-dist` check the links.
- Keep the notes in sync when a change is reworked, and only remove notes when asked.

## Browser support

- Feature first. The library uses a new HTML or CSS feature as soon as one engine ships it, whichever engine that is, and waits for the others to catch up.
- A failure in one engine never gets a workaround in the component CSS. Mark it as an expected failure with its engine bug, a reason with an `engine` in `REASONS` in `tests/expectations.ts`: `failsIn()` in the test, `failingIn` on a scenario of `tests/e2e/stress-overlays.ts`, or an entry with an `engine` in `EXPECTED` for a check keyed by example. `tests/e2e/engines.spec.ts` fails on an engine bug without a plain-HTML repro. When the browser catches up, the test fails with "expected to fail but passed": remove the entry. When the engine has fixed it in a version newer than the one Playwright runs, give that version as its `fixedIn` and pass `browser.version()` to `failsIn()`: the test expects the failure only in older versions, and `tests/unit/expectations.test.ts` fails once Playwright runs the fixed one.
- In the component CSS, a fallback is fine only when it costs nothing: an `@supports` block that turns a feature on, with the browser default as the fallback, or a declaration that changes no API and does nothing in the engines that have the feature (like the cap in the last-resort `@position-try` options of `popover.css`). Vendor pseudo-elements that are the only way to style a native control (`::-moz-range-track`, `::-webkit-slider-thumb`) aren't workarounds.
- Any other fallback goes in the compat layer: `packages/opui/css/compat/<component>.css`, one `@layer components.compat` block, imported by `css/compat.css` in ascending order. Every rule sits in `@supports not (<feature>)` for a missing feature, or in an engine gate from `ENGINE_GATES` in `packages/opui/scripts/features.mjs` for a browser bug, with its repro in `tests/e2e/engines.spec.ts`, or for a behavior the engine has on purpose, like iOS Safari zooming in on a focused field with text under 16px (`css/compat/field.css`). For an engine the e2e projects don't run (iOS), a bug's entry in `src/upstream/` gives the steps to check it by hand instead, and tracks the compat file. A behavior on purpose gets no entry, since there is nothing to file. List it in the Compat layer section of `src/docs/guide/browser-support.astro`, and update the engine lists in `tests/e2e/compat.spec.ts`. `tests/unit/compat.test.ts` fails once a fallback's feature is Baseline widely available: remove the fallback.
- `css/theme.base.css` and `css/normalize.css` load on every page and have no compat file, so each keeps a `@supports not (<feature>)` fallback next to the rule it completes. `coreFallbacks` in `packages/opui/scripts/features.mjs` finds those blocks, so the Baseline and no-compat bundles drop them like the compat layer's, and `tests/unit/compat.test.ts` holds them to the same rules.

## TODO.md

- Items and notes follow `.claude/skills/audit/findings-format.md`. That includes notes you add later, such as a `Still open:` answer.
- Every open item starts its notes with `Summary:` and `Recommended:`. The `/dev/todo` page shows the summary as the headline and offers the recommendation with an Accept button. `/todo-triage` adds both to items that lack them; never change an item's headline before its file references, the page keys answers on it (correct a stale citation in the closing file references in place).
- `/todo-answers` applies the answers copied from the `/dev/todo` page (`OPUI_TEST_PAGES=1`), which start with "TODO.md with my comments": it adds each answer's `> ` lines under its item, does what they ask, and notes the outcome below them (`Fixed:`, `Removed:`, `Explained:`, `Still open:`).
- `node scripts/todo.mjs` makes the edits with JSON in and out: `add`, `apply-answers`, `list`, `resolve`, `sort` and `triage` (without a command it prints the usage). The skills run it instead of editing items by hand.
- `tests/unit/todo.test.ts` checks the format and lists the items that break it. Older items that break the headline rules are in `tests/unit/todo-allowlist.json`, which only shrinks.

## Release checklists

- `docs/releases/6.0.0.md` holds the manual checks before the release and renders at `/dev/checks`, and `docs/releases/6.0.0-checklist.md` the polish and launch work and renders at `/dev/checklist`, both with the test pages. Items are `- [ ] Headline` with indented notes, and the pages save checks and comments under the headline (`tests/unit/release.test.ts` checks the headlines). `src/utils/release-lists.ts` names the two files and each page's quick replies.
- Every open item starts its notes with a `Summary:` and, when one of its page's quick replies fits, a `Recommended:` note, which the page offers with an Accept button (`tests/unit/release.test.ts`). Write them for a new item and keep them in step when an item moves.
- Text copied from either page starts with "<file> with my comments". Set each pasted item's box in the file as pasted, add its `> ` lines under the item, do what they ask and note the outcome below them, like the `rc.1:` notes in `docs/releases/6.0.0.md`. An item with the note `New item` goes into its section with the notes it needs.
- Start each outcome note with `Done:`, `Fixed:`, `Started:`, `Update:` (or `Update (<date>):`), `Still open:`, `Drafts:`, `Skipped.` or `rc.<n>:`. The pages show an open item whose last note is a `> ` reply as Waiting, one whose last outcome note is `Skipped.` as Skipped, one with other notes after its last reply as Follow-up and one with any other outcome note as In progress (`src/utils/checklist.ts`).

## Testing

- A rule that a script or test enforces is written once, in the check's error message, and the guide keeps one line naming the check. Rules that need judgment stay in prose. `TODO.md` items with a `Replaces:` note name the prose a new check would shrink.
- A test that applies a rule to the repo's own files also feeds the rule a sample it must flag, since a broken rule passes a clean repo too.

### Running

- Run `pnpm check` before finishing a change, and `pnpm check:fast` (everything but the build and the package tests) while iterating. The build ends with `pnpm check-dist`: links, anchors, ids, sitemap, Markdown versions, `llms.txt` and the import map.
- `pnpm test:failed` reruns the unit tests that failed in the last run. Don't use Vitest's `--sinceLastRun` or `--changed`: they follow imports, and most unit tests read the files they check from disk, so an edit to a CSS file or a guide reruns nothing.
- The hooks in `.claude/settings.json` check each file an agent edits and, before a session stops, the files changed since the upstream branch. After editing through the shell, run `node scripts/check-file.mjs <files>`. The `pre-commit` git hook checks the staged files (`scripts/check-staged.mjs`).
- A remote session starts with the branch's last finished CI and Engines runs (`scripts/ci-status.mjs`, from `.claude/hooks/session-start.sh`), and a failed one comes first.
- Run `pnpm test:e2e` when a change affects rendering or behavior. The fixture pages at `/<framework>/test/<component>` only exist with `OPUI_TEST_PAGES=1` (`OPUI_TEST_PAGES=1 pnpm dev`, or `pnpm test:e2e:serve`). With only Chromium installed, pass `--project=light --project=dark`; CI runs the specs without screenshots in Firefox and WebKit too (the `e2e-engines` label on a pull request, `.github/workflows/engines.yml`).
- Before a change to theme tokens, an example theme or component CSS lands, run `node scripts/computed-styles.mjs --ref <base>` with `--expect <theme>` for each theme the change restyles on purpose: it fails on a computed style that changes in any other theme. A change to a theme or to control sizes, fills, colors or text also runs `tests/e2e/themes.spec.ts`, `contrast.spec.ts`, `stress.spec.ts` and `stress-data-display.spec.ts` in Chromium with `--ignore-snapshots`. `docs/releases/theme-fidelity-plan.md` audits every step this way.
- `pnpm test:apps` builds the packed package into Eleventy, Next.js, Nuxt, SvelteKit and the Vite starters (`tests/apps`, `OPUI_APPS=<app>` for one) and runs every example there. CI runs it when the package, the examples, the blocks or `tests/apps` change; run it to debug a red `apps` job, whose name lists its apps.
- `pnpm reference prepare` and `pnpm reference test` run one Playwright suite against a small app written by hand in Astro, Eleventy, SvelteKit, Next, Nuxt and Solid 2 (`tests/reference`, contract in `tests/reference/README.md`). A library bug it hits goes in `tests/reference/spec/known.ts`, never worked around in an app.
- `pnpm test:ts7` type-checks the repo with TypeScript 7 and its Astro, Svelte and Vue content mappers, installed apart in `tests/ts7`, and fails on an error that `tests/ts7/known-errors.json` doesn't list or a listed one that's gone (`scripts/ts7.mjs`). CI runs it as an informational job that doesn't block a merge.

### Generated files

- `pnpm build-components` compiles the components and `pnpm build-examples` the examples and blocks (see `scripts/AGENTS.md`). `pnpm check-ports` and `pnpm check-examples` fail on a stale file, and the post-edit hook rejects an agent edit to a generated one: change the source and rebuild. Commit what they write; CI doesn't.
- In a merge, git keeps our side of a generated file that both sides changed (`merge=regenerate` in `.gitattributes`, the driver in `scripts/merge-generated.mjs` that `pnpm install` registers), and the `post-merge` and `post-commit` git hooks run its generator: commit what it writes.
- `scripts/hand-written-components.json` and `scripts/hand-written-examples.json` list the files written by hand with the reason, and gain an entry only with the `Ledger-Change: intended` trailer.
- The build also regenerates the files in `scripts/generated-files.json`. Commit them; CI commits them on a pull request from this repository and fails elsewhere. `pnpm build-token-export` writes the ones under `browser` in Chromium, and `tests/e2e/token-export.spec.ts` fails when one is stale.

### Expectations, snapshots and ratchets

- NEVER update snapshots to make a failing test pass unless the change is intended, and say so in the commit message when you do. Re-record intended parity drift with `pnpm test:record-drift` and axe violations with `pnpm test:e2e:record-a11y`.
- Every other expected failure or difference lives in `tests/expectations.ts`: a reason written once (in `REASONS`, an engine bug with its `engine` and its repro in `tests/e2e/engines.spec.ts`) and an entry in `EXPECTED`. `expectStill()` fails once the difference no longer happens: remove the entry.
- Allowlists and ledgers only shrink: `scripts/ledgers.ts` lists them, a test that finds an entry no longer needed fails through its `stale`, and `scripts/check-ratchets.mjs` (the `history` CI job) fails when one gains an entry, including `tests/e2e/a11y-known-violations.json` and the parity `.diff` files, and when a theme token count per tier in `src/tokens/tier-counts.json` (written by `pnpm build-tokens`) grows without the `Ledger-Change: intended` trailer.
- Visual baselines are only generated in CI: add the `update-snapshots` label to a pull request. Never commit screenshots generated locally.
- `tests/unit/released-tokens.json` and `tests/unit/released-api.json` hold the theme tokens, props and classes of the last published version. One that disappears fails until a `Breaking` or `Removed` entry names it. Regenerate them after a release (`RELEASING.md`).

### Helpers

- A test that reads an example's markup goes through `tests/unit/example-markup.ts` (`astroMarkup`, `htmlMarkup`), never a regex over the source.
- A test that renders a component in several frameworks goes through `tests/unit/renderers.ts`, so a new framework is added in one place.
- A test that loads a page in `tests/e2e` calls `instantScrolling()` (`tests/e2e/fixtures.ts`). The e2e browsers are offline but for localhost.
- An e2e test that raises its own time limit is listed in `tests/e2e/raised-timeouts.json` (`tests/unit/e2e-specs.test.ts`).
- `tests/unit/tooling-bugs.test.ts` reproduces every dependency bug a script or component works around, and fails when an update fixes one: remove the workaround it names.
- `src/upstream/` has a report for every engine and dependency bug the repo works around or waits on, with its test case in `src/upstream/cases/<id>/` and, when the repo has a fix to send, its `pullRequest` with the patch in `src/upstream/patches/<id>.patch` and the description in `src/upstream/patches/<id>.md`, and `/dev/upstream` renders each as the fields of its tracker's form in `src/upstream/forms.ts`, with a link that fills in what it can. Text copied from that page starts with "src/upstream/ with my reports" and says what to change in each entry. A bug that needs no change here gets an entry there, not a `TODO.md` item. `tests/unit/upstream.test.ts` keeps it in step with `tests/expectations.ts`, `tests/unit/tooling-bugs.test.ts`, the engine gates of the compat layer and `TODO.md`.

### Pages

- The dev pages live under `src/pages/dev/` and are listed at `/dev/`. `src/pages/[...legacy].astro` redirects their old paths, which `TODO.md` headlines still name.
- Stress test pages are HTML files in `src/stress-tests/`, rendered at `/dev/tests/<name>/`. Every `<section class="stress" data-example="Name">` gets a visual snapshot and an axe check, and the controls in a `[data-size]` row share one size. Add a file to stress test something new.
- Example themes live in `packages/opui/themes/`; `tests/e2e/themes.spec.ts` opens every stress page with each. A new theme needs CI baselines.
- `scripts/build-icons.mjs` builds the icon tokens, the stylesheets in `packages/opui/icons/` and the stress page sample icons from each library in `src/utils/icon-libraries.ts`, and writes the icon tokens into `theme.base.css` and the example themes. A stress page icon needs a `data-icon` from `SAMPLE_ICONS`.

### What the other checks cover

Each fails with a message that says what to do. Read the test when one fails.

- Repo: `tests/unit/instructions.test.ts` (paths, links and lines a guide cites), `tests/unit/scripts.test.ts` (every script has a test, else `tests/unit/untested-scripts.json`), `tests/unit/framework-coverage.test.ts` (every framework in `src/utils/framework.js` is wired up everywhere), `pnpm check-unused` (Knip, `knip.json`), `pnpm sort-css:check` (`pnpm sort-css` fixes it), `pnpm check-css-vars` (component CSS reads only `--ui-*` and `--_*`, else `scripts/css-vars-allowlist.json`).
- Components: `tests/unit/component-contract.test.ts` (every framework renders Astro's markup for every prop value), `tests/unit/nunjucks.test.ts` and `tests/unit/nunjucks-values.test.ts` (the macros, `node scripts/component-nunjucks.ts --print <Name>`), `tests/unit/component-types.test.ts` (the compiled type files), `tests/unit/component-formatting.test.ts` (output independent of formatting), `tests/unit/component-diagnostics.test.ts` (every refusal has a code, `pnpm build-components --explain <code>`), `tests/unit/react-context.test.ts` (stable context values), `tests/unit/framework-diagnostics.test.ts` and `tests/unit/solid-diagnostics.test.ts` (no framework warnings), `tests/unit/naming.test.ts` (the naming model in `packages/opui/components/AGENTS.md`), `pnpm test` (the `[component-api]` problems).
- Examples: `tests/unit/parity.test.ts` (one markup snapshot per example in `tests/unit/__snapshots__/`, accepted drift as a `.diff` per framework), `tests/unit/example-copy.test.ts` (placeholder copy) and `tests/unit/example-coverage.test.ts` (every prop and enum value of an `api.ts` in an example on its page), each with an allowlist that only shrinks, and `tests/unit/app-coverage.test.ts` (every component imported by an example).
- Package checks shipped as `npx opui-css check`: `tests/unit/field-wiring.test.ts` (field ids and labels in every HTML example and block), `tests/unit/needed-modules.test.ts` (the scripts HTML needs, against the scripts' own selectors) and `tests/unit/theme-check.test.ts` and `tests/unit/theme-tokens.test.ts` (the theme rules of `packages/opui/bin/theme-rules.mjs` on the samples each must flag and keep, every value a Theme builder control writes and every example theme; section 9 of `packages/opui/components/AGENTS.md` lists the rules).
- Browser: `tests/e2e/example-text.spec.ts` (same text and accessibility tree in every framework), `example-state.spec.ts` (same form state), `hydration.spec.ts` (hydration claims the server markup), `models.spec.ts` (state after the first render, on `src/fixtures/models.*`), `updates.spec.ts` (prop updates match a fresh render), `native.spec.ts` (controls changed before hydration, `tests/apps/native/`), `example-display.spec.ts` (the display model in `scripts/example-display.ts`), `icons.spec.ts` (every icon library), `a11y.spec.ts` and `contrast.spec.ts`.
