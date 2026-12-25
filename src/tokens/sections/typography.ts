import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "typography",
  tier: "global",
  title: "Typography",
  tokens: {
    "--ui-font-family-body": {
      description:
        "Font family for body text, fields and buttons. `system-ui, sans-serif` by default.",
    },
    "--ui-font-family-code": {
      description:
        "Font family for `code`, `kbd`, `samp` and `pre` in rich text, `.ui-kbd`, `.ui-samp`, `.ui-var`, code blocks and `kbd` in buttons and lists. A monospace stack by default.",
    },
    "--ui-font-family-code-inline": {
      description: {
        note: "Code blocks keep `--ui-font-family-code`.",
        what: "Font family of inline `code` in rich text",
      },
      fallback: "var(--ui-font-family-code)",
      kind: "optional",
    },
    "--ui-font-family-heading": {
      description: {
        what: "Font family for `h1`–`h6` and the `.ui-h1`–`.ui-h6` classes",
      },
      fallback: "var(--ui-font-family-body)",
      kind: "optional",
    },
    "--ui-font-family-kbd": {
      description: {
        what: "Font of `.ui-kbd`, `kbd` in rich text and the shortcuts in a `Menu`",
      },
      extends: "--ui-font-family-code-inline",
      kind: "optional",
    },
    "--ui-font-scale": {
      description:
        "Multiplier for every text size: `--ui-font-size-caption` to `--ui-font-size-large`, the headings, and every font size a theme writes as `calc(<length> * var(--ui-font-scale))`. The `--ui-font-size-100` to `--ui-font-size-900` steps keep their size. Controls keep their height, which follows `--ui-density`. See [Text size](/guide/theming#text-size).",
      tier: "primitive",
    },
    "--ui-font-size-100": {
      description:
        "The smallest step of the type scale, 12px. `--ui-font-size-caption` reads it. Set the steps to reshape every size at once, or a type token such as `--ui-font-size-body` to move one.",
      tier: "scale",
    },
    "--ui-font-size-200": {
      description: "Type scale step, 14px. `--ui-font-size-small` reads it.",
      tier: "scale",
    },
    "--ui-font-size-300": {
      description:
        "Type scale step, 16px. `--ui-font-size-body`, `--ui-font-size-control` and `--ui-font-size-h6` read it.",
      tier: "scale",
    },
    "--ui-font-size-400": {
      description:
        "Type scale step, 18px. `--ui-font-size-h5` reads it, and `--ui-font-size-h4` grows from it.",
      tier: "scale",
    },
    "--ui-font-size-500": {
      description:
        "Type scale step, 20px. `--ui-font-size-large` reads it, `--ui-font-size-h3` grows from it and `--ui-font-size-h4` grows to it.",
      tier: "scale",
    },
    "--ui-font-size-600": {
      description:
        "Type scale step, 24px. `--ui-font-size-h2` grows from it and `--ui-font-size-h3` grows to it.",
      tier: "scale",
    },
    "--ui-font-size-700": {
      description: "Type scale step, 32px. `--ui-font-size-h1` grows from it.",
      tier: "scale",
    },
    "--ui-font-size-800": {
      description: "Type scale step, 40px. `--ui-font-size-h2` grows to it.",
      tier: "scale",
    },
    "--ui-font-size-900": {
      description:
        "The largest step of the type scale, 56px. `--ui-font-size-h1` grows to it.",
      tier: "scale",
    },
    "--ui-font-size-control-x-small": {
      description: {
        what: "Font size of a `Button`, `Field` and `ToggleButton` with `.ui-x-small`",
      },
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
    },
    "--ui-font-size-control-small": {
      description: {
        what: "Font size of a `Button`, `Field` and `ToggleButton` with `.ui-small`",
      },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
    },
    "--ui-font-size-control-large": {
      description: {
        unset:
          "each keeps its default size: `--ui-font-size-control`, and for fields `--ui-field-font-size` first",
        what: "Font size of a `Button`, `Field` and `ToggleButton` with `.ui-large`",
      },
      example: "var(--ui-font-size-control)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-fluid-min-inline-size": {
      description:
        "Viewport inline size where `--ui-fluid-progress` starts at 0 and the fluid heading sizes at their minimum, 20rem.",
      tier: "primitive",
    },
    "--ui-fluid-max-inline-size": {
      description:
        "Viewport inline size where `--ui-fluid-progress` reaches 1 and the fluid heading sizes their maximum, 48rem.",
      tier: "primitive",
    },
    "--ui-font-weight-body": {
      description:
        "Font weight for body text, `List` text and `Button` keyboard shortcuts.",
    },
    "--ui-font-weight-emphasis": {
      description: "Font weight for badges, overlines and group labels.",
    },
    "--ui-font-weight-label": {
      description: "Font weight for labels, table headers and titles.",
    },
    "--ui-font-weight-heading": {
      description: "Font weight for headings, buttons and terms.",
    },
    "--ui-letter-spacing-caps": {
      description:
        "Letter spacing of uppercase text: overlines and the first paragraph of an `hgroup`.",
    },
    "--ui-letter-spacing-display": {
      description: "Letter spacing of `h1` and `h2`, tighter than the body.",
    },
    "--ui-letter-spacing-heading": {
      description:
        "Letter spacing of `h3` and `h4`, slightly tighter than the body.",
    },
    "--ui-line-height-tight": {
      description:
        "Line height of single-line controls and dense text: field inputs, dense `Table` cells, the `Stat` value, `Tooltip`, `Card` captions and keyboard hints in buttons.",
    },
    "--ui-line-height-compact": {
      description:
        "Line height of short text that isn't page prose: `Checkbox`, `Radio` and `Switch` labels, field start and end text, form descriptions, captions, the lead paragraph, `List` text, the `Stat` label and description and the `Stepper` description. Page text uses `--ui-line-height-body`.",
    },
    "--ui-line-height-body": {
      description:
        "Line height of the page text set on `html`, and of `Tabs` labels.",
    },
    "--ui-rich-text-line-height": {
      description: {
        unset:
          "rich text keeps the line height around it, `--ui-line-height-body` on the page",
        what: "Line height of `.ui-rich-text`, for themes whose prose is looser than their interface text",
      },
      example: "var(--ui-line-height-body)",
      kind: "opt-in",
      tier: "component",
    },
    "--ui-rhythm-step": {
      description:
        "Vertical rhythm unit. Rich text margins and heading line heights round to it.",
    },
    "--ui-rich-text-flow-gap": {
      description: {
        unset: "`1.25em` of the rich text font size",
        what: "Space between paragraphs, lists, blockquotes, tables, `details` and `address` in `.ui-rich-text`, rounded to `--ui-rhythm-step`. Headings, code blocks, figures and `hr` take multiples of it, with more room above headings than below",
      },
      fallback: "1.25em",
      kind: "optional",
      tier: "component",
    },
    "--ui-rich-text-heading-margin-block-start": {
      description: {
        note: "A heading group keeps its own spacing.",
        unset:
          "each level takes a multiple of `--ui-rich-text-flow-gap`: 3 above `h1` and `h2`, 2 above `h3` and 1.5 above `h4` to `h6`",
        what: "Space above `h1` to `h6` in `.ui-rich-text`, rounded to `--ui-rhythm-step` and never less than `--ui-rich-text-flow-gap` unless it follows another heading, so a heading keeps that gap after a block without a margin, like a card. It overlaps the margin of the block before, so `0px` leaves the paragraph gap. Give a length: a unitless `0` drops both margins. `em` is the heading's own font size, so larger headings get more room, and `rem` gives every level the same space",
      },
      example: "1.5em",
      fallback: "var(--_flow-gap) * var(--_flow-before)",
      kind: "optional",
      tier: "component",
    },
    "--ui-rich-text-heading-margin-block-end": {
      description: {
        note: "A heading group keeps its own spacing.",
        unset:
          "each level takes a multiple of `--ui-rich-text-flow-gap`: 1 under `h1`, 0.75 under `h2` and 0.5 under `h3` to `h6`",
        what: "Space below `h1` to `h6` in `.ui-rich-text`, rounded to `--ui-rhythm-step`. `em` is the heading's own font size, so larger headings get more room, and `rem` gives every level the same space",
      },
      example: "0.5em",
      fallback: "var(--_flow-gap) * var(--_flow-after)",
      kind: "optional",
      tier: "component",
    },
    "--ui-underline-offset": {
      description:
        "Gap between text and its underline for `Link`, rich text links and `Stepper` links.",
    },
    "--ui-underline-offset-small": {
      description:
        "Gap between text and the underline of `abbr`, `dfn`, `ins` and `u` and their classes.",
    },
    "--ui-underline-hover-thickness": {
      description:
        "Underline thickness of `Link` and rich text links on hover and keyboard focus. At rest they take `--ui-underline-thickness`.",
      tier: "component",
    },
    "--ui-link-focus": {
      description: {
        effect: "the focus ring shows",
        what: "How a focused `.ui-link` and a focused link in `.ui-rich-text` show focus. `highlight` fills the link with `--ui-focus-highlight`, draws its text and a bar under it in `--ui-on-focus-highlight` and drops the underline, like GOV.UK. The bar is a block-end border as thick as the focus ring or `--ui-focus-border-width`, whichever is wider, so it follows the writing mode and sits under every line of a wrapped link. The outline stays, transparent, so forced colors still draw the ring",
      },
      fallback: "ring",
      kind: "switch",
      options: ["highlight", "ring"],
      tier: "component",
    },
    "--ui-link-font-weight": {
      description: {
        what: "Font weight of `.ui-link` and of links in `.ui-rich-text`",
      },
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      tier: "component",
    },
    "--ui-link-hover-text-color": {
      description: {
        unset: "`--ui-primary-text` 20% darker, or 15% lighter in dark mode",
        what: "Color of a hovered or focused link (`.ui-link` and links in rich text)",
      },
      fallback:
        "light-dark(oklch(from var(--ui-primary-text) calc(l * 0.8) c h), oklch(from var(--ui-primary-text) calc(l * 1.15) c h))",
      kind: "optional",
      read: "light-dark(oklch(from var(--_text-color) calc(l * 0.8) c h), oklch(from var(--_text-color) calc(l * 1.15) c h))",
      tier: "component",
    },
    "--ui-link-visited-text-color": {
      description: {
        effect: "visited links look like the others",
        what: "Text and underline color of a visited `.ui-link` and of visited links in `.ui-rich-text`. Hover and focus keep their own color",
      },
      fallback: "var(--ui-primary-text)",
      kind: "optional",
      promise: {
        against: SURFACES,
        fallback: "--ui-primary-text",
        ratio: 4.5,
      },
      read: "var(--_text-color)",
      tier: "component",
    },
    "--ui-underline-thickness": {
      description: {
        note: "`--ui-underline-hover-thickness` sets it on hover and keyboard focus.",
        what: "Underline thickness of `Link` and rich text links at rest",
      },
      fallback: "auto",
      kind: "optional",
      tier: "component",
    },
    "--ui-font-size-caption": {
      description:
        "Font size of captions, `Badge`, `Chip`, `Divider` labels, `List` secondary text, `Menu` shortcuts, overlines, `small`, `figcaption` and x-small buttons, toggles and fields. Defaults to `--ui-font-size-100` times `--ui-font-scale`.",
    },
    "--ui-font-size-small": {
      description:
        "Font size of helper text, `Callout`, `Table`, `Tooltip`, code blocks, `List` text, small buttons, toggles and fields, and large chips. Defaults to `--ui-font-size-200` times `--ui-font-scale`.",
    },
    "--ui-font-size-body": {
      description:
        "Font size of body copy, `Card` text and the `Callout` title. Defaults to `--ui-font-size-300` times `--ui-font-scale`.",
    },
    "--ui-font-size-control": {
      description:
        "Font size of the default `Button`, `Field`, `Tabs` and `ToggleButton`. Small and x-small sizes read `--ui-font-size-small` and `--ui-font-size-caption`. Defaults to `--ui-font-size-300` times `--ui-font-scale`.",
    },
    "--ui-font-size-large": {
      description:
        "Font size of lead paragraphs, `.ui-p.ui-large`, large `Avatar` initials, the `DescriptionList` total row, the value of a small `Stat` and the `OneTimeCode` digits. Defaults to `--ui-font-size-500` times `--ui-font-scale`.",
    },
    "--ui-fluid-progress": {
      description:
        "Position of the viewport inline size in the `--ui-fluid-min-inline-size` to `--ui-fluid-max-inline-size` window, 0 to 1, from `progress()`. `--ui-font-size-h1` to `--ui-font-size-h4` grow with it, and a theme can ramp other values on the same window.",
      tier: "scale",
    },
    "--ui-font-size-h1": {
      description:
        "Font size for `h1` and `.ui-h1`. Grows from `--ui-font-size-700` to `--ui-font-size-900` with `--ui-fluid-progress`, times `--ui-font-scale`.",
    },
    "--ui-font-size-h2": {
      description:
        "Font size for `h2` and `.ui-h2`. Grows from `--ui-font-size-600` to `--ui-font-size-800` with `--ui-fluid-progress`, times `--ui-font-scale`.",
    },
    "--ui-font-size-h3": {
      description:
        "Font size for `h3` and `.ui-h3`. Grows from `--ui-font-size-500` to `--ui-font-size-600` with `--ui-fluid-progress`, times `--ui-font-scale`.",
    },
    "--ui-font-size-h4": {
      description:
        "Font size for `h4` and `.ui-h4`. Grows from `--ui-font-size-400` to `--ui-font-size-500` with `--ui-fluid-progress`, times `--ui-font-scale`.",
    },
    "--ui-font-size-h5": {
      description:
        "Font size for `h5` and `.ui-h5`. Defaults to `--ui-font-size-400` times `--ui-font-scale`.",
    },
    "--ui-font-size-h6": {
      description:
        "Font size for `h6` and `.ui-h6`. Defaults to `--ui-font-size-300` times `--ui-font-scale`.",
    },
  },
} satisfies TokenSection
