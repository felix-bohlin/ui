import type { UpstreamBug } from "./types"

export const vue = [
  {
    actual: 'The `<span>` still has `title="Hint"`.',
    context:
      "Its Vue Badge and Tooltip components have another component as their root. When an app removes the last attribute it passed to them, such as a tooltip text, a label or a state attribute, the old attribute stays on the page. For now these components set `inheritAttrs: false` and bind `$attrs` to their root themselves.",
    expected: "The `<span>` has no `title` attribute.",
    id: "vue-fallthrough-attrs-removed",
    issues: [],
    playground: true,
    project: "Vue",
    search: [
      "fallthrough attrs not removed",
      "attrs nested component root not removed",
      "inheritAttrs root component stale attribute",
    ],
    seenIn: "vue 3.5.46; still in 3.5.48, the latest release, and 3.6.0-rc.20",
    status: "to file",
    steps: [
      "Click **Remove the title**.",
      "Inspect the `<span>` with the text Hover me.",
    ],
    summary:
      'The root of `Outer` is the component `Inner`. So the attributes passed to `Outer` fall through to the root `<span>` of `Inner`. When the parent\'s attributes change from `{ title: "Hint" }` to `{}`, the span keeps `title="Hint"`. Going from two attributes to one works: the removed one goes away. Only removing the last one fails: then the old attributes stay.',
    title:
      "Removing the last fallthrough attribute leaves it on a nested component's root",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      test: "Vue keeps the attributes a component passed through to a component root once they are all removed",
    },
    workaround:
      '`componentRoot` in `scripts/component-vue.mjs` gives a component whose root is another component `inheritAttrs: false` and `v-bind="$attrs"` on that root (Badge, Tooltip).',
  },
  {
    actual:
      "In step 1 the console shows no warning. `Child` compiles to `size: { type: null, required: false }`, so Vue checks no type. The warning only shows after step 2.",
    context:
      "Its Vue components type their optional props as `T | undefined`, like the element types of `@vue/runtime-dom`. That lets a wrapper component pass on a prop that may be `undefined` under `exactOptionalPropertyTypes`. Because of this bug, none of these props warn in development when they get a value of the wrong type.",
    expected:
      'In step 1 the console already shows this warning: `[Vue warn]: Invalid prop: type check failed for prop "size". Expected String with value "1", got Number with value 1.` It should work as it does without `| undefined`, where `Child` compiles to `size: { type: String, required: false }`.',
    fix: "In `inferRuntimeType` (`packages/compiler-sfc/src/script/resolveType.ts`), leave `undefined` out of the union of an optional `TSPropertySignature`. Then the prop keeps the types of its other members. This is safe: an optional prop already passes the check when its value is `undefined`. Only optional props change. A required prop that takes `undefined` keeps `type: null`, because a parent can pass it `undefined`. Today `TSUndefinedKeyword` falls through to `Unknown`. That turns a union into `type: null`, or adds `skipCheck: true` next to `Boolean` or `Function`.",
    id: "vue-optional-prop-runtime-type",
    issues: [],
    playground: true,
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
    seenIn: "vue 3.5.46; still in 3.5.48, the latest release, and 3.6.0-rc.20",
    status: "to file",
    steps: [
      "Open the console.",
      "In `Child.vue`, remove `| undefined` from the type of `size`.",
      "Look at the console again.",
    ],
    summary:
      '`defineProps<{ size?: "small" | "large" | undefined }>()` compiles to `size: { type: null, required: false }`. Without `| undefined`, `size?: "small" | "large"` compiles to `type: String`. The compiler finds no runtime type for `undefined`, so it gives up on the whole union. As a result, a number passed to `size` gives no warning in development. With `boolean | undefined`, the prop keeps `Boolean` but gets `skipCheck: true`.',
    title: "An optional prop typed T | undefined gets no runtime type check",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      test: "Vue's compiler gives an optional prop whose type takes undefined no runtime type",
    },
    workaround:
      "None: the Vue components keep `| undefined` on their optional props, which a wrapper needs with `exactOptionalPropertyTypes`, and go without the warning for those props until a release has the fix. `tests/unit/framework-diagnostics.test.ts` checks the warning with `Field`'s required `for`.",
  },
  {
    actual:
      "The console shows `Failed to resolve component: search` and `Failed to resolve component: selectedcontent`. With server rendering in 3.5.48, the HTML has `<!---->` in place of each element, without its content. 3.6.0-rc.20 renders both elements and still warns.",
    context:
      'Its SelectButton component renders `<selectedcontent>`, and some of its page examples wrap a search form in `<search>`. Its build passes `isCustomElement` for both tags. An app that copies an example has no such option, so the examples write `<component is="search">`.',
    expected:
      "No warning, and both elements in the server HTML, as for `<section>`.",
    fix: "In `packages/shared/src/domTagConfig.ts`, add `search` and `selectedcontent` to `HTML_TAGS`. In `packages/runtime-dom/src/jsx.ts`, add both to `IntrinsicElementAttributes` with `HTMLAttributes`.",
    id: "vue-search-selectedcontent",
    issues: [],
    playground: true,
    project: "Vue",
    search: ["search element", "selectedcontent", "HTML_TAGS search"],
    seenIn: "vue 3.5.46; still in 3.5.48, the latest release, and 3.6.0-rc.20",
    status: "to file",
    steps: ["Open the playground.", "Read the console."],
    summary:
      "`isHTMLTag` in `@vue/shared` doesn't know two elements of the HTML spec, `<search>` and `<selectedcontent>`. So the compiler looks both up as components, and neither is in the element types of `@vue/runtime-dom`.",
    title:
      "<search> and <selectedcontent> are resolved as components instead of HTML elements",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      test: "Vue resolves <search> and <selectedcontent> as components and types neither",
    },
    workaround:
      '`isVueElementTag` in `src/utils/framework.js` names both tags, `packages/opui/vue/elements.ts` declares `selectedcontent`, and the examples write `<component is="search">`.',
  },
  {
    actual:
      "The terminal shows two warnings: `<button> cannot be child of <select>` and `<div> cannot be child of <select>`.",
    comment:
      "I still see this in 3.5.48 and 3.6.0-rc.20. A component that uses the customizable select markup (`appearance: base-select`) gets two warnings. They show whenever the dev server compiles the component, even when no page renders it, because the compiler checks the template:\n\n```\n[Vue warn]: <button> cannot be child of <select>, according to HTML specifications. This can cause hydration errors or potentially disrupt future functionality.\n[Vue warn]: <div> cannot be child of <select>, according to HTML specifications. This can cause hydration errors or potentially disrupt future functionality.\n```\n\nAny app that writes this markup in its own SFC gets them too. Production builds don't warn.\n\nThe HTML spec now allows this content in a `select` (https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element): an optional `button` first, then `option`, `optgroup`, `hr` and `div`, plus script-supporting elements. In browsers that support the customizable select, the HTML parser keeps the `button` and the `div` inside the `select`. So there is no hydration mismatch in the browsers that render it.\n\n#13720 updates `onlyValidChildren.select` to match the spec, and it would remove both warnings. Is anything blocking it?",
    context:
      "Its Select docs give Vue examples of the customizable select, with a `button` and a `div` inside the `select`. The docs site compiles them in its Vite dev server and prints two warnings on every start. Apps that copy the examples into their own SFCs get the same warnings.",
    expected:
      "No warning. The HTML spec allows a `button` and a `div` in a `select`.",
    fix: "[vuejs/core#13720](https://github.com/vuejs/core/pull/13720) updates `onlyValidChildren.select` in `@vue/compiler-dom` to allow what the spec now allows.",
    id: "vue-select-children-warning",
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
    seenIn: "vue 3.5.46; still in 3.5.48, the latest release, and 3.6.0-rc.20",
    status: "to comment on",
    steps: [
      "Create an app with `npm create vite@latest -- --template vue`.",
      "Replace `src/App.vue` with the test case.",
      "Run `npm run dev` and open the page.",
      "Read the terminal.",
    ],
    summary:
      "In development, the Vue compiler warns that `<button>` and `<div>` cannot be children of `<select>`. The HTML spec allows them since the customizable select. But `@vue/compiler-dom` still allows only `optgroup`, `option` and `hr` in a `select`.",
    title: "Compiler warns about button and div inside a customizable select",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      diagnostic:
        "^\\[@vue/compiler-sfc\\] <(button|div)> cannot be child of <select>",
    },
    workaround:
      "None needed in the package, whose Vue components ship compiled. The warnings are allowed in `tests/unit/framework-diagnostics-allowlist.json`, with the same rule's warnings for a `legend` in an `optgroup` and a `span` in an `option`.",
  },
  {
    context:
      "Its Vue Checkbox, Switch and Toggle components work with `v-model`, `true-value` and `false-value`. When the model holds the `false-value`, the server HTML shows the control as checked until the client takes over. For now their docs pages warn about this.",
    id: "vue-ssr-checkbox-false-value",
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
      "The editor marks `command`, `popovertarget` and `popover` with error TS2353, such as `Object literal may only specify known properties, and 'command' does not exist in type 'ButtonHTMLAttributes & ReservedProps'.` `vue-tsc --noEmit` with the same `tsconfig.json` reports the same three errors.",
    context:
      "Its components open dialogs and popovers with these attributes, without a script. A Vue app that type-checks HTML attributes, with `checkUnknownProps` or with Vue Language Tools 4, which always checks them, has to declare the attributes itself. For now the library's Vue package declares them.",
    expected:
      "The file type-checks with no errors, as it does without these attributes.",
    fix: "In `packages/runtime-dom/src/jsx.ts`, add `popover` to `HTMLAttributes`. Add `command`, `commandfor`, `popovertarget` and `popovertargetaction` to `ButtonHTMLAttributes`. Add `popovertarget` and `popovertargetaction` to `InputHTMLAttributes`.",
    id: "vue-types-command-popover",
    issues: [],
    playground: true,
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
      "Open `App.vue` in the playground. Its `tsconfig.json` is the playground's default, with `vueCompilerOptions.checkUnknownProps` turned on.",
      "Hover the underlined attributes in the template.",
    ],
    summary:
      "The element types in `@vue/runtime-dom` miss two sets of attributes that every browser engine ships. One is the popover API: `popover`, `popovertarget` and `popovertargetaction`. The other is invoker commands: `command` and `commandfor`. When the attributes of HTML elements are type-checked, a template that uses them fails.",
    title:
      "Element types are missing the popover and invoker command attributes",
    tracker: { kind: "github", repo: "vuejs/core" },
    tracks: {
      test: "@vue/runtime-dom doesn't type the invoker command and popover attributes",
    },
    workaround:
      "`packages/opui/vue/elements.ts` declares them, with `focusgroup` and `interestfor`, which no engine but Chromium ships.",
  },
] satisfies UpstreamBug[]
