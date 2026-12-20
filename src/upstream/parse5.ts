import type { UpstreamBug } from "./types"

export const parse5 = [
  {
    actual: "The `output:` line reads `<select><option>a</option></select>`.",
    context:
      "Its SelectButton component renders the `<button>` of a customizable select. Tools built on parse5, like linters, formatters, server-side renderers and test helpers, drop the button and the list of every customizable select. For now its own HTML checks skip the children of a `<select>`.",
    expected:
      "The `output:` line matches the `input:` line, as in Chromium. Chromium parses this markup with the parser rules of the customizable select.",
    fix: "Follow the HTML spec's tree construction for `select`, as changed for the customizable select. It no longer drops `button`, `div` and other elements inside a `select`.",
    id: "parse5-customizable-select",
    issues: [],
    project: "parse5",
    search: ["customizable select", "selectedcontent", "select button div"],
    seenIn: "parse5 8.1.1, the latest release",
    status: "to file",
    steps: [
      "Run `npm install parse5@8.1.1`.",
      "Save the test case as `repro.mjs`.",
      "Run `node repro.mjs`.",
    ],
    summary:
      "parse5 drops the elements a customizable select allows inside a `select`. Parsing `<select><button><selectedcontent></selectedcontent></button><div><option>a</option></div></select>` keeps only the `option`. It drops the `button`, the `selectedcontent` and the `div`. The HTML spec's parser keeps them since the customizable select.",
    title:
      "The parser drops <button>, <selectedcontent> and <div> inside a <select>",
    tracker: { kind: "github", repo: "inikulin/parse5" },
    tracks: { test: "parse5 drops the button and div inside a select" },
    workaround:
      "`browserView` and `parse5View` in `scripts/html-tokens.mjs` skip the children of a select.",
  },
] satisfies UpstreamBug[]
