import type { TokenSection } from "../spec.ts"

export default {
  key: "contrast",
  tier: "primitive",
  title: "Contrast",
  tokens: {
    "--ui-contrast": {
      description:
        "`more` tightens the contrast primitives (`--ui-text-strength-*`, `--ui-text-disabled-strength`, `--ui-border-strength-*`, `--ui-field-border-strength`, `--ui-code-bg-strength-*`, `--ui-state-active-alpha-dark`, `--ui-state-selected-alpha-accent` and `--ui-focus-ring-width`) and the lightness and chroma limits the global color tokens are derived within, and every global token derived from them follows. Set to `more` under `prefers-contrast: more` or by `.ui-contrast-more`. Components read it in style queries for shape changes. See [Contrast](/guide/theming#contrast).",
      kind: "switch",
      options: ["more", "normal"],
    },
    "--ui-border-strength-dark": {
      description:
        "How much of `--ui-text-strong` shows through `--ui-border-color` in dark mode. `11%`, and `55%` with more contrast.",
    },
    "--ui-border-strength-light": {
      description:
        "How much of `--ui-text-strong` shows through `--ui-border-color` in light mode. `17%`, and `55%` with more contrast.",
    },
    "--ui-code-bg-strength-dark": {
      description:
        "Opacity of `--ui-code-bg-color`, the inline `code` background, in dark mode. `10%`, and `6%` with more contrast.",
    },
    "--ui-code-bg-strength-light": {
      description:
        "Opacity of `--ui-code-bg-color`, the inline `code` background, in light mode. `12%`, and `6%` with more contrast.",
    },
    "--ui-control-accent-max-chroma-dark": {
      description:
        "The most chroma a control's accent color keeps in dark mode where it colors text or a mark: `Button` text, the `Checkbox`, `Radio` and `Switch` mark and `Copy` text, whichever optional accent token sets the color. `0.1`.",
    },
    "--ui-control-accent-min-lightness-dark": {
      description:
        "The least lightness a control's accent color has in dark mode where it colors text or a mark, like `--ui-control-accent-max-chroma-dark`. `0.8`, and `0.9` with more contrast, so a dark accent from an optional accent token still reads on a dark surface.",
    },
    "--ui-field-border-strength": {
      description:
        "How much of `--ui-text-strong` shows through `--ui-field-border-color`. `50%`, and `70%` with more contrast.",
    },
    "--ui-intent-fill-max-lightness": {
      description:
        "The most lightness `--ui-critical-fill`, `--ui-info-fill`, `--ui-neutral-fill` and `--ui-success-fill` keep, so `--ui-on-fill` text reads on them. `0.48`. More contrast darkens them, whatever a theme sets, to a relative luminance of `0.085` or less, so the text reaches 7:1 at any hue and chroma. A theme whose brand fills are lighter raises it instead of pinning each fill, as `govuk.css` sets `0.56`, and keeps `--ui-on-fill` readable on them.",
    },
    "--ui-text-disabled-strength": {
      description:
        "How much of `--ui-text` is mixed into `--ui-surface` for `--ui-text-disabled`. `50%`, and `60%` with more contrast.",
    },
    "--ui-text-strength-dark": {
      description:
        "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in dark mode. `80%`, and `90%` with more contrast.",
    },
    "--ui-text-strength-light": {
      description:
        "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in light mode. `87%`, and `90%` with more contrast.",
    },
  },
} satisfies TokenSection
