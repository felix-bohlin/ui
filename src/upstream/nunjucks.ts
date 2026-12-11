import type { UpstreamBug } from "./types"

export const nunjucks = [
  {
    actual: "`<p>card</p>`: the body reads `label` from `card`.",
    expected:
      "`<p>page</p>`: a `{% call %}` body runs in the scope of the template that calls, as in Jinja2.",
    id: "nunjucks-call-scope",
    impact:
      "A macro library can't keep two macros in one template when one calls the other with a body.",
    issues: [],
    project: "Nunjucks",
    search: ["call caller scope", "call block variables macro", "caller set"],
    seenIn: "nunjucks 3.2.4, the latest release",
    status: "to file",
    steps: [
      "Run `npm install nunjucks@3.2.4`.",
      "Save the test case as `repro.mjs` and run `node repro.mjs`.",
    ],
    summary:
      "`page` sets `label` and calls `card` with a body that prints `label`. When both macros sit in one template, the body runs with the variables `card` set (and its `caller`) instead of those of `page`. With each macro in a template of its own, the body prints `page`.",
    title:
      "A {% call %} body runs with the set variables of the macro it calls when both macros sit in one template",
    tracker: { kind: "github", repo: "mozilla/nunjucks" },
    tracks: {
      test: "Nunjucks runs a {% call %} body with the set variables and caller of the macro it calls when both sit in one template",
    },
    workaround:
      "`nunjucksOutputs` in `scripts/component-nunjucks.mjs` writes each macro to a template of its own, which the one-macro check in `tests/unit/nunjucks.test.ts` holds, and the Nunjucks getting-started page says so.",
  },
] satisfies UpstreamBug[]
