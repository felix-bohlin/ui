import type { TokenSection } from "../spec.ts"

export default {
  key: "breadcrumb",
  tier: "component",
  title: "Breadcrumb",
  tokens: [
    {
      description:
        "Font size of a `Breadcrumb`. When unset, `--ui-font-size-body`.",
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Text color of the links and items of a `Breadcrumb` before the current page. When unset, `--ui-text-subtle`. The current page takes `--ui-text-strong`.",
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
