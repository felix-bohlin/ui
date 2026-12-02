import type { TokenSection } from "../spec.ts"

export default {
  key: "select",
  tier: "component",
  title: "Select",
  tokens: [
    {
      description:
        "Inset of the arrow of a `Select` field from its inline end. When unset, `--ui-space-4`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "arrow",
      property: "inset",
    },
    {
      description:
        "Color of the arrow of a `Select`. When unset, the select's text color: `--ui-select-text-color`, then `--ui-text-strong`.",
      extends: "--ui-select-text-color",
      kind: "optional",
      part: "arrow",
      property: "text-color",
      read: "var(--_select-text-color)",
    },
    {
      description:
        "Background of a `Select` field. When unset, `--ui-field-bg-color`, then `--ui-surface`, like the other fields. Filled selects and selects that show several options keep the field background. Pair it with `--ui-select-text-color`.",
      extends: "--ui-field-bg-color",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Size of the check on the chosen option in the select picker. When unset, `--ui-icon-size`, or `--ui-icon-size-small` in a dense field.",
      fallback: "var(--ui-icon-size)",
      kind: "optional",
      part: "check",
      property: "size",
      read: "var(--_start-size)",
    },
    {
      description:
        "Background of a group heading (the `label` or `legend` of a group) in the select picker. When unset, a shade of the picker background towards `--ui-text-strong`.",
      fallback:
        "color-mix(in oklch, var(--ui-surface-overlay) 94%, var(--ui-text-strong))",
      kind: "optional",
      part: "heading",
      property: "bg-color",
      read: "color-mix(in oklch, var(--_bg-color) 94%, var(--ui-text-strong))",
    },
    {
      description:
        "Font size of a group heading in the select picker. When unset, the option size: `--ui-list-item-font-size`, then `--ui-font-size-small`.",
      extends: "--ui-list-item-font-size",
      kind: "optional",
      part: "heading",
      property: "font-size",
    },
    {
      description:
        "Weight of a group heading in the select picker. When unset, `--ui-font-weight-emphasis`.",
      fallback: "var(--ui-font-weight-emphasis)",
      kind: "optional",
      part: "heading",
      property: "font-weight",
    },
    {
      description:
        "Text color of a group heading in the select picker. When unset, `--ui-text`.",
      fallback: "var(--ui-text)",
      kind: "optional",
      part: "heading",
      property: "text-color",
    },
    {
      description:
        "Background of the chosen option in the select picker. When unset, `--ui-selected`, then `--ui-primary` at `--ui-state-selected-alpha-accent`. `transparent` leaves the check alone to mark it. Pair it with `--ui-select-selected-text-color`.",
      fallback:
        "var(--ui-selected, oklch(from var(--ui-primary) l c h / var(--ui-state-selected-alpha-accent)))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description:
        "Text color of the chosen option in the select picker, and of its description. When unset, `--ui-on-selected`, then the option's own color.",
      fallback: "var(--ui-on-selected)",
      kind: "optional",
      property: "text-color",
      state: "selected",
    },
    {
      description:
        "Text and arrow color of a `Select` field, to pair with `--ui-select-bg-color`. When unset, `--ui-text-strong`. Filled selects and selects that show several options keep it.",
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
