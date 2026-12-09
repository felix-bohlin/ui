import type { UpstreamBug } from "./types"

export const chromium = [
  {
    id: "chromium-selectedcontent-reset",
    impact:
      "Until Playwright ships Chromium 158, the reset repro in `tests/e2e/engines.spec.ts` fails in the light and dark projects. Chrome users before 158 see the stale option after a reset, as in WebKit.",
    issues: [],
    project: "Chromium",
    search: ["selectedcontent reset", "selectedcontent form reset"],
    seenIn:
      "Playwright's Chromium 153.0.8010.12 (Playwright 1.63.0). Chrome for Testing 158.0.8127.88 refreshes it.",
    status: "fixed upstream",
    summary:
      "The bug of the `webkit-selectedcontent-reset` entry, with the same test case: after the user picks Apple and the form resets, `select.value` is back at `banana`, but `<selectedcontent>` keeps showing Apple. Chromium fixed it between 157 and 158, so there is nothing to file.",
    title:
      "<selectedcontent> keeps showing the picked option after a form reset returns the select to its default",
    tracker: { component: "Blink>Forms>Select", kind: "chromium" },
    tracks: { engineBug: "CHROMIUM_SELECTEDCONTENT_RESET" },
    workaround:
      "None in the components. The reset repro in `tests/e2e/engines.spec.ts` is an expected failure in Chromium under `CHROMIUM_SELECTEDCONTENT_RESET`.",
  },
] satisfies UpstreamBug[]
