import type { TokenSection } from "../spec.ts"

export default {
  key: "text",
  tier: "global",
  title: "Text",
  tokens: {
    "--ui-text-strong": {
      description:
        "Strongest text color, for headings, labels and values. Body text is `--ui-text`.",
      promise: {
        against: ["--ui-surface"],
        ratio: 4.5,
      },
    },
    "--ui-text": {
      description:
        "Body text color. `--ui-text-strong` mixed into `--ui-surface` at `--ui-text-strength-light` or `--ui-text-strength-dark`.",
      promise: {
        against: ["--ui-surface"],
        ratio: 4.5,
      },
    },
    "--ui-text-subtle": {
      description:
        "Secondary text: placeholders, field helper text, captions, overlines, descriptions in `List` and `Menu` items, unselected `Tabs` labels and `Table` captions. `--ui-text` unless a theme sets it.",
      promise: {
        against: ["--ui-surface"],
        ratio: 4.5,
      },
    },
    "--ui-text-disabled": {
      description:
        "Text color of disabled buttons and chips. `--ui-text` mixed into `--ui-surface` at `--ui-text-disabled-strength`. Also the label and border of an unchecked disabled `ToggleButton`.",
    },
    "--ui-on-inverse": {
      description: "Text color on `--ui-surface-inverse`.",
      promise: {
        against: ["--ui-surface-inverse"],
        ratio: 4.5,
      },
    },
    "--ui-on-fill": {
      description:
        "Text on an intent fill: `--ui-critical-fill`, `--ui-info-fill`, `--ui-neutral-fill` and `--ui-success-fill` for critical `Button`s and the critical, info, neutral and success `Badge`, and `--ui-choice-checked-accent` and `--ui-choice-invalid-accent` for the checked and invalid choice marks. Near-white in both modes. Not `--ui-palette-on-strong`, which turns dark in dark mode for the light `--ui-palette-strong`.",
      promise: {
        against: [
          "--ui-critical-fill",
          "--ui-info-fill",
          "--ui-neutral-fill",
          "--ui-palette-fill",
          "--ui-success-fill",
        ],
        ratio: 4.5,
      },
    },
    "--ui-description-text-color": {
      description: {
        unset:
          "each keeps its own color: the header paragraph inherits, and severities and filled callouts keep theirs",
        what: "Color of the paragraph under the title in `Card`, `Accordion`, `Dialog` and `Drawer` headers, and of what follows the heading in the content of a `Callout` without a severity",
      },
      example: "var(--ui-text-subtle)",
      kind: "opt-in",
    },
  },
} satisfies TokenSection
