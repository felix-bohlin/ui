import type { TokenSection } from "../spec.ts"

export default {
  key: "breadcrumb",
  tier: "component",
  title: "Breadcrumb",
  tokens: [
    {
      description: { what: "Font size of a `Breadcrumb` with `.ui-small`" },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
      step: "small",
    },
    {
      description: { what: "Font size of a `Breadcrumb`" },
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        note: "The current page takes `--ui-text-strong`.",
        what: "Text color of the links and items of a `Breadcrumb` before the current page",
      },
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
