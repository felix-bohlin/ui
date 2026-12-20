import type { UpstreamBug } from "./types"

export const react = [
  {
    context:
      "It ships custom elements such as `<opui-file-upload>` and `<opui-reactions>`. In a React app that renders on the server, an event prop on them, like `onadd` or `onreaction`, gets no events until a client render. For now its React components listen in an effect instead, so only apps that use the raw elements are affected.",
    id: "react-custom-element-hydration-events",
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
    actual: 'The console shows `<span id="target" style="">Target</span>`.',
    context:
      "Its Anchor, Carousel, Rating and Tooltip components set CSS variables through the `style` prop. In React, an empty `style` attribute stays after the last variable is unset. Only a `[style]` selector, a DOM snapshot or a `MutationObserver` notices it.",
    expected:
      'The console shows `<span id="target">Target</span>`. This is the markup a first render without `style` gives.',
    id: "react-empty-style",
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
      "Open the reproduction link. StackBlitz installs the project, starts Vite and opens the page in its preview. To run it locally, run `npm install`, then `npm run dev`.",
      "Click **Unset the style**.",
      "Read the console.",
    ],
    summary:
      "When the `style` prop of an element changes from an object to `undefined`, React clears each property. But it leaves an empty `style` attribute. Solid, Svelte and Vue remove the attribute. `setValueForStyles` in react-dom has no path that calls `removeAttribute`.",
    title:
      "Setting the style prop to undefined leaves an empty style attribute",
    tracker: { kind: "github", repo: "facebook/react" },
    tracks: {
      test: "React leaves an empty style attribute when the style prop goes from an object to undefined",
    },
    workaround:
      "None: the components pass `undefined`, as they should, and the React notes of the four API tables say so.",
  },
  {
    actual:
      "`tsc` reports `error TS2339: Property 'selectedcontent' does not exist on type 'JSX.IntrinsicElements'.`",
    beforeFiling:
      "DefinitelyTyped fixes a types package sooner through a pull request than through a discussion. If you'd rather send a pull request, ask Claude to prepare one, as for the Vue fix.",
    context:
      "Its SelectButton component renders `<selectedcontent>`, the element that shows the chosen option in a customizable select. Every React app that renders a customizable select has to declare the element itself. For now the library's React package declares it.",
    expected:
      "The file type-checks with no errors, as it does without `<selectedcontent />`.",
    fix: "Add `selectedcontent` to the HTML elements of `JSX.IntrinsicElements` in `@types/react`, with the props of an `HTMLElement`.",
    id: "react-types-selectedcontent",
    issues: [],
    project: "DefinitelyTyped",
    search: ["selectedcontent", "customizable select react types"],
    seenIn: "@types/react 19.3.2; still in 19.3.4, the latest release",
    status: "to file",
    steps: [
      "Run `npm install react @types/react typescript`.",
      "Save the test case as `App.tsx`.",
      "Run `npx tsc --noEmit --jsx react-jsx --strict App.tsx`.",
    ],
    summary:
      "`JSX.IntrinsicElements` in `@types/react` has no `selectedcontent`. So `<selectedcontent />` doesn't type-check. A customizable select uses this element to show the chosen option.",
    title:
      "@types/react: <selectedcontent> is missing from JSX.IntrinsicElements",
    tracker: { kind: "github", repo: "DefinitelyTyped/DefinitelyTyped" },
    tracks: { test: "@types/react doesn't type <selectedcontent>" },
    workaround:
      "The `selectedcontent` entry in `packages/opui/react/elements.ts` declares it.",
  },
] satisfies UpstreamBug[]
