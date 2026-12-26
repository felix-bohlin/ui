import type { TokenSection } from "../spec.ts"

export default {
  key: "select",
  tier: "component",
  title: "Select",
  tokens: [
    {
      description: {
        what: "Inset of the arrow of a `Select` field from its inline end",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "arrow",
      property: "inset",
    },
    {
      description: { what: "Color of the arrow of a `Select`" },
      extends: "--ui-select-text-color",
      kind: "optional",
      override: {
        local:
          "--_select-text-color: var(--ui-select-text-color, var(--ui-text-strong))",
        reason:
          "the arrow inherits --_select-text-color from the .ui-field around the select, which field.css declares per variant: this is the one of a field that isn't filled",
      },
      part: "arrow",
      property: "text-color",
      read: "var(--_select-text-color)",
    },
    {
      description: {
        note: "Filled selects and selects that show several options keep the field background. Pair it with `--ui-select-text-color`.",
        what: "Background of a `Select` field",
      },
      extends: "--ui-field-bg-color",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        unset: "`--ui-icon-size`, or `--ui-icon-size-small` in a dense field",
        what: "Size of the check on the chosen option in the select picker",
      },
      fallback: "var(--ui-icon-size)",
      kind: "optional",
      override: {
        local: "--_start-size: var(--ui-icon-size)",
        reason:
          "the check inherits --_start-size from the picker, which list.css styles as a list and select.css shrinks in a dense field",
      },
      part: "check",
      property: "size",
      read: "var(--_start-size)",
      unscaled:
        "the checkmark, an icon sized like the `--ui-icon-size` steps, which follow neither primitive",
    },
    {
      description: {
        unset: "a shade of the picker background towards `--ui-text-strong`",
        what: "Background of a group heading (the `label` or `legend` of a group) in the select picker",
      },
      fallback:
        "color-mix(in oklch, var(--ui-surface-overlay, var(--ui-surface-raised)) 94%, var(--ui-text-strong))",
      kind: "optional",
      override: {
        local:
          "--_bg-color: var(--ui-surface-overlay, var(--ui-surface-raised))",
        reason:
          "a group heading sits in the picker, so it inherits the --_bg-color select.css declares on ::picker(select)",
      },
      part: "heading",
      property: "bg-color",
      read: "color-mix(in oklch, var(--_bg-color) 94%, var(--ui-text-strong))",
    },
    {
      description: {
        what: "Font size of a group heading in the select picker",
      },
      extends: "--ui-list-item-font-size",
      kind: "optional",
      part: "heading",
      property: "font-size",
    },
    {
      description: { what: "Weight of a group heading in the select picker" },
      fallback: "var(--ui-font-weight-emphasis)",
      kind: "optional",
      part: "heading",
      property: "font-weight",
    },
    {
      description: {
        what: "Text color of a group heading in the select picker",
      },
      fallback: "var(--ui-text)",
      kind: "optional",
      part: "heading",
      property: "text-color",
    },
    {
      description: {
        note: "`transparent` leaves the check alone to mark it. Pair it with `--ui-select-selected-text-color`.",
        unset:
          "`--ui-selected`, then `--ui-primary` at `--ui-state-selected-alpha-accent`",
        what: "Background of the chosen option in the select picker",
      },
      fallback:
        "var(--ui-selected, oklch(from var(--ui-primary) l c h / var(--ui-state-selected-alpha-accent)))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description: {
        unset: "`--ui-on-selected`, then the option's own color",
        what: "Text color of the chosen option in the select picker, and of its description",
      },
      fallback: "var(--ui-on-selected)",
      kind: "optional",
      override: {
        bareFallback: true,
        reason:
          "the option reads --_selected-text-color with currentColor as its own fallback, so with both unset it keeps its color",
      },
      property: "text-color",
      state: "selected",
    },
    {
      description: {
        note: "Filled selects and selects that show several options keep it.",
        what: "Text and arrow color of a `Select` field, to pair with `--ui-select-bg-color`",
      },
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
