import type { TokenSection } from "../spec.ts"

export default {
  key: "elevation",
  tier: "global",
  title: "Elevation",
  tokens: {
    "--ui-shadow-control": {
      description:
        "Shadow of buttons with a variant (unless `--ui-button-shadow` is set), standalone `ToggleButton`, outlined `Chip` and fields. `none` by default, for themes that lift controls off the page.",
    },
    "--ui-shadow-surface": {
      description:
        "Shadow of tonal and outlined `Card` and `Accordion`, and of `Callout`. `none` by default, for themes that put every surface on the same plane.",
    },
    "--ui-shadow-source": {
      description:
        "Color of every shadow, with its base opacity. Each layer of `--ui-shadow-elevated`, `--ui-shadow-overlay`, `--ui-shadow-scroll` and `--ui-shadow-selected` adds its own opacity on top, with relative color. `oklch(0.268 0.003 265 / 1%)` in light mode and `oklch(0.11 0.01 259 / 20%)` in dark mode, also in `.ui-light` and `.ui-dark` parts of the page.",
      tier: "primitive",
    },
    "--ui-shadow-elevated": {
      description:
        "Shadow of elevated `Card` and `Accordion`. Five layers of `--ui-shadow-source`, which follows the color scheme, also in `.ui-light` and `.ui-dark` parts of the page.",
    },
    "--ui-shadow-overlay": {
      description:
        "Shadow of layers that float above the page: `Dialog` (unless `--ui-dialog-shadow` is set), `Drawer`, `Menu`, select pickers, toasts, the `FileUpload` error popover and the `Carousel` buttons. Five layers of `--ui-shadow-source`.",
    },
    "--ui-shadow-scroll": {
      description:
        "Shadow under the header and above the footer of a scrolled `Dialog` or `Drawer`, and under a sticky `Table` header. Six layers of `--ui-shadow-source`.",
    },
    "--ui-shadow-selected": {
      description:
        "Shadow of the selected tab in default and `.ui-filled` `Tabs`. `.ui-line` and `.ui-outlined` have none. One layer of `--ui-shadow-source`.",
    },
  },
} satisfies TokenSection
