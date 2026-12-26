import type { UpstreamBug } from "./types"

export const svelte = [
  {
    actual:
      'The line under the button reads `value attribute: "0", :indeterminate: false`. The bar shows 0%.',
    context:
      "Its Progress component shows a loading animation when it has no value. In Svelte, a bar that had a value and then loses it shows 0% instead of the animation. For now the component rebuilds the `<progress>` element every time its value is cleared.",
    expected:
      "The line under the button reads `value attribute: null, :indeterminate: true`. A progress bar without a value shows the loading animation.",
    id: "svelte-progress-value",
    issues: [
      {
        href: "https://github.com/sveltejs/svelte/issues/13686",
        note: "related, about `value={0}`",
      },
    ],
    playground: true,
    project: "Svelte",
    search: [
      "progress value undefined",
      "progress indeterminate",
      "progress value 0",
    ],
    seenIn: "svelte 5.59.1; still in 5.62.0, the latest release",
    status: "to file",
    steps: ["Click **Unset the value**.", "Read the line under the button."],
    summary:
      'When the `value` of a `<progress>` changes to `undefined`, Svelte sets `value="0"`. It should remove the attribute instead. Svelte treats `<progress>` like an `<input>`: `set_value` writes `""` to the `value` property, and the browser reads `""` as 0. With a spread it\'s the same: Svelte removes the attribute, then writes `""`.',
    title: "<progress> shows 0% when its value changes to undefined",
    tracker: { kind: "github", repo: "sveltejs/svelte" },
    tracks: {
      test: "Svelte writes an empty value to a <progress> whose value becomes undefined, with or without a spread, which reads as 0",
    },
    workaround:
      "`packages/opui/components/Progress/Progress.svelte` remounts its `<progress>` with `{#key}` when the value goes from set to unset.",
  },
] satisfies UpstreamBug[]
