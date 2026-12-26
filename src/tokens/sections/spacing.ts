import type { TokenSection } from "../spec.ts"

export default {
  key: "spacing",
  tier: "global",
  title: "Spacing",
  tokens: {
    "--ui-space-scale": {
      description:
        "Multiplier for the `--ui-space-*` scale, the gaps, padding and margins of containers such as cards, dialogs, forms and tables, and the padding and gaps of rich text. Controls follow `--ui-density` instead. See [Spacing](/guide/theming#spacing).",
      tier: "primitive",
    },
    "--ui-space-1": {
      description:
        "Spacing step 1, 0.25rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-2": {
      description:
        "Spacing step 2, 0.5rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-3": {
      description:
        "Spacing step 3, 0.75rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-4": {
      description:
        "Spacing step 4, 1rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-5": {
      description:
        "Spacing step 5, 1.25rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-6": {
      description:
        "Spacing step 6, 1.5rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-7": {
      description:
        "Spacing step 7, 1.75rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-8": {
      description:
        "Spacing step 8, 2rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-9": {
      description:
        "Spacing step 9, 2.25rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-10": {
      description:
        "Spacing step 10, 2.5rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-11": {
      description:
        "Spacing step 11, 2.75rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
    "--ui-space-12": {
      description:
        "Spacing step 12, 3rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
    },
  },
} satisfies TokenSection
