import type { UpstreamBug } from "./types"

export const react = [
  {
    id: "react-custom-element-hydration-events",
    impact:
      "A raw opui element written with an event prop, such as `<opui-file-upload onadd>` or `<opui-reactions onreaction>`, gets no events in a React app that renders on the server until a client render, which affects every React SSR framework. opui's React components listen with `useListener` (`packages/opui/components/react.ts`) and aren't affected.",
    issues: [
      {
        href: "https://github.com/facebook/react/issues/35446",
        note: "the open bug, from react-dom 19.2.3",
      },
      {
        href: "https://github.com/facebook/react/pull/35474",
        note: "the open fix: hydrateProperties() sets every prop of a custom element again",
      },
    ],
    project: "React",
    search: [],
    seenIn: "react-dom 19.3.1, the latest release",
    status: "filed",
    summary:
      "React 19 attaches a listener for an `on*` prop of a custom element on a client render (`onadd` listens for `add`), but `hydrateRoot()` attaches none, for any event name, so the handler stays silent over server markup. Checked on 2026-12-12 in Chromium with a custom element that dispatches `add`, `Add`, `select` and `Select`: a client render calls `onadd`, `onAdd` (for `Add`) and `onselect`, and the same tree hydrated calls none.",
    title:
      "Event listeners for custom element props are not attached during hydration",
    tracker: { kind: "github", repo: "facebook/react" },
    tracks: {
      todo: "Package: in React, the raw custom elements type no event props",
    },
    workaround:
      "The components listen with `useListener` in an effect, so they get the events after hydration. A raw element needs `addEventListener` in a ref callback or an effect.",
  },
  {
    actual: '`<span id="target" style="">Target</span>`.',
    expected:
      '`<span id="target">Target</span>`, the markup a first render with no `style` gives.',
    id: "react-empty-style",
    impact:
      "The leftover attribute only shows to a `[style]` selector, a DOM snapshot or a `MutationObserver`: opui's Anchor, Carousel, Rating and Tooltip keep one after their last style variable is unset.",
    issues: [
      {
        href: "https://github.com/facebook/react/issues/3409",
        note: "related, about a different style update, and fixed",
      },
    ],
    project: "React",
    search: [
      "empty style attribute",
      "style undefined removeAttribute",
      'style=""',
    ],
    seenIn: "react-dom 19.3.1, the latest release",
    status: "to file",
    steps: [
      "Open a React sandbox (for example [react.new](https://react.new)) and replace `App.jsx` with the test case.",
      "Click Unset the style and read the console.",
    ],
    summary:
      "When an element's `style` prop goes from an object to `undefined`, React clears each property and leaves an empty `style` attribute. Solid, Svelte and Vue remove the attribute. `setValueForStyles` in react-dom has no `removeAttribute` path.",
    title:
      "Setting the style prop to undefined leaves an empty style attribute",
    tracker: {
      kind: "github",
      newIssue: "https://github.com/facebook/react/issues/new/choose",
      repo: "facebook/react",
    },
    tracks: {
      test: "React leaves an empty style attribute when the style prop goes from an object to undefined",
    },
    workaround:
      "None: the components pass `undefined`, as they should, and the React notes of the four API tables say so.",
  },
  {
    actual:
      "`error TS2339: Property 'selectedcontent' does not exist on type 'JSX.IntrinsicElements'.`",
    expected: "The file type-checks, as it does without `<selectedcontent />`.",
    fix: "Add `selectedcontent` to the HTML elements of `JSX.IntrinsicElements` in `@types/react`, with the props of an `HTMLElement`.",
    id: "react-types-selectedcontent",
    impact:
      "Every React app that renders a customizable select has to declare the element itself.",
    issues: [],
    project: "DefinitelyTyped",
    search: ["selectedcontent", "customizable select react types"],
    seenIn: "@types/react 19.3.2; still in 19.3.3, the latest release",
    status: "to file",
    steps: [
      "Run `npm install react @types/react typescript`.",
      "Save the test case as `App.tsx` and run `npx tsc --noEmit --jsx react-jsx --strict App.tsx`.",
    ],
    summary:
      "`@types/react` has no `selectedcontent` in `JSX.IntrinsicElements`, so `<selectedcontent />`, the element a customizable select shows the chosen option in, doesn't type-check. DefinitelyTyped takes a pull request more readily than an issue.",
    title: "@types/react: add <selectedcontent> to JSX.IntrinsicElements",
    tracker: {
      kind: "github",
      newIssue:
        "https://github.com/DefinitelyTyped/DefinitelyTyped/issues/new/choose",
      repo: "DefinitelyTyped/DefinitelyTyped",
    },
    tracks: { test: "@types/react doesn't type <selectedcontent>" },
    workaround:
      "The `selectedcontent` entry in `packages/opui/react/elements.ts` declares it.",
  },
] satisfies UpstreamBug[]
