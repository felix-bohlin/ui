import type { UpstreamBug } from "./types"

export const parse5 = [
  {
    actual: "`<select><option>a</option></select>`.",
    expected:
      "The output matches the input, as in Chromium, which parses this markup with the customizable select's parser rules.",
    fix: "Follow the HTML spec's tree construction for `select` since the customizable select, which no longer drops `button`, `div` and other elements inside a `select`.",
    id: "parse5-customizable-select",
    impact:
      "Tools built on parse5 (linters, formatters, server-side renderers, test normalizers) drop the button and the list of every customizable select.",
    issues: [],
    project: "parse5",
    search: ["customizable select", "selectedcontent", "select button div"],
    seenIn: "parse5 8.1.1, the latest release",
    status: "to file",
    steps: [
      "Run `npm install parse5@8.1.1`.",
      "Save the test case as `repro.mjs` and run `node repro.mjs`.",
    ],
    summary:
      "Parsing `<select><button><selectedcontent></selectedcontent></button><div><option>a</option></div></select>` drops the `button`, the `selectedcontent` and the `div`, keeping only the `option`. The HTML spec's parser keeps them since the customizable select.",
    title:
      "The parser drops the button, selectedcontent and div inside a select",
    tracker: { kind: "github", repo: "inikulin/parse5" },
    tracks: { test: "parse5 drops the button and div inside a select" },
    workaround:
      "`browserView` and `parse5View` in `scripts/html-tokens.mjs` skip the children of a select.",
  },
] satisfies UpstreamBug[]
