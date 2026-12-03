import type { TokenSection } from "../spec.ts"

export default {
  key: "accordion",
  tier: "component",
  title: "Accordion",
  tokens: [
    {
      description: { what: "Background of an `Accordion` without a variant" },
      fallback: "var(--ui-surface)",
      kind: "optional",
      property: "bg-color",
      read: "var(--_surface-bg-color)",
    },
    {
      description: {
        note: "Items in a group take the group's edge instead.",
        unset: "the accordion has no border",
        what: "Border of an `Accordion` without a variant, at `--ui-border-width`, with the `--ui-shadow-surface` shadow of the outlined variant",
      },
      example: "var(--ui-border-color)",
      kind: "opt-in",
      property: "border-color",
    },
    {
      description: {
        unset: "the panel inherits its size",
        what: "Font size of the `.ui-content` panel of an `Accordion`",
      },
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "content",
      property: "font-size",
    },
    {
      description: {
        unset:
          "`--ui-control-icon-size`; when both are unset, the marker keeps the size of its `width` and `height` attributes",
        what: "Size of the marker in an `Accordion` summary",
      },
      example: "var(--ui-icon-size)",
      fallback: "var(--ui-control-icon-size)",
      kind: "optional",
      part: "icon",
      presence: true,
      property: "size",
    },
    {
      description: {
        unset: "`--ui-card-padding`, else `--ui-space-4`",
        what: "Padding of the summary, panel and actions of an `Accordion`, also in a group",
      },
      extends: "--ui-card-padding",
      kind: "optional",
      presence: true,
      property: "padding",
    },
    {
      axis: "inline",
      description: {
        note: "Transparent accordions have none.",
        unset: "`--ui-accordion-padding`, then `--ui-card-padding`",
        what: "Horizontal padding of the summary, content and actions of an `Accordion` with a fill or border, also in a group",
      },
      extends: "--ui-accordion-padding",
      kind: "optional",
      presence: true,
      property: "padding",
      read: "var(--_padding)",
    },
    {
      description: {
        note: "Once a theme sets it, the panel pads its top like its sides, since the filled summary marks its own edge.",
        what: "Background of the `summary` of an `Accordion`, except in `.ui-transparent`",
      },
      example: "var(--ui-surface-tonal)",
      fallback: "transparent",
      kind: "optional",
      part: "summary",
      presence: true,
      property: "bg-color",
    },
    {
      description: {
        unset: "there is no line",
        what: "Line under the `summary` of an open `Accordion`, at `--ui-border-width`",
      },
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "summary",
      property: "border-color",
    },
    {
      description: {
        unset: "it inherits its size",
        what: "Font size of the `summary` of an `Accordion`",
      },
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "summary",
      property: "font-size",
    },
    {
      description: { what: "Font weight of the `summary` of an `Accordion`" },
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      part: "summary",
      property: "font-weight",
    },
    {
      description: {
        unset: "it keeps `--ui-accordion-summary-bg-color`",
        what: "Fill of the `summary` of an open `Accordion` outside `.ui-transparent`",
      },
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
      part: "summary",
      property: "bg-color",
      state: "open",
    },
    {
      description: {
        unset: "it keeps `--ui-accordion-summary-text-color`",
        what: "Text color of the `summary` of an open `Accordion` outside `.ui-transparent`",
      },
      example: "var(--ui-text-strong)",
      kind: "opt-in",
      part: "summary",
      property: "text-color",
      state: "open",
    },
    {
      axis: "block",
      description: {
        unset: "`--ui-accordion-padding`, then `--ui-card-padding`",
        what: "Vertical padding of the `summary` of an `Accordion`, and the space under its actions",
      },
      extends: "--ui-accordion-padding",
      kind: "optional",
      part: "summary",
      property: "padding",
      read: "var(--_padding)",
    },
    {
      description: {
        what: "Text color of the `summary` of an `Accordion`, except in `.ui-transparent`. Pair it with `--ui-accordion-summary-bg-color`",
      },
      fallback: "currentColor",
      kind: "optional",
      part: "summary",
      property: "text-color",
    },
  ],
} satisfies TokenSection
