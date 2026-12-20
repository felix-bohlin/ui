import type { UpstreamBug } from "./types"

const buildSteps = [
  "Open the reproduction link. StackBlitz installs the project and runs `npm run repro`, which builds the page with `astro build` and prints `dist/index.html`. To run it locally, run `npm install`, then `npm run repro`.",
  "Read the markup at the end of the output.",
]

export const astro = [
  {
    actual:
      'The markup reads `<input type="file" multiple="true"><select multiple="true">`. Browsers still treat the attribute as on. But the markup differs from `<input multiple>`, and tools that compare or check HTML see the difference.',
    context:
      'It ships the same components for Astro, React, Solid, Svelte, Vue and Nunjucks. Its tests check that all of them render the same markup. A file input or select that spreads `multiple: true` renders `multiple="true"` in Astro and a bare `multiple` in every other framework. For now its HTML example generator and its tests read `multiple="true"` as a bare `multiple`.',
    expected:
      'The markup reads `<input type="file" multiple><select multiple>`, with bare attributes, as for `disabled` or `required`.',
    fix: "Add `multiple` to `htmlBooleanAttributes` in `@astrojs/runtime` (`dist/internal/server/render/util.js` in 0.1.4). Add the other boolean attributes the list leaves out too: `ismap`, `shadowrootclonable`, `shadowrootdelegatesfocus` and `shadowrootserializable`.",
    id: "astro-boolean-true-attribute",
    issues: [],
    project: "Astro",
    search: [
      'multiple="true"',
      "boolean attribute spread true",
      "htmlBooleanAttributes",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/runtime 0.1.2; still in astro 7.5.2 with @astrojs/runtime 0.1.4, the latest release",
    status: "to file",
    steps: buildSteps,
    summary:
      'When you spread `{ multiple: true }` on an element, Astro renders `multiple="true"`. It should render a bare `multiple`. Astro writes a bare attribute for a true value only for the names in its `htmlBooleanAttributes` list. `multiple` is a boolean attribute of `input` and `select`, but it isn\'t in that list.',
    title:
      'Spreading multiple: true renders multiple="true" instead of a bare multiple',
    tracker: { kind: "github", repo: "withastro/astro" },
    tracks: {
      test: 'Astro writes multiple="true" for a true boolean attribute it doesn\'t list',
    },
    workaround:
      '`attributeOf` in `scripts/example-html.mjs` and `normalizeAttribute` in `tests/unit/normalize.ts` read `="true"` as the bare attribute, and BC211 in `scripts/component-reader.mjs` refuses a value bound to such an attribute unless it is `undefined` when off.',
  },
  {
    actual:
      'It prints `the expression starts at offset 2, at ">" (expected offset 3, at "{")`. The expression starts one character before its `{`.',
    beforeFiling:
      "`withastro/compiler` may no longer take fixes, since Astro 7 compiles with `@astrojs/compiler-rs`, whose `parse()` gets this right. The report says so. Moving `scripts/component-reader.mjs` to `@astrojs/compiler-rs` would remove the workaround without a report: if you'd rather do that, ask Claude instead of filing.",
    context:
      "Its build reads each component's `.astro` file with `parse()` and writes the same component for other frameworks. The build points at expressions in the source by their positions, and lands one character too early. For now it searches for the `{` after each expression's offset.",
    expected: "The expression starts at offset 3, at its `{`.",
    id: "astro-compiler-expression-position",
    issues: [],
    project: "Astro compiler",
    search: ["position offset expression", "position start expression"],
    seenIn: "@astrojs/compiler 4.0.0, the latest release",
    status: "to file",
    steps: [
      "Open the reproduction link. StackBlitz installs `@astrojs/compiler` and runs `npm run repro`, which runs `node repro.mjs`. To run it locally, run `npm install`, then `npm run repro`.",
      "Read the line it prints.",
    ],
    summary:
      "With `position: true`, `parse()` gives an expression the wrong start. In `<p>{label}</p>`, the expression node starts at offset 2, the `>` of `<p>`. It should start at offset 3, its `{`. Tools that cut the source by these positions get one character too many. `@astrojs/compiler-rs`, which Astro 7 uses, gets this right: its `parse()` starts the expression at its `{`. If this package no longer takes fixes now that Astro 7 uses `@astrojs/compiler-rs`, feel free to close this.",
    title: "parse() starts an expression's position one character before its {",
    tracker: { kind: "github", repo: "withastro/compiler" },
    tracks: {
      test: "the Astro compiler starts the position of an expression one character before its {",
    },
    workaround:
      "`startOf` in `scripts/component-reader.mjs` finds the `{` of an expression from the offset before it.",
  },
  {
    context:
      'Its docs site puts most of its text inside components. With `compact: "jsx"`, 240 of its 339 pages render different text (measured with 0.5.1 and 0.5.2). For now the site builds with `compressHTML: true` instead.',
    id: "astro-compiler-rs-jsx-line-breaks",
    issues: [
      {
        href: "https://github.com/withastro/compiler-rs/issues/216",
        note: "filed: subscribe and wait for a release with the fix",
      },
    ],
    project: "Astro compiler",
    search: [],
    seenIn: "@astrojs/compiler-rs 0.5.3; still in 0.6.0, the latest release",
    status: "filed",
    summary:
      'With `compact: "jsx"`, `@astrojs/compiler-rs` drops the line breaks next to tags inside elements but keeps them in the children of a component and in a `<Fragment slot>`: `<p><a>group</a>\\n  .</p>` renders "group." while `<W><a>group</a>\\n  .</W>` renders "group .".',
    title: 'Line breaks in component children with compact: "jsx"',
    tracker: { kind: "github", repo: "withastro/compiler-rs" },
    tracks: {
      todo: "Tooling: the site builds with `compressHTML: true` and oxfmt formats with the matching",
    },
    workaround:
      'The site builds with `compressHTML: true` (`astro.config.mjs`) and oxfmt formats `.astro` with the matching `compressHTML: "html"` (`.oxfmtrc.json`). Once a release fixes it, delete both, run `pnpm format` and `pnpm build`, and compare the text each built page renders before and after.',
  },
  {
    actual:
      "The terminal shows `compiled as a module:` for `components/A.astro`, `components/B.astro`, `components/C.astro` and `styles/heavy.css`. The page only uses the text of the three components.",
    context:
      "Its docs site shows the source of every component example, loaded as text with a `?raw` `import.meta.glob`. In `astro dev`, the first component page compiled about 3,000 modules and took 9 seconds (measured on Astro 7.3.6). For now the site loads `?raw` files with a small Vite plugin of its own.",
    expected:
      "The terminal shows no `compiled as a module:` line: Astro compiles nothing behind a `?raw` import. With the suggested fix, it shows none, and on the library's docs site the first request for a page with 300 `?raw` examples drops from 2.0s to 0.6s.",
    fix: 'Skip `?raw` modules in the loop of `ensureModulesLoaded()`, in `dist/internal/vite-plugin-css/collect.js` of `@astrojs/vite-plugin-astro`, where `rawRE` is already defined: add `if (rawRE.test(imp.id)) continue;`. Or check `imp.id.endsWith("?raw")`, as `collectCSSWithOrder()` does.',
    id: "astro-raw-css-collector",
    issues: [],
    project: "Astro",
    search: [
      "ensureModulesLoaded",
      "?raw dev",
      "raw import first request slow",
      "vite-plugin-css raw",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/vite-plugin-astro 0.1.3; still in astro 7.5.2 with @astrojs/vite-plugin-astro 0.1.6, the latest release",
    status: "to file",
    steps: [
      "Open the reproduction link. StackBlitz installs the project, starts `astro dev` and opens `/` in its preview. To run it locally, run `npm install`, then `npm run dev`, and open `/`.",
      "Read the terminal. The `log-compiled-files` plugin in `astro.config.mjs` prints a line for each file under `src/components` and `src/styles` that Vite compiles as a module.",
    ],
    summary:
      "On the first request after `astro dev` starts, Astro compiles every file a page imports with `?raw`, and everything those files import. A `?raw` import only needs the file's text. The cause is `ensureModulesLoaded()`, which Astro calls on the page module to collect its CSS. It walks `importedModules` recursively, and calls `fetchModule()` on every module it reaches that has no `transformResult` yet. Vite adds a module graph edge from `file.ext?raw` to `file.ext`. So `ensureModulesLoaded()` follows a `?raw` import into the file itself and compiles it as a module. `collectCSSWithOrder()`, in the same file, already stops at `?raw`.",
    title:
      "Dev: the first request compiles every file behind ?raw imports as a module",
    tracker: { kind: "github", repo: "withastro/astro" },
    tracks: {
      test: "Astro's dev CSS collector compiles the files behind ?raw imports",
    },
    workaround:
      'The `opui-raw-without-module-edge` plugin in `astro.config.mjs`, a `serve`-only Vite plugin with `enforce: "pre"` that loads `?raw` ids itself, so Vite adds no edge to the file.',
  },
  {
    actual:
      "The markup reads `<button><selectedcontent></button>`. Browsers recover, because the HTML parser closes the element at `</button>`. But the markup isn't valid HTML.",
    context:
      "Its SelectButton component renders the `<button>` of a customizable select, with a `<selectedcontent>` inside. Written in an `.astro` file, the `<selectedcontent>` has no end tag, so the page isn't valid HTML. For now the component renders it through a variable tag, which keeps the end tag.",
    expected:
      "The markup reads `<button><selectedcontent></selectedcontent></button>`.",
    id: "astro-selectedcontent-end-tag",
    issues: [],
    project: "Astro compiler",
    search: ["selectedcontent", "end tag dropped", "void element"],
    seenIn:
      "astro 7.4.13 with @astrojs/compiler-rs 0.5.3; still in astro 7.5.2 with @astrojs/compiler-rs 0.6.0, the latest release",
    status: "to file",
    steps: buildSteps,
    summary:
      "The compiler writes `<selectedcontent>` without its end tag. This also happens when the element has content: `<selectedcontent>x</selectedcontent>` compiles to `<selectedcontent>x`. Other unknown elements, like `<blah></blah>`, keep their end tag. `selectedcontent` isn't a void element, so its end tag can't be left out.",
    title: "The compiler drops the end tag of <selectedcontent>",
    tracker: { kind: "github", repo: "withastro/compiler-rs" },
    tracks: { test: "Astro drops the end tag of <selectedcontent>" },
    workaround:
      "`packages/opui/components/SelectButton/SelectButton.astro` renders it through the variable tag `SelectedContent`, which keeps the end tag.",
  },
  {
    actual:
      'The markup reads `<div id="static" data-state="set"></div><div id="dynamic"></div><x-element id="custom"></x-element>`. Only the static tag keeps `data-state`.',
    context:
      "Several of its components, like Button and Chip, set an attribute and then spread the caller's props after it. When the caller passes `undefined` for that attribute, the attribute disappears, but only on a dynamic tag or a custom element. For now these components drop `undefined` values before they spread.",
    expected:
      'All three elements render the same attributes: either all of them keep `data-state="set"`, or none do.',
    id: "astro-undefined-spread",
    issues: [],
    project: "Astro compiler",
    search: [
      "spread undefined attribute",
      "spread override attribute dynamic tag",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/compiler-rs 0.5.3; still in astro 7.5.2 with @astrojs/compiler-rs 0.6.0, the latest release",
    status: "to file",
    steps: buildSteps,
    summary:
      'Each element sets `data-state="set"`, then spreads `{ "data-state": undefined }`. On a static tag, `data-state="set"` stays. On a dynamic tag (`<Tag>` with `const Tag = "div"`) or a custom element, `data-state` is gone. For those, the compiler merges the attributes into one props object, and the later `undefined` wins. For a static tag, it writes the attributes in order, and an `undefined` spread value adds nothing.',
    title:
      "An undefined value in a spread removes an earlier attribute, but only on dynamic tags and custom elements",
    tracker: { kind: "github", repo: "withastro/compiler-rs" },
    tracks: {
      test: "Astro lets an undefined spread value remove an attribute set before it on a dynamic tag or a custom element, but not on a static tag",
    },
    workaround:
      "The `defined(rest)` spreads in the Avatar, Button, Chip, Copy, Fieldset, ListItem, SortableTable and Toaster Astro files drop `undefined` values first.",
  },
] satisfies UpstreamBug[]
