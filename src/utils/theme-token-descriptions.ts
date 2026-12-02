import { specTokens } from "../tokens/catalog"
import { paletteSteps } from "./palette-steps"

const written: Record<string, string> = {
  "--ui-anchor-position-area":
    "The `position-area` of the floating content of an `Anchor`, a popover `Menu` or a `Tooltip`. Set it on one instance, or on an element for everything inside it. When unset, each keeps its own: `self-start self-end` for `Anchor`, its `side` and `span` for `Menu` (`self-block-end span-self-inline-end`), `self-block-start` for `Tooltip` and `self-inline-start` for the `Copy` label.",
  "--ui-backdrop-bg-color":
    "Overlay color behind an open `Dialog` or `Drawer`. `--ui-text` at 50% in light mode, and half the lightness of `--ui-surface` at 50% in dark mode.",
  "--ui-backdrop-blur": "Blur radius behind an open `Dialog` or `Drawer`.",
  "--ui-border-strength-dark":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in dark mode. `11%`, and `55%` with more contrast.",
  "--ui-border-strength-light":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in light mode. `17%`, and `55%` with more contrast.",
  "--ui-choice-accent":
    "Fill of a checked `Checkbox`, `Radio` and `Switch`, and the thumb and fill of a range. When unset, `--ui-control-accent`, else `--ui-primary`, with its lightness capped in dark mode for the choice controls. Set it, or `--ui-control-accent`, to `--ui-primary` for the plain primary, like Material and shadcn.",
  "--ui-choice-bg-color":
    "Background of the unchecked `Checkbox` and `Radio` input. When unset, `--ui-control-bg-color`, then `--ui-surface`.",
  "--ui-choice-border-color":
    "Border of the unchecked `Checkbox`, `Radio` and `Switch` track. When unset, `--ui-field-border-color`. Set it for themes whose field border is fainter than 3:1, like shadcn, which outlines its choices with `--ui-primary` like shadcn/ui does.",
  "--ui-choice-border-width":
    "Border width of `Checkbox`, `Radio` and the `Switch` track. When unset, `--ui-field-border-width`. Set it when a design draws its choices with a different border than its fields, like Material 3's 2dp checkbox, radio and switch outlines next to its 1dp outlined fields. The check and the dot fit inside it.",
  "--ui-choice-card-padding":
    "Padding of a `Checkbox` or `Radio` card (`.ui-card`). When unset, `--ui-card-padding`, else `--ui-space-4`. Small and x-small cards pad `--ui-space-2`.",
  "--ui-choice-card-radius":
    "Corner radius of a `Checkbox`, `Radio` or `Switch` card (`.ui-card`). When unset, `--ui-radius`, like other cards.",
  "--ui-choice-card-selected-bg-color":
    "Background of a checked `Checkbox` or `Radio` card (`.ui-card`). When unset, the choice accent at `--ui-state-selected-alpha-accent`. Pair it with `--ui-choice-card-selected-text-color`.",
  "--ui-choice-card-selected-text-color":
    "Text color of a checked `Checkbox`, `Radio` or `Switch` card: its label and, unless invalid, its end text. Set with a solid `--ui-choice-card-selected-bg-color`, the control in the card takes this color as its fill and the card's fill as its mark, so it stands out from the card. When unset, each keeps its own color.",
  "--ui-choice-card-shadow":
    "Shadow of a `Checkbox` or `Radio` card without a variant. When unset, `--ui-shadow-surface`.",
  "--ui-choice-checked":
    "How a checked `Checkbox` and `Radio` look. `mark` keeps the surface and the border of the unchecked input and draws the check, dash or dot in the choice accent, lifted to text lightness in dark mode, like GOV.UK. `icon` fills a checked checkbox like `fill` and draws `--ui-icon-check` as its check, so the check follows the icon set; the indeterminate dash and the radio stay as with `fill`. When unset (`fill`), the input fills with the accent under a mark in its on-accent color. Forced colors always fill. `Switch` and checkbox and radio cards don't read it.",
  "--ui-choice-checked-accent":
    "The fill of a checked `Checkbox`, `Radio` and `Switch` when no optional accent token is set: `--ui-primary`, with its lightness capped in dark mode so the mark keeps 3:1 against its surface.",
  "--ui-choice-checked-border-color":
    "Border of a checked `Checkbox`, `Radio` and `Switch` track and of a checked choice card. When unset, the choice accent, so the border and the fill are one color. An invalid choice keeps its invalid border.",
  "--ui-choice-gap":
    "Space between a `Checkbox`, `Radio` or `Switch` and its label. When unset, `--ui-space-2`.",
  "--ui-choice-invalid-accent":
    "The fill of a checked invalid `Checkbox`, `Radio` and `Switch`: `--ui-invalid`, with its lightness capped in dark mode like `--ui-choice-checked-accent`.",
  "--ui-choice-label-font-weight":
    "Font weight of `Checkbox`, `Radio` and `Switch` labels. When unset, the label inherits its weight. Labels in the spread layout take `--ui-field-label-font-weight`.",
  "--ui-choice-label-offset":
    "Moves `Checkbox`, `Radio` and `Switch` labels down (positive) or up (negative) against their control. Use `em` or `cap` to scale with the label font.",
  "--ui-choice-on-accent":
    "Color of the mark on a checked `Checkbox`, `Radio` and `Switch`. Set it with `--ui-choice-accent`. When unset, `--ui-control-on-accent`, else `--ui-on-primary` in light mode and near-white in dark mode.",
  "--ui-choice-ripple-bg-color":
    "Halo color for the `Checkbox` and `Radio` hover effect. `--ui-text` at 20%.",
  "--ui-choice-size": "Default `Checkbox` and `Radio` input size.",
  "--ui-choice-size-large":
    "`Checkbox` and `Radio` input size with `.ui-large`.",
  "--ui-choice-size-small":
    "`Checkbox` and `Radio` input size with `.ui-small`, and in dense `List` rows unless the control has a size class.",
  "--ui-choice-size-x-small":
    "`Checkbox` and `Radio` input size with `.ui-x-small`.",
  "--ui-code-bg-alpha-dark":
    "Opacity of `--ui-code-bg-color`, the inline `code` background, in dark mode. `10%`, and `6%` with more contrast.",
  "--ui-code-bg-alpha-light":
    "Opacity of `--ui-code-bg-color`, the inline `code` background, in light mode. `12%`, and `6%` with more contrast.",
  "--ui-contrast":
    "`more` tightens the contrast primitives (`--ui-text-strength-*`, `--ui-text-disabled-strength`, `--ui-border-strength-*`, `--ui-field-border-strength`, `--ui-code-bg-alpha-*`, `--ui-state-active-alpha-dark`, `--ui-state-selected-alpha-accent` and `--ui-focus-ring-width`) and the lightness and chroma limits the global color tokens are derived within, and every global token derived from them follows. Set to `more` under `prefers-contrast: more` or by `.ui-contrast-more`. Components read it in style queries for shape changes. See [Contrast](/guide/theming#contrast).",
  "--ui-control-accent-max-chroma-dark":
    "The most chroma a control's accent color keeps in dark mode where it colors text or a mark: `Button` text, the `Checkbox`, `Radio` and `Switch` mark and `Copy` text, whichever optional accent token sets the color. `0.1`.",
  "--ui-control-accent-min-lightness-dark":
    "The least lightness a control's accent color has in dark mode where it colors text or a mark, like `--ui-control-accent-max-chroma-dark`. `0.8`, and `0.9` with more contrast, so a dark accent from an optional accent token still reads on a dark surface.",
  "--ui-duration": "Default transition duration. Multiplied by `--ui-motion`.",
  "--ui-duration-fast": "Transition duration for hover and press feedback.",
  "--ui-duration-slow":
    "Transition duration for entering and leaving overlays: `Dialog`, `Drawer` and `Menu`.",
  "--ui-ease": "Default easing for transitions.",
  "--ui-ease-enter":
    "Easing for elements entering the screen: opening `Dialog`, `Drawer` and `Menu`, and the `Badge`, `Progress` and `Tooltip` transitions.",
  "--ui-ease-exit":
    "Easing for elements leaving the screen: closing `Dialog`, `Drawer` and `Menu`, and a dismissed toast.",
  "--ui-ease-move":
    "Easing for movement a theme may make springy: the `Tabs` indicator, the press scale, and `Menu`, the select picker, `Tooltip` and toasts as they open. Never for anything closing. When unset, each reads its own easing; a `linear()` spring with a little overshoot gives the controls some bounce.",
  "--ui-field-border-strength":
    "How much of `--ui-text-strong` shows through `--ui-field-border-color`. `50%`, and `70%` with more contrast.",
  "--ui-icon-check":
    "The check that marks the current item of a `Menu`, the selected item of a listbox and select picker, and a complete `Stepper` step. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-clear":
    "The clear option of a `Rating`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-close":
    "The close button of a `Callout`, `Dialog`, `Drawer` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-critical":
    "The icon of a critical `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-decrease":
    "The icon of a `StepButton` that steps down. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-expand":
    "The `Accordion` marker, and the arrow of a select and of an input with a datalist in a `Field`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-hide":
    "The `PasswordToggle` while the password shows. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-increase":
    "The icon of a `StepButton` that steps up. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-info":
    "The icon of an info `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-invalid":
    "The mark of a `Stepper` step with an error. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-next":
    "The `Carousel` buttons, pointing to the next item and turned for the previous one. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-rating":
    "A filled star of a `Rating`, drawn over `--ui-icon-rating-empty`, so the two need the same outline. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-rating-empty":
    "An empty star of a `Rating`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-show":
    "The `PasswordToggle` while the password is hidden. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-size": "Default icon size inside components.",
  "--ui-icon-size-large":
    "Icon size inside `Avatar`, and of an `svg` without a `width` in `normalize.css`.",
  "--ui-icon-size-small":
    "Icon size inside `Chip`, x-small `Avatar` and dense `List` rows, and the chevron of a select and of an input with a datalist.",
  "--ui-icon-size-x-small":
    "Smallest step of the icon size scale, for your own icons in x-small controls. No component reads it.",
  "--ui-icon-sort":
    "The arrow of a sorted `SortableTable` column, turned for the other direction. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-success":
    "The icon of a success `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-icon-warning":
    "The icon of a warning `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
  "--ui-motion":
    "Motion multiplier. `0` disables transitions, `1` is normal speed. Set to `0` automatically under `prefers-reduced-motion`. See [Motion](/guide/theming#motion).",
  "--ui-on-selected":
    "Text color on `--ui-selected`. When unset, `--ui-on-primary` on toggles, the item's own text color on list items and the selected options of a select, and `--ui-text-strong` on a checked `Message` reaction.",
  "--ui-radio-checked-bg-color":
    "Background of a checked `Radio` around its dot. When unset, the choice accent. Set it with `--ui-radio-dot-bg-color` for a ring with a dot.",
  "--ui-radio-dot-bg-color":
    "Color of the dot of a checked `Radio`. When unset, `--ui-choice-on-accent`. `currentColor` takes the label's text color.",
  "--ui-radio-dot-size":
    "Size of the dot of a checked `Radio` at the default size. When unset (`auto`), about half the inside of the radio, rounded down to whole pixels. Small, x-small and large radios, and radios in a dense `List`, keep `auto`.",
  "--ui-radio-size":
    "Size of a `Radio` at the default size, apart from `Checkbox`. When unset, `--ui-choice-size`. Small, x-small and large radios, and radios in a dense `List`, keep their `--ui-choice-size-*`.",
  "--ui-safe-area-inset-block-end":
    "The part of the bottom of the screen a home indicator covers, `env(safe-area-inset-bottom)`. A `Drawer` at the block end or on an inline side pads its content above it, and a `Toaster` at the block end sits above it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-block-start":
    "The part of the top of the screen a notch or a status bar covers, `env(safe-area-inset-top)`. A `Drawer` at the block start or on an inline side pads its content below it, and a `Toaster` at the block start sits below it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-inline-end":
    "The part of the inline end side a notch or a rounded corner covers, as on a phone held sideways: `env(safe-area-inset-right)`, and `env(safe-area-inset-left)` on a right-to-left page. A `Drawer` on that side or at the block start or end pads its content clear of it, and a `Toaster` keeps its toasts clear of it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-inline-start":
    "The part of the inline start side a notch or a rounded corner covers, as on a phone held sideways: `env(safe-area-inset-left)`, and `env(safe-area-inset-right)` on a right-to-left page. A `Drawer` on that side or at the block start or end pads its content clear of it, and a `Toaster` keeps its toasts clear of it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-selected":
    "Background of a selected control: a checked `ToggleButton`, the selected `ToggleGroup` item, a pressed `Chip`, a selected or current `List` item and select option, and a checked `Message` reaction. When unset, `--ui-primary` on toggles, `--ui-primary` at `--ui-state-selected-alpha-accent` on list items and options, and the same mixed into `--ui-surface` on reactions. Pair it with `--ui-on-selected`.",
  "--ui-shadow-color":
    "Color of every shadow, with its base opacity. Each layer of `--ui-shadow-elevated`, `--ui-shadow-overlay`, `--ui-shadow-scroll` and `--ui-shadow-selected` adds its own opacity on top, with relative color. `oklch(0.268 0.003 265 / 1%)` in light mode and `oklch(0.11 0.01 259 / 20%)` in dark mode, also in `.ui-light` and `.ui-dark` parts of the page.",
  "--ui-shadow-control":
    "Shadow of buttons with a variant (unless `--ui-button-shadow` is set), standalone `ToggleButton`, outlined `Chip` and fields. `none` by default, for themes that lift controls off the page.",
  "--ui-shadow-elevated":
    "Shadow of elevated `Card` and `Accordion`. Five layers of `--ui-shadow-color`, which follows the color scheme, also in `.ui-light` and `.ui-dark` parts of the page.",
  "--ui-shadow-overlay":
    "Shadow of layers that float above the page: `Dialog` (unless `--ui-dialog-shadow` is set), `Drawer`, `Menu`, select pickers, toasts, the `FileUpload` error popover and the `Carousel` buttons. Five layers of `--ui-shadow-color`.",
  "--ui-shadow-scroll":
    "Shadow under the header and above the footer of a scrolled `Dialog` or `Drawer`, and under a sticky `Table` header. Six layers of `--ui-shadow-color`.",
  "--ui-shadow-selected":
    "Shadow of the selected tab in default and `.ui-filled` `Tabs`. `.ui-line` and `.ui-outlined` have none. One layer of `--ui-shadow-color`.",
  "--ui-shadow-surface":
    "Shadow of tonal and outlined `Card` and `Accordion`, and of `Callout`. `none` by default, for themes that put every surface on the same plane.",
  "--ui-state-active-alpha-accent":
    "Alpha of the pressed state layer on primary and critical buttons (on every filled and tonal button with `--ui-button-hover: layer`) and the ring of the current `Timeline` marker.",
  "--ui-state-active-alpha-dark":
    "Alpha of the pressed state layer on neutral buttons in dark mode. `30%`, and `20%` with more contrast so the text keeps 7:1.",
  "--ui-state-active-alpha-light":
    "Alpha of the pressed state layer on neutral buttons in light mode.",
  "--ui-state-active-scale":
    "Scale of `Button`, `ToggleButton` and button and link `Chip`s while pressed, over `--ui-duration` with `--ui-ease-move`. Unset, so pressing doesn't scale; `0.97` gives a light press. Buttons in a `ControlGroup` and toggles in a `ToggleGroup` never scale.",
  "--ui-state-disabled-opacity": "Opacity applied to disabled controls.",
  "--ui-state-hover-alpha-accent":
    "Alpha of the hover state layer on primary and critical buttons (on every filled and tonal button with `--ui-button-hover: layer`), hovered `List` rows and critical `Menu` items.",
  "--ui-state-hover-alpha-dark":
    "Alpha of the hover state layer on neutral buttons and `ToggleButton` in dark mode.",
  "--ui-state-hover-alpha-light":
    "Alpha of the hover state layer on neutral buttons and `ToggleButton` in light mode.",
  "--ui-state-selected-alpha-accent":
    'Alpha of the tint behind selected `List` and `Menu` rows, select options and checked `Message` reactions when `--ui-selected` is unset, behind checked `Checkbox`, `Radio` and `Switch` cards, which tint their accent, behind the current page (`aria-current="page"`) in text, outlined and tonal buttons, and of the selected `Tabs` pill in dark mode. `15%` with more contrast, so light text keeps 7:1 in dark mode.',
  "--ui-switch-thumb-bg-color":
    "Color of the unchecked `Switch` thumb. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--ui-choice-on-accent`.",
  "--ui-switch-thumb-border-color":
    "Border of the `Switch` thumb, `--ui-border-width` wide. When unset, the thumb has no border.",
  "--ui-switch-thumb-checked-bg-color":
    "Color of the checked `Switch` thumb. When unset, `--ui-choice-on-accent`.",
  "--ui-switch-thumb-checked-size":
    "Size of the thumb of a checked `Switch` at the default size, drawn with an outline in the thumb's color, so the thumb grows when checked. When unset (`auto`), the track height less four border widths. Small, x-small and large switches, and switches in a `List` or `Menu`, keep `auto`.",
  "--ui-switch-thumb-inset":
    "Inset of the `Switch` thumb from the start or end of the track at the default size. When unset, the space above and below the thumb, so it sits evenly in the track. Small, x-small and large switches, and switches in a `List` or `Menu`, keep that.",
  "--ui-switch-thumb-size": "Diameter of the `Switch` thumb.",
  "--ui-switch-thumb-size-large":
    "Diameter of the `Switch` thumb with `.ui-large`.",
  "--ui-switch-thumb-size-small":
    "Diameter of the `Switch` thumb with `.ui-small`, and in `List` rows unless the switch has a size class.",
  "--ui-switch-thumb-size-x-small":
    "Diameter of the `Switch` thumb with `.ui-x-small`.",
  "--ui-switch-track-bg-color":
    "Background of the unchecked `Switch` track, ahead of `--ui-track-bg-color`. When both are unset, `--ui-surface-tonal`, at `0.58` lightness in dark mode.",
  "--ui-switch-track-block-size": "Height of the `Switch` track.",
  "--ui-switch-track-block-size-large":
    "Height of the `Switch` track with `.ui-large`.",
  "--ui-switch-track-block-size-small":
    "Height of the `Switch` track with `.ui-small`, and in `List` rows unless the switch has a size class.",
  "--ui-switch-track-block-size-x-small":
    "Height of the `Switch` track with `.ui-x-small`.",
  "--ui-switch-track-border-color":
    "Border of the track of an unchecked `Switch`. When unset, `--ui-choice-border-color`, then `--ui-field-border-color`. Checked tracks take `--ui-choice-checked-border-color`.",
  "--ui-switch-track-inline-size":
    "Width of the `Switch` track. Twice `--ui-switch-track-block-size` until a theme sets it.",
  "--ui-switch-track-inline-size-large":
    "Width of the `Switch` track with `.ui-large`. Twice `--ui-switch-track-block-size-large` until a theme sets it.",
  "--ui-switch-track-inline-size-small":
    "Width of the `Switch` track with `.ui-small`, and in `List` rows unless the switch has a size class. Twice `--ui-switch-track-block-size-small` until a theme sets it.",
  "--ui-switch-track-inline-size-x-small":
    "Width of the `Switch` track with `.ui-x-small`. Twice `--ui-switch-track-block-size-x-small` until a theme sets it.",
  "--ui-text-disabled-strength":
    "How much of `--ui-text` is mixed into `--ui-surface` for `--ui-text-disabled`. `50%`, and `60%` with more contrast.",
  "--ui-text-strength-dark":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in dark mode. `80%`, and `90%` with more contrast.",
  "--ui-text-strength-light":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in light mode. `87%`, and `90%` with more contrast.",
  ...Object.fromEntries(
    paletteSteps().map(({ family, lightness, name, step }) => [
      name,
      family === "color"
        ? `Step ${step} of the palette, at ${lightness} lightness.`
        : `Step ${step} of the gray palette: the lightness of \`--ui-color-${step}\` at \`--ui-gray-chroma\` and \`--ui-gray-hue\`.`,
    ]),
  ),
}

export const themeTokenDescriptions: Record<string, string> =
  Object.fromEntries(
    [
      ...Object.entries(written),
      ...specTokens().map((token) => [token.name, token.description]),
    ].toSorted(([a], [b]) => (a < b ? -1 : 1)),
  )
