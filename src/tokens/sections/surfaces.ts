import type { TokenSection } from "../spec.ts"

export default {
  key: "surfaces",
  tier: "global",
  title: "Surfaces",
  tokens: {
    "--ui-surface": {
      description: "Page and card background.",
    },
    "--ui-surface-raised": {
      description:
        "Background of elevated cards and accordions, and of the overlays while `--ui-surface-overlay` is unset.",
    },
    "--ui-surface-filled": {
      description:
        "Background of filled areas: lists, `.ui-filled` progress and range tracks, table headers and footers, and hovered table rows.",
    },
    "--ui-surface-inverse": {
      description:
        "Background of `Tooltip`, the `Carousel` buttons and `kbd`, `var`, `.ui-kbd` and `.ui-var`, inverted against the page.",
    },
    "--ui-surface-tonal": {
      description: "Background of tonal variants.",
    },
    "--ui-surface-tonal-hover": {
      description:
        "Hover fill of a `--ui-surface-tonal` surface: clickable `Chip`s, a filled `Field` and tonal `Button`s with `--ui-button-hover: shade-all`. Derived from `--ui-surface-tonal`, darker in light mode and lighter in dark mode.",
    },
    "--ui-surface-image": {
      description: {
        note: "It spans the whole page and scrolls with it, so give gradient stops a length to keep a glow at the top. Contrast checks measure text against `--ui-surface`, so keep the image close to it. More contrast drops it.",
        what: "An image, such as a gradient, painted over `--ui-surface` on the page (`html`)",
      },
      fallback: "none",
      kind: "optional",
    },
    "--ui-surface-overlay": {
      description: {
        unset:
          "`--ui-surface-raised`, so overlays and elevated cards share one surface until a theme parts them",
        what: "Background of what floats over the page: elevated dialogs, drawers, menus, popovers, the select picker and the popovers of `Copy` and `FileUpload`",
      },
      fallback: "var(--ui-surface-raised)",
      kind: "optional",
    },
    "--ui-surface-image-raised": {
      description: {
        note: "Contrast checks measure text against `--ui-surface-raised`, so keep the image close to it. More contrast drops it.",
        what: "An image, such as a gradient, painted over `--ui-surface-raised` on elevated cards and accordions, and on the overlays",
      },
      fallback: "none",
      kind: "optional",
    },
  },
} satisfies TokenSection
