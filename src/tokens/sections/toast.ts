import type { TokenSection } from "../spec.ts"

export default {
  key: "toast",
  tier: "component",
  title: "Toast",
  tokens: [
    {
      description: {
        unset:
          "toasts take the callout fills: `--ui-callout-bg-color` without a severity and the severity's tint with one",
        what: "Background of every toast, whatever its severity, with an edge in the same color unless `--ui-border-color-raised` is set",
      },
      example: "var(--ui-surface-inverse)",
      kind: "opt-in",
      property: "bg-color",
    },
    {
      description: { what: "Font size of a toast's text" },
      extends: "--ui-callout-font-size",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        what: "Gap between the icon, text and buttons of a toast",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "inline",
      description: { what: "Most width of a toast" },
      fallback: "24rem",
      kind: "optional",
      max: true,
      property: "size",
    },
    {
      axis: "block",
      description: { what: "Block padding of a toast" },
      extends: "--ui-callout-padding-block",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: { what: "Inline padding of a toast" },
      extends: "--ui-callout-padding-inline",
      kind: "optional",
      property: "padding",
    },
    {
      description: { what: "Corner radius of a toast" },
      extends: "--ui-callout-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description: { what: "Shadow of a toast" },
      fallback: "var(--ui-shadow-overlay)",
      kind: "optional",
      property: "shadow",
    },
    {
      description: {
        unset: "toasts take the callout colors",
        what: "Text color of every toast, whatever its severity, also for its icon and buttons, to pair with `--ui-toast-bg-color`",
      },
      example: "var(--ui-on-inverse)",
      kind: "opt-in",
      property: "text-color",
    },
  ],
} satisfies TokenSection
