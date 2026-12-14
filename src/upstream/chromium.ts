import type { UpstreamBug } from "./types"

export const chromium = [
  {
    actual:
      "The console shows the error `focusgroup requires a recognized behavior token (toolbar, tablist, radiogroup, listbox, menu, menubar).` before the line the script logs.",
    expected:
      "Only the line the script logs: an element without `focusgroup` asks for no focusgroup, so there is no value to check.",
    id: "chromium-focusgroup-remove-error",
    impact:
      "A page that removes the attribute, or a test that copies markup and sorts its attributes by removing and adding them, as the update fixtures do, logs an error for every element that had one, such as each opui Menu.",
    issues: [],
    project: "Chromium",
    search: [
      "focusgroup requires a recognized behavior token",
      "focusgroup removeAttribute",
    ],
    seenIn:
      "Chromium 158.0.8127.88, which Playwright 1.63.0 runs with its Chrome for Testing refresh",
    status: "to file",
    steps: ["Open the test case and its console.", "Click Remove focusgroup."],
    summary:
      'A `<menu focusgroup="menu">` parses its value without a message. Removing the attribute with `removeAttribute("focusgroup")` logs the error for an unrecognized value, as if the attribute had been set to an empty string. Setting, changing and cloning the attribute log nothing.',
    title:
      "Removing the focusgroup attribute logs that it needs a recognized behavior token",
    tracker: { component: "Blink>HTML>Focus", kind: "chromium" },
    tracks: { engineBug: "CHROMIUM_FOCUSGROUP_REMOVE_ERROR" },
    workaround:
      "`src/fixtures/updates.ts` sorts the attributes of its markup copies in a document of their own, which has no console, and the repro in `tests/e2e/engines.spec.ts` is an expected failure in Chromium until it passes.",
  },
  {
    id: "chromium-selectedcontent-reset",
    impact:
      "Chrome before 158 shows the option the user picked after a form reset, as WebKit does. Until Playwright runs Chromium 158, the reset repro in `tests/e2e/engines.spec.ts` is an expected failure in the light project.",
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
