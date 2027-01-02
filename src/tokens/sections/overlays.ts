import type { TokenSection } from "../spec.ts"

export default {
  key: "overlays",
  tier: "global",
  title: "Overlays",
  tokens: {
    "--ui-backdrop-blur": {
      description: "Blur radius behind an open `Dialog` or `Drawer`.",
    },
    "--ui-backdrop-bg-color": {
      description:
        "Overlay color behind an open `Dialog` or `Drawer`. `--ui-text` at 50% in light mode, and half the lightness of `--ui-surface` at 50% in dark mode.",
    },
  },
} satisfies TokenSection
