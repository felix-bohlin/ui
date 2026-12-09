import type { UpstreamBug } from "./types"

const minimalSteps = [
  "Start a project from [astro.new/minimal](https://astro.new/minimal), or with `npm create astro@latest -- --template minimal`.",
  "Replace `src/pages/index.astro` with the test case.",
  "Run `npm run build` and open `dist/index.html`.",
]

export const astro = [
  {
    actual:
      '`<input type="file" multiple="true"><select multiple="true">`. Browsers read it as on, but the markup differs from `<input multiple>`, which tools that compare or check HTML see.',
    expected:
      '`<input type="file" multiple><select multiple>`, as for `disabled` or `required`.',
    fix: "Add `multiple` to `htmlBooleanAttributes` in `@astrojs/runtime` (`dist/internal/server/render/util.js` in 0.1.2), with the other boolean attributes it leaves out: `ismap`, `shadowrootclonable`, `shadowrootdelegatesfocus` and `shadowrootserializable`.",
    id: "astro-boolean-true-attribute",
    impact:
      "Markup that spreads a `multiple: true` prop renders differently in Astro than in every other framework.",
    issues: [],
    project: "Astro",
    search: [
      'multiple="true"',
      "boolean attribute spread true",
      "htmlBooleanAttributes",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/runtime 0.1.2; astro 7.4.14 is the latest release",
    status: "to file",
    steps: minimalSteps,
    summary:
      'Spread on an element, `{ multiple: true }` renders as `multiple="true"`. Astro writes a bare attribute for a true value only for the boolean attributes in its `htmlBooleanAttributes` list, and `multiple`, a boolean attribute of `input` and `select`, isn\'t in it.',
    title:
      'A true multiple attribute renders as multiple="true" instead of a bare attribute',
    tracker: {
      kind: "github",
      newIssue: "https://github.com/withastro/astro/issues/new/choose",
      repo: "withastro/astro",
    },
    tracks: {
      test: 'Astro writes multiple="true" for a true boolean attribute it doesn\'t list',
    },
    workaround:
      '`attributeOf` in `scripts/example-html.mjs` and `normalizeAttribute` in `tests/unit/normalize.ts` read `="true"` as the bare attribute, and BC211 in `scripts/component-reader.mjs` refuses a value bound to such an attribute unless it is `undefined` when off.',
  },
  {
    actual:
      "The expression starts at offset 2, at `>`, one character before its `{`.",
    expected: "The expression starts at offset 3, at `{`.",
    id: "astro-compiler-expression-position",
    impact:
      "Tools that slice the source by these positions read one character too many: opui's component compiler reads `.astro` sources with this parser.",
    issues: [],
    project: "Astro compiler",
    search: ["position offset expression", "position start expression"],
    seenIn:
      "@astrojs/compiler 4.0.0, the latest release. `@astrojs/compiler-rs`, which Astro 7 compiles with, starts the expression at its `{`.",
    status: "to file",
    steps: [
      "Run `npm install @astrojs/compiler@4.0.0`.",
      "Save the test case as `repro.mjs` and run `node repro.mjs`.",
    ],
    summary:
      "With `position: true`, the expression node of `<p>{label}</p>` starts at offset 2, the `>` of `<p>`, instead of offset 3, its `{`. Before filing, check that withastro/compiler still takes fixes now that Astro 7 compiles with `@astrojs/compiler-rs`, whose `parse()` gets this right: moving `scripts/component-reader.mjs` to it would remove the workaround without a report.",
    title:
      "parse() starts the position of an expression one character before its {",
    tracker: { kind: "github", repo: "withastro/compiler" },
    tracks: {
      test: "the Astro compiler starts the position of an expression one character before its {",
    },
    workaround:
      "`startOf` in `scripts/component-reader.mjs` finds the `{` of an expression from the offset before it.",
  },
  {
    id: "astro-compiler-rs-jsx-line-breaks",
    impact:
      'The docs prose sits in component children: measured with 0.5.1 and 0.5.2, 240 of 339 pages rendered different text with `"jsx"` whitespace.',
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
      "`DEBUG=vite:transform` shows A, B and C transformed as modules, with the CSS they import, though the page only uses their text.",
    expected:
      "Nothing behind a `?raw` import is compiled: a page with 300 `?raw` examples goes from 2.0s to 0.6s on its first request with the fix below.",
    fix: 'Skip `?raw` modules in the loop of `ensureModulesLoaded`, in `@astrojs/vite-plugin-astro`\'s `dist/internal/vite-plugin-css/collect.js`, where `rawRE` is already defined: `if (rawRE.test(imp.id)) continue;` (or `imp.id.endsWith("?raw")`, matching `collectCSSWithOrder`).',
    id: "astro-raw-css-collector",
    impact:
      "A page that globs source files as text, as a docs site showing component source does, compiles all of them as modules on its first request: about 3,000 modules and 9 seconds for the first component page of the opui docs, measured on Astro 7.3.6.",
    issues: [],
    project: "Astro",
    search: [
      "ensureModulesLoaded",
      "?raw dev",
      "raw import first request slow",
      "vite-plugin-css raw",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/vite-plugin-astro 0.1.3; the loop is unchanged in 0.1.4, the latest release",
    status: "to file",
    steps: [
      "Start a project from [astro.new/minimal](https://astro.new/minimal) and add the test case's files.",
      "Run `DEBUG=vite:transform npm run dev`, open `/` and watch the server log.",
    ],
    summary:
      "On the first request after `astro dev` starts, the CSS collector calls `ensureModulesLoaded(env, mod)` on the page module. It walks `mod.importedModules` recursively and `fetchModule()`s every module it reaches that has no `transformResult` yet. Vite adds a module graph edge from `file.ext?raw` to `file.ext`, so `ensureModulesLoaded` follows a `?raw` import into the file itself, compiles it as a module, and then everything that file imports. `collectCSSWithOrder`, in the same file, already stops at `?raw`.",
    title:
      "Dev: first request compiles every module behind `?raw` imports (`ensureModulesLoaded` follows the edge `collectCSSWithOrder` skips)",
    tracker: {
      kind: "github",
      newIssue: "https://github.com/withastro/astro/issues/new/choose",
      repo: "withastro/astro",
    },
    tracks: {
      test: "Astro's dev CSS collector compiles the files behind ?raw imports",
    },
    workaround:
      'The `opui-raw-without-module-edge` plugin in `astro.config.mjs`, a `serve`-only Vite plugin with `enforce: "pre"` that loads `?raw` ids itself, so Vite adds no edge to the file.',
  },
  {
    actual:
      "`<button><selectedcontent></button>`. The HTML parser closes the element at `</button>`, so browsers recover, but the markup isn't valid HTML.",
    expected: "`<button><selectedcontent></selectedcontent></button>`.",
    id: "astro-selectedcontent-end-tag",
    impact:
      "Every customizable select written in an `.astro` file gets an unclosed `<selectedcontent>`, which opui's SelectButton renders.",
    issues: [],
    project: "Astro compiler",
    search: ["selectedcontent", "end tag dropped", "void element"],
    seenIn:
      "astro 7.4.13 with @astrojs/compiler-rs 0.5.3; still in @astrojs/compiler-rs 0.6.0, the latest release",
    status: "to file",
    steps: minimalSteps,
    summary:
      "The compiler writes `<selectedcontent>` without its end tag, also when the element has content: `<selectedcontent>x</selectedcontent>` compiles to `<selectedcontent>x`. Other unknown elements, like `<blah></blah>`, keep their end tag. `selectedcontent` isn't a void element, so its end tag can't be left out.",
    title: "The compiler drops the end tag of <selectedcontent>",
    tracker: { kind: "github", repo: "withastro/compiler-rs" },
    tracks: { test: "Astro drops the end tag of <selectedcontent>" },
    workaround:
      "`packages/opui/components/SelectButton/SelectButton.astro` renders it through the variable tag `SelectedContent`, which keeps the end tag.",
  },
  {
    actual:
      '`<div id="static" data-state="set"></div><div id="dynamic"></div><x-element id="custom"></x-element>`.',
    expected:
      "The three elements carry the same attributes, whichever rule wins.",
    id: "astro-undefined-spread",
    impact:
      "A component that sets an attribute and spreads the caller's props after it loses the attribute whenever the caller passes `undefined`, but only when its root is a dynamic tag or a custom element.",
    issues: [],
    project: "Astro compiler",
    search: [
      "spread undefined attribute",
      "spread override attribute dynamic tag",
    ],
    seenIn:
      "astro 7.4.13 with @astrojs/compiler-rs 0.5.3; still in @astrojs/compiler-rs 0.6.0, the latest release",
    status: "to file",
    steps: minimalSteps,
    summary:
      '`data-state="set"` followed by a spread of `{ "data-state": undefined }` renders `data-state="set"` on a static tag, and no `data-state` on a dynamic tag (`<Tag>` with `const Tag = "div"`) or a custom element. For those the compiler merges the attributes into one props object, where the later `undefined` wins; for a static tag it writes the attributes in order, where an `undefined` spread value adds nothing.',
    title:
      "An undefined spread value removes an attribute set before it on a dynamic tag or a custom element, but not on a static tag",
    tracker: { kind: "github", repo: "withastro/compiler-rs" },
    tracks: {
      test: "Astro lets an undefined spread value remove an attribute set before it on a dynamic tag or a custom element, but not on a static tag",
    },
    workaround:
      "The `defined(rest)` spreads in the Avatar, Button, Chip, Copy, Fieldset, ListItem, SortableTable and Toaster Astro files drop `undefined` values first.",
  },
] satisfies UpstreamBug[]
