import type { TokenSection } from "../spec.ts"

export default {
  key: "borders",
  tier: "global",
  title: "Borders",
  tokens: {
    "--ui-border-width": {
      description: "Default border width for components that draw a border.",
    },
    "--ui-border-width-large": {
      description:
        "Width of emphasized rules: the head and foot rules of rich text tables, the `AvatarGroup` ring, the `Badge` border, the neutral `Chip` dot, the dotted `DescriptionList` rule, the `Tabs` indicator, the bar on a selected `List` row, the `Spinner` ring, and at one and a half times, the blockquote bar.",
    },
    "--ui-radius": {
      description:
        "Corner radius for every component: cards, callouts, menus, buttons and fields follow it, and small parts like `kbd`, tooltips and checkboxes never get rounder than it. Set it to `0` for square corners. Takes a single length.",
    },
    "--ui-radius-round": {
      description:
        "The pill radius for round buttons, avatars, badges, the chip dot, radios, switches, the range track and the carousel buttons and markers.",
    },
    "--ui-radius-large": {
      description:
        "Largest step of the radius scale, for your own large surfaces that want more rounding than controls. `--ui-radius` times 1.5, so `0` still squares it. No component reads it.",
      tier: "scale",
      tierReason:
        "no component reads this step: it is there for your own large surfaces, a scale step beside the steps the components read",
    },
    "--ui-radius-small": {
      description:
        "Corner radius of small parts: `kbd`, inline `code`, `mark`, `var`, `Tooltip`, the file input and a `rounded` `Avatar`. `--ui-radius`, capped at 5px.",
    },
    "--ui-radius-x-small": {
      description:
        "Corner radius of the `Checkbox` box. `--ui-radius`, capped at 2px.",
    },
    "--ui-corner-shape": {
      description: {
        note: "A squircle looks less rounded than a round corner of the same radius, so raise the radii with it where `corner-shape` works, as liquid-glass does at 1.75 times.",
        what: "Shape of the rounded corners of surfaces and fields: `Accordion`, `Callout`, `Card`, the `Carousel` media, choice cards, code blocks, `Dialog`, `Drawer`, fields, the `FileUpload` drop zone, thumbnails and error popover, `List` and its rows, `Menu`, a `Message` with `--ui-message-radius`, the `OneTimeCode` boxes, the select picker, `Table` and toasts, such as `squircle` for Apple's continuous corners. Buttons, chips, tabs, toolbars, switches and the other parts that can be capsules or circles keep round corners",
      },
      fallback: "round",
      kind: "optional",
    },
    "--ui-border-color": {
      description:
        "Default border color for cards, lists, tables and dividers, on the page and inside every raised or filled surface. `--ui-text-strong` at `--ui-border-strength-light` or `--ui-border-strength-dark` over transparent, so it reads the same on every surface.",
    },
    "--ui-border-color-raised": {
      description: {
        note: "The borders inside a raised surface are `--ui-border-color`.",
        unset:
          "each keeps its own edge: cards, accordions and dialogs the page background, so they stay visible on tonal surfaces, callouts their own fill, and drawers, menus and the picker `--ui-border-color`",
        what: "The edge of every raised surface: tonal and elevated `Card`, `Accordion` and `Dialog`, tonal `Callout` without a severity, filled `Callout`, `Drawer`, `Menu` and the select picker. Set it to outline them all at once, or to `transparent` to drop their edges",
      },
      example: "var(--ui-border-color)",
      kind: "optional",
      perComponent: true,
    },
  },
} satisfies TokenSection
