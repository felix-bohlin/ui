import type { UpstreamBug } from "./types"

export const svelte = [
  {
    actual:
      '`value attribute: "0", :indeterminate: false`: the progress bar shows 0%.',
    expected:
      "`value attribute: null, :indeterminate: true`: without a value, a progress bar is indeterminate.",
    id: "svelte-progress-value",
    impact:
      "A progress bar that goes from a known value back to unknown shows 0% instead of the indeterminate animation.",
    issues: [
      {
        href: "https://github.com/sveltejs/svelte/issues/13686",
        note: "related, about `value={0}`",
      },
    ],
    project: "Svelte",
    search: [
      "progress value undefined",
      "progress indeterminate",
      "progress value 0",
    ],
    seenIn: "svelte 5.59.1; still in 5.60.2, the latest release",
    status: "to file",
    steps: [
      "Open the [Svelte Playground](https://svelte.dev/playground) and replace `App.svelte` with the test case.",
      "Click Unset the value and read the line below it.",
    ],
    summary:
      'Setting a `<progress>` element\'s `value` to `undefined` writes `value="0"` instead of removing the attribute. Svelte treats `<progress>` like an `<input>`: `set_value` writes `""` to the `value` property, and the spread path removes the attribute and then writes `""` too, which reads as 0.',
    title:
      'progress value={undefined} writes value="0" instead of removing the attribute',
    tracker: {
      kind: "github",
      newIssue: "https://github.com/sveltejs/svelte/issues/new/choose",
      repo: "sveltejs/svelte",
    },
    tracks: {
      test: "Svelte writes an empty value to a <progress> whose value becomes undefined, with or without a spread, which reads as 0",
    },
    workaround:
      "`packages/opui/components/Progress/Progress.svelte` remounts its `<progress>` with `{#key}` when the value goes from set to unset.",
  },
] satisfies UpstreamBug[]
