import type { UpstreamBug } from "./types"

export const chromium = [
  {
    actual:
      "Before the script's line, the console shows this error: `focusgroup requires a recognized behavior token (toolbar, tablist, radiogroup, listbox, menu, menubar).`",
    context:
      "Its Menu and ToggleGroup components set the `focusgroup` attribute. When a ToggleGroup turns off `multiple`, it removes the attribute, and Chrome logs an error in the console. Any page that removes the attribute from a menu gets the same error.",
    expected:
      "The console shows only the script's line: `Removed the attribute. Any error above this line came from the removal.` An element without `focusgroup` has no value to check.",
    id: "chromium-focusgroup-remove-error",
    issues: [],
    project: "Chromium",
    search: [
      "focusgroup requires a recognized behavior token",
      "focusgroup removeAttribute",
    ],
    seenIn:
      "Chromium 158.0.8127.88 (Chrome for Testing), run by Playwright 1.63.0",
    status: "to file",
    steps: [
      "Open the test case.",
      "Open the console.",
      "Click **Remove focusgroup**.",
    ],
    summary:
      '`removeAttribute("focusgroup")` logs an error in the console. It is the error for an unrecognized value, as if the attribute were set to an empty string. Setting, changing or cloning the attribute logs nothing, and `<menu focusgroup="menu">` parses without a message.',
    title:
      "Removing the focusgroup attribute logs an error about a behavior token",
    tracker: { component: "Blink>HTML>Focus", kind: "chromium" },
    tracks: { engineBug: "CHROMIUM_FOCUSGROUP_REMOVE_ERROR" },
    workaround:
      "`src/fixtures/updates.ts` sorts the attributes of its markup copies in a document of their own, which has no console, `tests/e2e/updates.spec.ts` expects the error when an update turns off `multiple` on a ToggleGroup, which removes its `focusgroup`, and the repro in `tests/e2e/engines.spec.ts` is an expected failure in Chromium until it passes.",
  },
  {
    actual:
      "The table with `overflow: clip` has no border while the rows move. The border comes back when the transition ends. The table without `overflow: clip` keeps its border.",
    context:
      "Its SortableTable component animates its rows with a view transition when the table is sorted. A table with rounded corners needs `overflow: clip`, so in Chrome its border would disappear while the rows move. For now the component starts the transition on the element around the table.",
    expected:
      "Both tables keep their red border while the rows move. A `div` with `overflow: clip` also keeps its border in its own view transition.",
    id: "chromium-scoped-transition-table-border",
    issues: [],
    project: "Chromium",
    search: [
      "startViewTransition table border",
      "element-scoped view transition overflow clip border",
      "scoped view transition table",
    ],
    seenIn:
      "Chromium 158.0.8127.88 (Chrome for Testing), run by Playwright 1.63.0",
    status: "to file",
    steps: [
      "Open the test case.",
      "Click **Sort**.",
      "Watch the red borders of both tables while the rows move.",
    ],
    summary:
      "Call `table.startViewTransition()` on a table with `overflow: clip` (or `hidden`). The table's own border disappears until the transition ends. A table without `overflow: clip` keeps its border. A `div` with `overflow: clip` keeps its border too.",
    title:
      "A table with overflow: clip loses its border while table.startViewTransition() runs",
    tracker: { component: "Blink>ViewTransitions", kind: "chromium" },
    tracks: { engineBug: "CHROMIUM_SCOPED_TRANSITION_TABLE_BORDER" },
    workaround:
      "`packages/opui/elements/sortable-table.js` starts the transition on the `opui-sortable-table` element, which `sortable-table.css` makes `display: block`, instead of on the table, and the repro in `tests/e2e/engines.spec.ts` is an expected failure in Chromium until it passes.",
  },
  {
    context:
      "Its SelectButton component shows the chosen option with `<selectedcontent>`. In Chrome before 158, after a form reset, it still shows the option the user picked instead of the default one. Chrome 158 fixed this.",
    id: "chromium-selectedcontent-reset",
    issues: [],
    project: "Chromium",
    search: ["selectedcontent reset", "selectedcontent form reset"],
    seenIn:
      "Chromium 153.0.8010.12, which Playwright 1.63.0 runs; Chrome for Testing 158.0.8127.88 refreshes it",
    status: "fixed upstream",
    summary:
      "The bug of the `webkit-selectedcontent-reset` entry, with the same test case: after the user picks Apple and the form resets, `select.value` is back at `banana`, but `<selectedcontent>` keeps showing Apple. Unlike WebKit, Chromium 153 shows the right option when no option has the `selected` attribute. Chromium fixed it between 157 and 158, so there is nothing to file.",
    title:
      "<selectedcontent> keeps showing the picked option after a form reset returns the select to its default",
    tracker: { component: "Blink>Forms>Select", kind: "chromium" },
    tracks: { engineBug: "CHROMIUM_SELECTEDCONTENT_RESET" },
    workaround:
      "None in the components. The reset repro in `tests/e2e/engines.spec.ts` expects the failure in Chromium before 158, the `fixedIn` of `CHROMIUM_SELECTEDCONTENT_RESET` in `tests/expectations.ts`.",
  },
] satisfies UpstreamBug[]
