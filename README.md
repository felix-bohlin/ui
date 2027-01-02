# Open Props UI

Design system. Components. Modern HTML & CSS.

## Usage

Install `opui-css` from npm, or link `dist/opui.css` from a CDN, and follow [Getting started](https://opui.dev/html/guide/getting-started/). The [package README](packages/opui/README.md) covers the install, the Astro, Nunjucks, React, Solid, Svelte and Vue entry points, the example themes and the agent skill.

### AI assistants

- [llms.txt](https://opui.dev/llms.txt) indexes the docs. Every page also has a Markdown version, e.g. [/html/components/button.md](https://opui.dev/html/components/button.md).
- `opui-css` ships an agent skill in `skills/opui`, and `npx opui-css skill` copies it into a project. See the [package README](packages/opui/README.md#ai-assistants).

---

## Maintainers

### Project Structure

The project is managed as a monorepo with two main parts:

- **The Library (`packages/opui`)**: Contains the framework-agnostic core of the library. It is managed as a standalone workspace package named `opui-css`.
  - `astro/`: Public entry point and barrel exports for Astro-based projects.
  - `bin/`: The `opui-css` command, which copies the agent skill into a project.
  - `components/`: UI components organized by folder. Each folder contains the Astro, Nunjucks, React, Solid, Svelte and Vue templates (e.g., `Button.astro`, `Button.njk`, `Button.react.tsx`, `Button.solid.tsx`, `Button.svelte`, `Button.vue`) and their types. `pnpm build-components` compiles the Nunjucks, React, Solid, Svelte and Vue files and the type files from the Astro file, `types.ts` and `types.astro.ts`.
  - `css/`: Every source stylesheet: the layer order, the theme and palette, the reset, the component styles and their browser fallbacks, the utility classes, the Open Props entry and the entry-point imports.
  - `elements/`: The scripts of the components that need one: a custom element each, and helpers such as the indeterminate checkbox and closing on navigation.
  - `react/`: Public entry point and barrel exports for React-based projects.
  - `scripts/`: The build that writes the pre-bundled CSS and the compiled React, Solid, Svelte and Vue entry points to `dist/`.
  - `skills/`: The agent skill shipped with the package. `skills/opui/references` is generated.
  - `solid/`: Public entry point and barrel exports for Solid-based projects.
  - `svelte/`: Public entry point and barrel exports for Svelte-based projects.
  - `themes/`: The example themes.
  - `vue/`: Public entry point and barrel exports for Vue-based projects.
- **The Documentation Site (`src/`)**: The Astro site.
  - `src/component-api/`: API table data for each component (`api.ts`).
  - `src/component-examples/`: One example per framework (`.astro`, `.html`, `.react.tsx`, `.solid.tsx`, `.svelte`, `.vue`), shown on the docs pages and used by the parity tests.
  - `src/components/`, `src/layouts/`: Docs site components and page layouts.
  - `src/docs/`: Page content for the blog, components and guide sections.
  - `src/integrations/`: Build integrations, such as the Markdown export and `llms.txt`.
  - `src/pages/`: Routes. Most of them render a page from `src/docs/` for each framework.
  - `src/stress-tests/`: Pages that combine many components, rendered at `/dev/tests/<name>/`.
  - `src/utils/`: Shared helpers and data, such as framework routing and What's new notes.
- **Scripts (`scripts/`)**: Checks and generators. `pnpm check` runs the CSS order, component and custom property checks, and `pnpm build` compiles the components and the examples, writes the search index and the example theme list in `packages/opui/README.md` (`scripts/build-readme.mjs`), builds the site and the agent skill, and checks the links in `dist`.
- **Tests (`tests/`)**: Unit and parity tests in `tests/unit`, Playwright visual, accessibility and interaction tests in `tests/e2e`, and the packed tarball in consumer projects in `tests/package`.

### Development

The first ten minutes:

1. Install Node 26.10 (`.nvmrc`, so `nvm use` picks it), pnpm 12 (`corepack enable`) and Git LFS (`brew install git-lfs` or `apt install git-lfs`, then `git lfs install`). `pnpm install` refuses an older Node (`engineStrict` in `pnpm-workspace.yaml`), and Claude Code cloud sessions fetch the `.nvmrc` version in `.claude/hooks/session-start.sh`.
2. `pnpm install`. It also sets `.githooks` as the hooks directory.
3. `pnpm dev` serves the docs at http://localhost:4321/, with the dev pages (TODO, the release checklists, the stress tests and the share image) listed at `/dev/`.
4. `pnpm check:fast` before a commit, `pnpm check` before a pull request.
5. `pnpm exec playwright install chromium`, then `pnpm test:e2e --project=light --project=dark` when a change affects rendering or behavior.

Run `pnpm check` before you commit. `pnpm check:fast` skips the build and runs the other checks side by side. The `pre-commit` hook in `.githooks` runs the character, color and declaration order checks, oxfmt, oxlint and Stylelint on the staged files, as they are in the working tree, and the `TODO.md` and guide tests when those are staged (`scripts/check-staged.mjs`); `git commit --no-verify` skips it.

Only the fixture pages at `/<framework>/test/<component>` need `OPUI_TEST_PAGES=1` (`OPUI_TEST_PAGES=1 pnpm dev`, or `pnpm test:e2e:serve`). `pnpm check` sets it, so it builds and checks them as CI does. The other dev pages under `/dev/` also render in `pnpm dev`, and their old paths (`/todo/`, `/checks/`, `/checklist/`, `/tests/<name>/` and `/share-image/`) redirect there with the query kept.

`pnpm test:e2e` needs Playwright's Chromium, Firefox and WebKit. Install them once with `pnpm exec playwright install chromium firefox webkit`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use another Chromium. With Chromium only, pass `--project=light --project=dark`. CI runs the `mcr.microsoft.com/playwright` image. Visual baselines are only generated in CI: add the `update-snapshots` label to the PR for new or changed screenshots. The run lists the images it added, changed and removed in a comment on the PR (one comment, updated by each run): open them before merging. Until then, a new component's visual test fails locally. The baselines are in Git LFS, so the visual tests need `git lfs pull` first (see [Visual baselines in Git LFS](#visual-baselines-in-git-lfs)). A failed e2e job uploads `playwright-report-<shard>` with the errors and, for a visual test, the expected, actual and diff images. It then runs up to 20 of the failed tests again to record their traces, and uploads those as `playwright-traces-<shard>`: recording every test would slow them all down. The job stays failed when a test passes the second time. Download and unpack either one, then `pnpm exec playwright show-report playwright-report` opens it.

Record intended parity drift with `pnpm test:record-drift` and known accessibility violations with `pnpm test:e2e:record-a11y`. The `history` CI job fails on a pull request that adds to either unless one of its commits has the trailer `Ledger-Change: intended` (`scripts/check-ratchets.mjs`).

`pnpm test:package` (part of `pnpm check`) runs `npm pack` in `packages/opui`, checks what the tarball ships, the layer order at the top of `dist/opui.css`, that `dist/op.css` has no palette and that every `opui-css/...` import in the package README resolves in the tarball, then copies each fixture in `tests/package/fixtures/` (Astro, React, Solid, Svelte, Vue) to a temporary folder, unpacks the tarball into its `node_modules/opui-css` and runs the framework's type checker (`astro check`, `tsc`, `svelte-check`, `vue-tsc`) and its build, and for Solid also a server render that checks the hydration keys. The React fixture also builds with the `vite.config` setting in the package README's Builds that rewrite `light-dark()` section, which has to keep `light-dark()` while the default build rewrites it. The fixtures are workspace packages, so `pnpm install` installs their dependencies and the test runs without network access. To try a fixture by hand against the workspace package, run `pnpm --dir tests/package/fixtures/react exec vite build` (or `astro check`, `svelte-check`, `vue-tsc --noEmit`).

`pnpm test:apps` checks the package in real apps: Next.js, Nuxt and SvelteKit, and the Vite starters for React, Solid, Svelte and Vue. `tests/apps` is its own pnpm workspace with its own lockfile, so the root install never downloads the frameworks. `tests/apps/prepare.ts` packs `packages/opui` with `pnpm pack` (or fetches a published version with `OPUI_VERSION=<version>`), installs the apps, unpacks the tarball into each app's `node_modules/opui-css`, copies every React, Solid, Svelte or Vue example from `src/component-examples` into it with one route per component, then type-checks and builds each app. It builds Next.js and Nuxt once more with the settings in the package README's Builds that rewrite `light-dark()` section, and `tests/apps/apps.spec.ts` fails when those settings stop keeping `light-dark()` or the default build stops rewriting it. `tests/apps/apps.spec.ts` then opens every route in Chromium and fails when the server HTML misses an example, the page logs an error or warning (hydration mismatches included), an `opui-*` element stays undefined, the CSS doesn't load, a bound example stops answering input or a client-side navigation breaks. Scenarios also change form controls while the app's scripts are held back and expect hydration to keep them, load every `opui-css/elements/*.js` before React hydrates (`/elements-first/<component>` in Next.js), come back to a page the browser restores, reset a form after hydration, and run React's StrictMode on the Vite dev server (`vite-react-dev`). A message the apps can't avoid yet goes in `tests/expectations.ts` as an `apps` entry with its `TODO.md` item, and the test fails once it stops appearing. `OPUI_APPS=nuxt,next` limits a run to some apps. `tests/unit/app-coverage.test.ts` (in `pnpm check`) fails when no example imports a component, so the apps render every component. CI runs the app tests in two `apps` jobs, half of the apps each, on pull requests and pushes to `main` that change `packages/opui`, the examples or `tests/apps`, and the Publish workflow runs them before it publishes a version and again against the version on npm afterwards.

`pnpm reference test` checks the package in one realistic app, written by hand in Astro, Eleventy, SvelteKit, Next, Nuxt and Solid 2: a feed, chat, photos, a profile and settings with dummy data, where the components meet each other, the router and a second theme. Run `pnpm reference prepare` first to pack the package and build the apps, and `pnpm reference dev` to click around in them. `tests/reference/README.md` has the details.

CI splits `pnpm check` in two jobs that run side by side: `check` runs `pnpm check:fast`, and `check-build` runs `pnpm build` and `pnpm test:package`. It builds the docs site with `OPUI_TEST_PAGES=1` twice. The `build` job builds `dist-test` without the Markdown copies of the pages (`OPUI_SKIP_MARKDOWN=1`), which the Chromium e2e jobs download and serve with `E2E_PREBUILT=1`, so they don't wait for `check-build`. The `check-build` job builds and checks `dist`, and pull request previews deploy that one, from a push to the pull request and from a run started on its branch, like the one CI starts after it commits regenerated files or new screenshots. The Chromium projects (`light` and `dark`) run on every push in eight shards. The `build` job splits the tests with `scripts/e2e-shards.mjs`, by the times the last green run saved in the Actions cache, or evenly by count when there are none. `e2e` sums the shards up, fails when a test ran in no shard or in more than one, and saves the new times. The `firefox` and `webkit` projects run in the `Engines` workflow (`.github/workflows/engines.yml`), in two shards each, on `main` and on pull requests with the `e2e-engines` label (adding the label runs them on the current commit, or run the `Engines` workflow on the branch from the Actions tab), since they catch engine bugs rather than regressions in the change, and they get one retry. It builds `dist-test` itself with `pnpm test:e2e:build`, so it doesn't wait for `check-build`. A new push, or a commit CI pushes, cancels the whole `CI` run still going on the same branch. On `main` it only cancels the `e2e` shards. It doesn't cancel the `Engines` run: that one finishes, and the newest push waits for it, since GitHub keeps one waiting run per branch and drops the older ones. On `main`, the `build-production` job builds the site without the test pages (the `dist-production` artifact), and the `deploy` job deploys that build to production once `apps`, `check`, `check-build`, `e2e` and `reference` have passed. The `newest` job skips the deploy when `main` has moved on, so an older run never replaces a newer site.

### Pull requests

One topic per pull request, so it can be reviewed, reverted and logged on its own. A change to a component is one topic: the component in every framework, its CSS, its `api.ts`, the docs page, the examples, the CHANGELOG entry and the What's new note go in together, and a fix you find on the way gets its own pull request. A release is its own pull request too, with the version bump, the CHANGELOG and the release checks in `docs/releases/`, and no features or fixes.

### Dependencies

`.github/dependabot.yml` opens pull requests on Mondays: one for the minor and patch updates of the npm packages in every workspace manifest, one per major update, and one for the GitHub Actions. Their commits and titles start with `chore:`, as `scripts/check-commits.mjs` requires. `@playwright/test` is left out: bump it by hand together with the `mcr.microsoft.com/playwright` image in the workflows, which `tests/unit/playwright.test.ts` keeps equal. A Dependabot pull request gets a read-only token and no secrets, so CI checks the regenerated files instead of committing them and skips the preview deploy. The app tests in `tests/apps` get one pull request a week with every update, majors included, and `.github/workflows/dependabot-automerge.yml` merges it once the checks pass, so it only needs a look when a new framework version breaks the package.

### Visual baselines in Git LFS

`tests/e2e/__screenshots__` holds about 1600 PNGs (90MB), and the `update-snapshots` workflow rewrites them all. `.gitattributes` stores them in Git LFS, so the history only gets small pointer files, and a refresh only uploads the images whose content changed.

- Install Git LFS once to push, and to see or compare the baselines: `brew install git-lfs` or `apt install git-lfs`, then `git lfs install`. Clones and pulls then download the baselines they check out, and `git lfs pull` downloads them in a clone made before. `.githooks`, the hooks directory `pnpm install` sets, holds the hooks `git lfs install` writes: `pre-push` uploads the LFS objects of the commits you push, and stops the push when git-lfs is missing. Without Git LFS, or with `GIT_LFS_SKIP_SMUDGE=1`, the files stay pointers: only the visual tests (`visual.spec.ts`, `themes.spec.ts`) read the images, so every other check still works. `git lfs pull --include "tests/e2e/__screenshots__/light/button-*"` downloads a few. Claude Code cloud sessions set `GIT_LFS_SKIP_SMUDGE=1` in `.claude/hooks/session-start.sh`.
- In CI, the `e2e` shards install git-lfs in the Playwright container (`.github/install-git-lfs.sh`, which holds the version and its checksum), restore `.git/lfs/objects` from the Actions cache (keyed on the object ids of the checked-out baselines, or the newest cache when they changed), `git lfs pull` the missing ones and save the cache before the tests run, so a run only spends LFS bandwidth on new images. `update-snapshots` restores the same cache and pulls them too. No other job downloads them: `check`, `check-build`, `history`, `deploy` (the Netlify deploy of the `dist-production` that `build-production` builds) and the release workflows work with the pointers.
- `update-snapshots` cancels the CI runs on the branch, since their visual tests compare against the baselines it replaces, and runs CI again when it's done. It installs git-lfs too, pulls the baselines and keeps a copy, deletes every baseline and re-records them with each spec that calls `toHaveScreenshot`. Curves and dithered fills render a few pixels differently from run to run, so `node scripts/baseline-changes.mjs restore` then puts back each changed baseline whose new image passes against the old one with the thresholds in `playwright.config.ts`, read with Playwright's own comparator: the commit only holds the added and removed images and the ones a visual test would fail on, as pointers. `git lfs fsck --pointers` fails the run before the push if one is a plain PNG, and the push uploads the new objects with `GITHUB_TOKEN`. LFS storage and bandwidth count against the repository owner's GitHub quota.
- `scripts/baseline-changes.mjs` records the sha256 of every baseline before and after the run (a pointer's object id is the sha256 of its image, so plain PNGs and pointers compare alike). The commit subject counts the added, changed and removed images, and the run summary and the PR comment list them per project, linked to the bot commit (removed ones to the commit before it). The comment stops at 60000 characters and links the summary for the rest. A PR from a fork gets a read-only token, so the run fails with a note instead: push the branch to this repository first.
- The first `update-snapshots` run after `.gitattributes` gained the rule converts the baselines that are still plain PNGs in git, so its commit changes every file. Until then, git-lfs warns that they "should have been pointers", and `git status` can list some as modified. Leave them out of commits (`git commit -a` would convert them, and the `screenshots` job fails on baselines the bot didn't commit). `git -c filter.lfs.required=false -c filter.lfs.process= -c filter.lfs.clean= -c filter.lfs.smudge= update-index -q --really-refresh` clears the list.
- The PNGs committed before the move stay in the history. Only rewriting the history with `git lfs migrate` would drop them.

### Releasing

[RELEASING.md](RELEASING.md) has the steps. The `Release` workflow, run from the Actions tab with the version, runs `node scripts/release.mjs <version>`: it dates the CHANGELOG, bumps `packages/opui/package.json`, runs `pnpm check`, opens the pull request `chore: release <version>` from `release/<version>` and runs CI on it. Merging the pull request tags the release commit (`release.yml`), which runs the `Publish` workflow to publish the tag to npm with provenance and calls the `After release` workflow to open a pull request that regenerates the guards in `tests/unit/released-*.json`. A release candidate (`6.0.0-rc.1`) goes to the `next` dist-tag and leaves the CHANGELOG undated. Both pull request workflows need "Allow GitHub Actions to create and approve pull requests" in the repository settings, and `Publish` needs the trusted publisher on npmjs.com. The one-off checks of a major release live in `docs/releases/`.

### Adding New Components

1. Create a folder in `packages/opui/components/[ComponentName]` with `[ComponentName].astro`, `types.ts` and `types.astro.ts`, then run `pnpm build-components`, which compiles the Nunjucks, React, Solid, Svelte and Vue files and the type files (see `packages/opui/components/AGENTS.md`).
2. Export the component and its `Props` type from the five barrels, `packages/opui/{astro,react,solid,svelte,vue}/index.ts`, sorted.
3. Add the CSS in `packages/opui/css/components/[component-name].css` and list it in `packages/opui/css/components.css`.
4. Add the docs page `src/docs/components/[component-name].astro`, the `.astro` examples in `src/component-examples/[component-name]/` (`pnpm build-examples` writes the HTML, Nunjucks, React, Solid, Svelte and Vue files), the API data in `src/component-api/[component-name]/api.ts` and the `--_` custom properties in `src/component-api/custom-properties/[component-name].ts` (see `src/docs/components/AGENTS.md` and `src/component-api/AGENTS.md`).
5. Run `pnpm check` (it writes the new parity snapshots) and `pnpm test:e2e`, and commit the snapshots.
6. Add the CHANGELOG entry and the What's new note (see `AGENTS.md`), a spec entry for new tokens in `src/tokens/sections/`, and the component to a stress page in `src/stress-tests/`.
7. Commit the files `pnpm build` regenerates, listed in `scripts/generated-files.json`. When they're stale on a pull request from this repository, CI commits them to the branch and runs again; on `main` and on forks it fails. New screenshots come from CI: add the `update-snapshots` label.

### Agent skill

`packages/opui/skills/opui/references` is generated: one file per component page from its `api.ts` data, custom properties and first example, and the guides from the docs build. `pnpm build` (and so `pnpm check`) regenerates it. When the committed references are stale, CI commits them to a pull request from this repository and fails on `main` and on forks. To regenerate it from an existing build:

```bash
pnpm build-skill
```
