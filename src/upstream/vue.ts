import type { UpstreamBug } from "./types"

export const vue = [
  {
    actual: 'The span keeps `title="Hint"`.',
    expected: "The span loses its `title`.",
    id: "vue-fallthrough-attrs-removed",
    impact:
      "A component whose root is another component keeps a tooltip, a label or a state attribute after the parent has removed it.",
    issues: [],
    project: "Vue",
    search: [
      "fallthrough attrs not removed",
      "attrs nested component root not removed",
      "inheritAttrs root component stale attribute",
    ],
    seenIn: "vue 3.5.46; still in 3.5.47, the latest release",
    status: "to file",
    steps: [
      "Open the [Vue SFC Playground](https://play.vuejs.org/) and add the test case's three files.",
      'Click "Remove the title" and inspect the span.',
    ],
    summary:
      '`Outer`\'s root is the component `Inner`, so the attributes passed to `Outer` fall through to `Inner`\'s root `<span>`. When the parent\'s attributes go from `{ title: "Hint" }` to `{}`, the span keeps `title="Hint"`. Going from two attributes to one removes the other as it should: only removing the last one leaves the old ones in place.',
    title:
      "Fallthrough attributes stay on a nested component's root once the parent removes the last of them",
    tracker: {
      kind: "github",
      newIssue: "https://new-issue.vuejs.org/?repo=vuejs/core",
      repo: "vuejs/core",
    },
    tracks: {
      test: "Vue keeps the attributes a component passed through to a component root once they are all removed",
    },
    workaround:
      '`componentRoot` in `scripts/component-vue.mjs` gives a component whose root is another component `inheritAttrs: false` and `v-bind="$attrs"` on that root (Badge, Tooltip).',
  },
  {
    actual:
      "No warning. `Child` compiles to `size: { type: null, required: false }`, so Vue checks no type.",
    expected:
      '`[Vue warn]: Invalid prop: type check failed for prop "size". Expected String with value "1", got Number with value 1.`, as without `| undefined`, where `Child` compiles to `size: { type: String, required: false }`.',
    fix: "In `inferRuntimeType` (`packages/compiler-sfc/src/script/resolveType.ts`), leave `undefined` out of the union of an optional `TSPropertySignature`, so the prop keeps the types of its other members: an optional prop already passes the check when it's `undefined`. A required prop that takes `undefined` keeps `type: null`, since a parent can pass it `undefined`. Today `TSUndefinedKeyword` falls through to `Unknown`, which turns a union into `type: null`, or adds `skipCheck: true` next to `Boolean` or `Function`.",
    id: "vue-optional-prop-runtime-type",
    impact:
      "A component library that types its optional props `T | undefined`, as the element types of `@vue/runtime-dom` do, so that a wrapper can pass on a prop that may be `undefined` with `exactOptionalPropertyTypes`, loses the development warning for a value of the wrong type on every one of them.",
    issues: [],
    project: "Vue",
    pullRequest: {
      base: "main",
      test: "pnpm install && pnpm vitest run --project unit packages/compiler-sfc",
    },
    search: [
      "defineProps undefined union type null",
      "exactOptionalPropertyTypes runtime prop type",
      "skipCheck undefined",
      "TSUndefinedKeyword",
    ],
    seenIn:
      "vue 3.5.46; still on the main and minor branches, which have no case for `TSUndefinedKeyword`",
    status: "to file",
    steps: [
      "Open the [Vue SFC Playground](https://play.vuejs.org/) and add the test case's two files.",
      'Open the console, and compare with `size?: "small" | "large"` in `Child.vue`.',
    ],
    summary:
      '`defineProps<{ size?: "small" | "large" | undefined }>()` compiles to `size: { type: null, required: false }`, where `size?: "small" | "large"` compiles to `type: String`. The compiler infers no runtime type for `undefined` and gives up on the whole union, so a number passed to `size` gets no warning in development. With `boolean | undefined` it keeps `Boolean` and adds `skipCheck: true`.',
    title: "An optional prop typed T | undefined gets no runtime type check",
    tracker: {
      kind: "github",
      newIssue: "https://new-issue.vuejs.org/?repo=vuejs/core",
      repo: "vuejs/core",
    },
    tracks: {
      test: "Vue's compiler gives an optional prop whose type takes undefined no runtime type",
    },
    workaround:
      "None: the Vue components keep `| undefined` on their optional props, which a wrapper needs with `exactOptionalPropertyTypes`, and go without the warning for those props until a release has the fix. `tests/unit/framework-diagnostics.test.ts` checks the warning with `Field`'s required `for`.",
  },
  {
    actual:
      "Two warnings: `<button> cannot be child of <select>` and `<div> cannot be child of <select>`.",
    comment:
      "Still seeing this in 3.5.47. A component that writes the customizable select markup (`appearance: base-select`) gets two warnings whenever the dev server compiles it, also when no page renders it, because the compiler checks the template when it compiles it:\n\n```\n[Vue warn]: <button> cannot be child of <select>, according to HTML specifications. This can cause hydration errors or potentially disrupt future functionality.\n[Vue warn]: <div> cannot be child of <select>, according to HTML specifications. This can cause hydration errors or potentially disrupt future functionality.\n```\n\nWe ship such a Select in a component library. The package ships its Vue components compiled, so apps that install it don't see the warnings, but the library's own docs site, which compiles the `.vue` sources in its Vite dev server, prints both on every start, and so does any app that writes this markup in its own SFC.\n\nThe HTML spec now allows this content model (https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element: an optional leading `button`, then `option`, `optgroup`, `hr` and `div`, plus script-supporting elements), and the HTML parser that ships with the customizable select keeps the `button` and the `div` inside the `select`, so there is no hydration mismatch in the browsers that render it. Production builds don't warn.\n\n#13720 updates `onlyValidChildren.select` to that content model; it would remove both warnings here. Is anything blocking it?",
    expected:
      "No warning: the HTML spec allows a `button` and a `div` in a `select`.",
    fix: "[vuejs/core#13720](https://github.com/vuejs/core/pull/13720) widens `onlyValidChildren.select` in `@vue/compiler-dom` to the new content model.",
    id: "vue-select-children-warning",
    impact:
      "The docs site's dev server prints both warnings on every start, and so does any app that compiles this markup in its own SFC.",
    issues: [
      {
        href: "https://github.com/vuejs/core/issues/13608",
        note: "the issue to comment on, with a thumbs up on #13720",
      },
      {
        href: "https://github.com/vuejs/core/pull/13720",
        note: "the open pull request that widens `onlyValidChildren.select`",
      },
      {
        href: "https://github.com/vuejs/core/issues/13778",
        note: "asks for customizable select support",
      },
      {
        href: "https://github.com/vuejs/core/issues/13158",
        note: "asks for customizable select support",
      },
      {
        href: "https://github.com/vuejs/core/pull/13616",
        note: "another open fix",
      },
    ],
    project: "Vue",
    search: ["cannot be child of <select>", "base-select", "selectedcontent"],
    seenIn: "vue 3.5.46; still in 3.5.47, the latest release",
    status: "to comment on",
    steps: [
      "Create an app with `npm create vite@latest -- --template vue`.",
      "Replace `src/App.vue` with the test case, run `npm run dev` and open the page.",
      "Read the terminal.",
    ],
    summary:
      "The Vue compiler's development build warns that `<button>` and `<div>` cannot be children of `<select>`, which the HTML spec allows since the customizable select. Its `@vue/compiler-dom` still allows only `optgroup`, `option` and `hr` in `select`.",
    title:
      "Customizable select markup warns that button and div can't be children of select",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      diagnostic:
        "^\\[@vue/compiler-sfc\\] <(button|div)> cannot be child of <select>",
    },
    workaround:
      "None needed in the package, whose Vue components ship compiled. The warnings are allowed in `tests/unit/framework-diagnostics-allowlist.json`, with the same rule's warnings for a `legend` in an `optgroup` and a `span` in an `option`.",
  },
  {
    id: "vue-ssr-checkbox-false-value",
    impact:
      "A Checkbox, Switch or Toggle whose model holds its `false-value` renders checked in the server HTML, until the client takes over.",
    issues: [
      {
        href: "https://github.com/vuejs/core/issues/15973",
        note: "filed: subscribe and wait for a release with the fix",
      },
    ],
    project: "Vue",
    search: [],
    seenIn: "vue 3.5.46",
    status: "filed",
    summary:
      'The server renderer renders `<input type="checkbox" v-bind="attrs" v-model="model" true-value="yes" false-value="no">` with `checked` when `model` is `"no"`, its `false-value`.',
    title:
      "SSR renders a v-model checkbox with true-value and false-value checked when the model holds its false-value",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      test: "Vue's server renderer checks a v-model checkbox whose model holds its false-value",
    },
    workaround:
      "`src/docs/components/partials/VueTrueValueCallout.astro`, on the Checkbox, Switch and Toggle pages, warns that a `true-value` model renders checked on the server.",
  },
  {
    actual:
      "`error TS2353: Object literal may only specify known properties, and 'command' does not exist in type 'ButtonHTMLAttributes & ReservedProps'.`, and the same for `popovertarget` and `popover`.",
    expected: "The file type-checks, as it does without the attributes.",
    fix: "Add `popover` to `HTMLAttributes` and `command`, `commandfor`, `popovertarget` and `popovertargetaction` to `ButtonHTMLAttributes` in `packages/runtime-dom/src/jsx.ts`, and `popovertarget` and `popovertargetaction` to `InputHTMLAttributes`.",
    id: "vue-types-command-popover",
    impact:
      "Every Vue app that checks the attributes of HTML elements, with `checkUnknownProps` or Vue Language Tools 4, which always checks them, has to declare these attributes itself to open a dialog or a popover without a script.",
    issues: [],
    project: "Vue",
    search: [
      "popover attribute type",
      "popovertarget",
      "commandfor",
      "invoker commands",
    ],
    seenIn: "vue 3.5.46; still in 3.5.48, the latest release, and 3.6.0-rc.20",
    status: "to file",
    steps: [
      "Create an app with `npm create vite@latest -- --template vue-ts`.",
      'Replace `src/App.vue` with the test case, add `"vueCompilerOptions": { "checkUnknownProps": true }` to `tsconfig.app.json` and run `npx vue-tsc -b`.',
    ],
    summary:
      "The element types in `@vue/runtime-dom` have no `popover`, `popovertarget` or `popovertargetaction`, the popover API, or `command` and `commandfor`, the invoker commands, which every engine ships. A template that uses them fails to type-check where the attributes of HTML elements are checked.",
    title: "Element types lack the popover and invoker command attributes",
    tracker: {
      kind: "github",
      newIssue: "https://new-issue.vuejs.org/?repo=vuejs/core",
      repo: "vuejs/core",
    },
    tracks: {
      test: "@vue/runtime-dom doesn't type the invoker command and popover attributes",
    },
    workaround:
      "`packages/opui/vue/elements.ts` declares them, with `focusgroup` and `interestfor`, which no engine but Chromium ships.",
  },
] satisfies UpstreamBug[]
