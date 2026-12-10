import type { UpstreamBug } from "./types"

export const chromium = [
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
      "None in the components. The reset repro in `tests/e2e/engines.spec.ts` expects the failure in Chromium before 158, the version `FIXED_IN` in `tests/expectations.ts` gives `CHROMIUM_SELECTEDCONTENT_RESET`.",
  },
] satisfies UpstreamBug[]
