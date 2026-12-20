import type { UpstreamBug } from "./types"

export const nunjucks = [
  {
    actual: "It prints `<p>card</p>`. The body reads `label` from `card`.",
    context:
      "Its components also ship as Nunjucks macros, and one macro can call another with a `{% call %}` body. When both macros sit in one template, the body sees the variables of the wrong macro. For now each macro ships in a template of its own.",
    expected:
      "It prints `<p>page</p>`. A `{% call %}` body runs in the scope of the template that calls, as in Jinja2.",
    id: "nunjucks-call-scope",
    issues: [],
    project: "Nunjucks",
    search: ["call caller scope", "call block variables macro", "caller set"],
    seenIn: "nunjucks 3.2.4, the latest release",
    status: "to file",
    steps: [
      "Run `npm install nunjucks@3.2.4`.",
      "Save the test case as `repro.mjs`.",
      "Run `node repro.mjs`.",
    ],
    summary:
      "In the test case, `page` sets `label` and calls `card` with a body that prints `label`. When both macros are in one template, the body runs in the scope of `card` instead: it reads the variables that `card` set. It should read the variables of `page`. When each macro is in a template of its own, the body prints `page`.",
    title:
      "A {% call %} body sees the called macro's variables when both macros are in one template",
    tracker: { kind: "github", repo: "mozilla/nunjucks" },
    tracks: {
      test: "Nunjucks runs a {% call %} body with the set variables and caller of the macro it calls when both sit in one template",
    },
    workaround:
      "`nunjucksOutputs` in `scripts/component-nunjucks.mjs` writes each macro to a template of its own, which the one-macro check in `tests/unit/nunjucks.test.ts` holds, and the Nunjucks getting-started page says so.",
  },
] satisfies UpstreamBug[]
