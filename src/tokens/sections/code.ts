import type { TokenSection } from "../spec.ts"

export default {
  key: "code",
  tier: "component",
  title: "Code",
  tokens: {
    "--ui-code-bg-color": {
      description:
        "Background of inline `code` in rich text and `Typography`. `--ui-text` at `--ui-code-bg-alpha-light` in light mode and `--ui-code-bg-alpha-dark` in dark mode, fainter with more contrast so the text stands out.",
    },
    "--ui-code-block-bg-color": {
      description:
        "Background of `pre.ui-code-block` and `pre` in rich text. `--ui-surface-inverse` in light mode and `--ui-surface-filled` in dark mode, so the block is dark in both.",
    },
    "--ui-code-block-text-color": {
      description:
        "Text color of `pre.ui-code-block` and `pre` in rich text. `--ui-on-inverse` in light mode and `--ui-text-strong` in dark mode, on `--ui-code-block-bg-color`.",
      promise: {
        against: ["--ui-code-block-bg-color"],
        ratio: 4.5,
      },
    },
    "--ui-code-border-color": {
      description:
        "Border of inline `code` in rich text, drawn inside it at `--ui-border-width` so it takes no space. When unset, inline code has no border.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
    },
    "--ui-code-text-color": {
      description:
        "Text color of inline `code` in rich text, outside links. When unset, it inherits the text color.",
      example: "var(--ui-critical-text)",
      kind: "opt-in",
    },
    "--ui-kbd-bg-color": {
      description:
        "Background of `.ui-kbd` and `kbd` in rich text. When unset, `--ui-surface-inverse`. Pair it with `--ui-kbd-text-color`.",
      fallback: "var(--ui-surface-inverse)",
      kind: "optional",
    },
    "--ui-kbd-border-color": {
      description:
        "Border of `.ui-kbd` and `kbd` in rich text, drawn inside it at `--ui-border-width` so it takes no space. When unset, there is no border.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
    },
    "--ui-kbd-font-size": {
      description:
        "Font size of `.ui-kbd` and `kbd` in rich text, in `em`, so a key scales with the text it sits in. When unset, each inherits its size.",
      example: "0.875em",
      kind: "opt-in",
    },
    "--ui-kbd-font-weight": {
      description:
        "Font weight of `.ui-kbd` and `kbd` in rich text. When unset, each inherits its weight.",
      example: "var(--ui-font-weight-heading)",
      kind: "opt-in",
    },
    "--ui-kbd-text-color": {
      description:
        "Text color of `.ui-kbd` and `kbd` in rich text. When unset, `--ui-on-inverse`.",
      fallback: "var(--ui-on-inverse)",
      kind: "optional",
    },
  },
} satisfies TokenSection
