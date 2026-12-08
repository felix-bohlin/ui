import type { TokenSection } from "../spec.ts"

export default {
  key: "overlays",
  tier: "global",
  title: "Overlays",
  tokens: {
    "--ui-backdrop-filter-control": {
      description: {
        note: "A button inside a `Dialog`, `Drawer`, `Menu`, `TabBar`, `Toolbar` or toast keeps `none`, since the surface behind it already filters the page.",
        what: "A `backdrop-filter` for `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal`, such as `blur(1px)`, for a translucent fill",
      },
      fallback: "none",
      kind: "optional",
    },
    "--ui-backdrop-filter-overlay": {
      description: {
        note: "Pair it with a translucent `--ui-surface-overlay` and `--ui-toast-bg-color`.",
        what: "A `backdrop-filter` for what floats over the page, such as `blur(0.5rem) saturate(1.8)`: elevated dialogs, drawers, menus, the select picker, toasts, `TabBar` and `Toolbar`",
      },
      fallback: "none",
      kind: "optional",
    },
    "--ui-backdrop-filter-scroll-edge": {
      description: {
        note: "It fades out with the tint of the band, so content blurs most at the edge of the scroll area.",
        what: "A `backdrop-filter` for the content that scrolls under `.ui-layout-scroll-edge`, such as `blur(0.5rem)`",
      },
      fallback: "none",
      kind: "optional",
    },
    "--ui-backdrop-blur": {
      description: "Blur radius behind an open `Dialog` or `Drawer`.",
    },
    "--ui-backdrop-bg-color": {
      description:
        "Overlay color behind an open `Dialog` or `Drawer`. `--ui-text` at 50% in light mode, and half the lightness of `--ui-surface` at 50% in dark mode.",
    },
  },
} satisfies TokenSection
