import type { TokenSection } from "../spec.ts"

export default {
  key: "accordion",
  tier: "component",
  title: "Accordion",
  tokens: [
    {
      description:
        "Background of an `Accordion` without a variant. When unset, `--ui-surface`.",
      fallback: "var(--ui-surface)",
      kind: "optional",
      property: "bg-color",
      read: "var(--_surface-bg-color)",
    },
    {
      description:
        "Border of an `Accordion` without a variant, at `--ui-border-width`, with the `--ui-shadow-surface` shadow of the outlined variant. When unset, the accordion has no border. Items in a group take the group's edge instead.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
      property: "border-color",
    },
    {
      description:
        "Font size of the `.ui-content` panel of an `Accordion`. When unset, the panel inherits its size.",
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "content",
      property: "font-size",
    },
    {
      description:
        "Size of the marker in an `Accordion` summary. When unset, `--ui-control-icon-size`; when both are unset, the marker keeps the size of its `width` and `height` attributes.",
      example: "var(--ui-icon-size)",
      fallback: "var(--ui-control-icon-size)",
      kind: "optional",
      part: "icon",
      presence: true,
      property: "size",
    },
    {
      description:
        "Padding of the summary, panel and actions of an `Accordion`, also in a group. When unset, `--ui-card-padding`, else `--ui-space-4`.",
      extends: "--ui-card-padding",
      kind: "optional",
      presence: true,
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Horizontal padding of the summary, content and actions of an `Accordion` with a fill or border, also in a group. When unset, `--ui-accordion-padding`, then `--ui-card-padding`. Transparent accordions have none.",
      extends: "--ui-accordion-padding",
      kind: "optional",
      presence: true,
      property: "padding",
      read: "var(--_padding)",
    },
    {
      description:
        "Background of the `summary` of an `Accordion`, except in `.ui-transparent`. When unset, `transparent`. Once a theme sets it, the panel pads its top like its sides, since the filled summary marks its own edge.",
      example: "var(--ui-surface-tonal)",
      fallback: "transparent",
      kind: "optional",
      part: "summary",
      presence: true,
      property: "bg-color",
    },
    {
      description:
        "Line under the `summary` of an open `Accordion`, at `--ui-border-width`. When unset, there is no line.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "summary",
      property: "border-color",
    },
    {
      description:
        "Font size of the `summary` of an `Accordion`. When unset, it inherits its size.",
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "summary",
      property: "font-size",
    },
    {
      description:
        "Font weight of the `summary` of an `Accordion`. When unset, `--ui-font-weight-heading`.",
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      part: "summary",
      property: "font-weight",
    },
    {
      description:
        "Fill of the `summary` of an open `Accordion` outside `.ui-transparent`. When unset, it keeps `--ui-accordion-summary-bg-color`.",
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
      part: "summary",
      property: "bg-color",
      state: "open",
    },
    {
      description:
        "Text color of the `summary` of an open `Accordion` outside `.ui-transparent`. When unset, it keeps `--ui-accordion-summary-text-color`.",
      example: "var(--ui-text-strong)",
      kind: "opt-in",
      part: "summary",
      property: "text-color",
      state: "open",
    },
    {
      axis: "block",
      description:
        "Vertical padding of the `summary` of an `Accordion`, and the space under its actions. When unset, `--ui-accordion-padding`, then `--ui-card-padding`.",
      extends: "--ui-accordion-padding",
      kind: "optional",
      part: "summary",
      property: "padding",
      read: "var(--_padding)",
    },
    {
      description:
        "Text color of the `summary` of an `Accordion`, except in `.ui-transparent`. Pair it with `--ui-accordion-summary-bg-color`. When unset, the summary inherits its color.",
      fallback: "currentColor",
      kind: "optional",
      part: "summary",
      property: "text-color",
    },
  ],
} satisfies TokenSection
