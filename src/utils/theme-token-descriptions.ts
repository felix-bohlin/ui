import { resolveTokens } from "../component-api/tokens"
import { specTokens } from "../tokens/catalog"
import { paletteSteps } from "./palette-steps"

const written: Record<string, string> = {
  "--ui-accordion-bg-color":
    "Background of an `Accordion` without a variant. When unset, `--ui-surface`.",
  "--ui-accordion-border-color":
    "Border of an `Accordion` without a variant, at `--ui-border-width`, with the `--ui-shadow-surface` shadow of the outlined variant. When unset, the accordion has no border. Items in a group take the group's edge instead.",
  "--ui-accordion-content-font-size":
    "Font size of the `.ui-content` panel of an `Accordion`. When unset, the panel inherits its size.",
  "--ui-accordion-icon-size":
    "Size of the marker in an `Accordion` summary. When unset, `--ui-control-icon-size`; when both are unset, the marker keeps the size of its `width` and `height` attributes.",
  "--ui-accordion-padding":
    "Padding of the summary, panel and actions of an `Accordion`, also in a group. When unset, `--ui-card-padding`, else `--ui-space-4`.",
  "--ui-accordion-padding-inline":
    "Horizontal padding of the summary, content and actions of an `Accordion` with a fill or border, also in a group. When unset, `--ui-accordion-padding`, then `--ui-card-padding`. Transparent accordions have none.",
  "--ui-accordion-summary-bg-color":
    "Background of the `summary` of an `Accordion`, except in `.ui-transparent`. When unset, `transparent`. Once a theme sets it, the panel pads its top like its sides, since the filled summary marks its own edge.",
  "--ui-accordion-summary-border-color":
    "Line under the `summary` of an open `Accordion`, at `--ui-border-width`. When unset, there is no line.",
  "--ui-accordion-summary-font-size":
    "Font size of the `summary` of an `Accordion`. When unset, it inherits its size.",
  "--ui-accordion-summary-font-weight":
    "Font weight of the `summary` of an `Accordion`. When unset, `--ui-font-weight-heading`.",
  "--ui-accordion-summary-open-bg-color":
    "Fill of the `summary` of an open `Accordion` outside `.ui-transparent`. When unset, it keeps `--ui-accordion-summary-bg-color`.",
  "--ui-accordion-summary-open-text-color":
    "Text color of the `summary` of an open `Accordion` outside `.ui-transparent`. When unset, it keeps `--ui-accordion-summary-text-color`.",
  "--ui-accordion-summary-padding-block":
    "Vertical padding of the `summary` of an `Accordion`, and the space under its actions. When unset, `--ui-accordion-padding`, then `--ui-card-padding`.",
  "--ui-accordion-summary-text-color":
    "Text color of the `summary` of an `Accordion`, except in `.ui-transparent`. Pair it with `--ui-accordion-summary-bg-color`. When unset, the summary inherits its color.",
  "--ui-anchor-position-area":
    "The `position-area` of the floating content of an `Anchor`, a popover `Menu` or a `Tooltip`. Set it on one instance, or on an element for everything inside it. When unset, each keeps its own: `self-start self-end` for `Anchor`, its `side` and `span` for `Menu` (`self-block-end span-self-inline-end`), `self-block-start` for `Tooltip` and `self-inline-start` for the `Copy` label.",
  "--ui-avatar-bg-color":
    "Background of an `Avatar` without a variant. When unset, `--ui-primary`. Pair it with `--ui-avatar-text-color`.",
  "--ui-avatar-border-color":
    "Ring outside an `Avatar`, drawn at `--ui-border-width` as a shadow so it takes no space, and the ring around each avatar in a group. When unset, a lone avatar has no ring and a group separates its avatars with `--ui-surface`. An outlined avatar keeps its own border.",
  "--ui-avatar-font-size":
    "Font size of the letters in a default `Avatar`. When unset, `--ui-font-size-body`.",
  "--ui-avatar-font-size-large":
    "Font size of the letters in an `Avatar` with `.ui-large`. When unset, `--ui-font-size-large`.",
  "--ui-avatar-font-size-small":
    "Font size of the letters in an `Avatar` with `.ui-small`. When unset, `--ui-font-size-small`.",
  "--ui-avatar-text-color":
    "Text and icon color of an `Avatar` without a variant. When unset, `--ui-on-primary`.",
  "--ui-backdrop-bg-color":
    "Overlay color behind an open `Dialog` or `Drawer`. `--ui-text` at 50% in light mode, and half the lightness of `--ui-surface` at 50% in dark mode.",
  "--ui-backdrop-blur": "Blur radius behind an open `Dialog` or `Drawer`.",
  "--ui-badge-bg-color":
    "Fill of a `Badge` without a color. When unset, `--ui-primary`. Pair it with `--ui-badge-text-color`.",
  "--ui-badge-border-width":
    "Width of the ring a `Badge` draws in the page color to stand off what it sits on. When unset, `--ui-border-width-large`.",
  "--ui-badge-dot-size":
    "Size of a `Badge` with `.ui-dot`. When unset, `--ui-space-2`.",
  "--ui-badge-font-size":
    "Font size of a `Badge`'s count. When unset, `--ui-font-size-caption`.",
  "--ui-badge-size":
    "Height and least width of a `Badge` with a count. When unset, `--ui-space-5`.",
  "--ui-badge-text-color":
    "Text color of a `Badge` without a color. When unset, `--ui-on-primary`.",
  "--ui-border-strength-dark":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in dark mode. `11%`, and `55%` with more contrast.",
  "--ui-border-strength-light":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in light mode. `17%`, and `55%` with more contrast.",
  "--ui-breadcrumb-font-size":
    "Font size of a `Breadcrumb`. When unset, `--ui-font-size-body`.",
  "--ui-breadcrumb-text-color":
    "Text color of the links and items of a `Breadcrumb` before the current page. When unset, `--ui-text-subtle`. The current page takes `--ui-text-strong`.",
  "--ui-button-accent":
    "Color of `Button` and `ControlGroup` without `.ui-primary` or `.ui-critical`: the fill of filled buttons, the text and border of outlined and text buttons. When unset, `--ui-control-accent`, else the darkest palette color in light mode and the lightest in dark mode.",
  "--ui-button-accent-filled":
    "Fill of `Button` and `ControlGroup` with `.ui-filled` and no `.ui-primary` or `.ui-critical`, of hovered outlined ones unless `--ui-button-hover` is `layer`, and of hovered tonal ones when it is unset. When unset, `--ui-button-accent`, so text, outlined and filled buttons share one color.",
  "--ui-button-active-shadow":
    "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` while pressed. When unset, it keeps `--ui-button-shadow`.",
  "--ui-button-active-translate":
    "Moves `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` while pressed, as a `translate` value. Set it to `--ui-button-hover-translate` with `--ui-button-active-shadow: none` to keep a pressed button in its shadow. `none` when unset, so a pressed button goes back to its place.",
  "--ui-button-edge":
    "How filled, outlined and tonal `Button`s and the `Copy` confirmation draw their shadow. `shade` turns it into a bottom edge `--ui-border-width-large` tall in each one's own fill, mixed in OKLCH with 40% black, like GOV.UK's buttons; it stands in for `--ui-button-shadow`, and for the hover and press shadows unless `--ui-button-hover-shadow` or `--ui-button-active-shadow` is set. When unset (`none`), they take `--ui-button-shadow`.",
  "--ui-button-focus":
    'How a focused `Button` and `ControlGroup` button show focus. `highlight` fills the button with `--ui-focus-highlight` and `--ui-on-focus-highlight` text instead of the ring, like GOV.UK. The outline stays, transparent, so forced colors still draw the ring, and a button with `aria-disabled="true"` keeps the ring. When unset (`ring`), the focus ring shows.',
  "--ui-button-font-weight":
    "Font weight of `Button`. When unset, buttons follow `--ui-font-weight-heading`.",
  "--ui-button-hover":
    "How `Button` and `ControlGroup` show hover and pressed states. `layer` draws a translucent state layer: the text color over filled and tonal buttons, the accent over outlined ones, which keep their text and border. Filled, tonal, primary and critical buttons use `--ui-state-hover-alpha-accent` and `--ui-state-active-alpha-accent`, and neutral outlined buttons the light and dark alphas. `shade-all` shades the fill of every button that has one, filled and tonal: filled buttons as when unset, tonal ones with `--ui-surface-tonal-hover`, darker in light mode and lighter in dark mode, and a step further when pressed. Outlined buttons fill with the accent, as when unset. `none` changes no fill, text or border on filled, outlined and tonal buttons and on `ToggleButton`, so `--ui-button-hover-translate` and `--ui-button-hover-shadow` carry the hover; text buttons, which don't move, keep their tint. When unset (`shade`), filled buttons shade their fill and outlined and tonal buttons fill with the accent.",
  "--ui-button-hover-shadow":
    "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover. When unset, it keeps `--ui-button-shadow`.",
  "--ui-button-hover-translate":
    "Moves `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover, as a `translate` value. Pair it with `--ui-button-hover-shadow` to press buttons into their shadow. `none` when unset.",
  "--ui-button-icon-padding-inline":
    "Horizontal padding of a default-size `Button` on the side of a leading or trailing icon. When unset, three quarters of its padding. Small, x-small and large buttons keep that.",
  "--ui-button-on-accent":
    "Text color on a filled `--ui-button-accent` button. Set it with `--ui-button-accent`. When unset, `--ui-control-on-accent`, else `--ui-palette-on-strong`.",
  "--ui-button-on-accent-filled":
    "Text color on a `--ui-button-accent-filled` fill. Set it with `--ui-button-accent-filled`. When unset, `--ui-button-on-accent`.",
  "--ui-button-outlined-bg-color":
    "Background of an outlined `Button`, also in a `ControlGroup`. When unset, `--ui-control-bg-color`, then `transparent`. Hover and press keep their own fills, and the current page mixes the selected tint into it, so it stands out from any fill.",
  "--ui-button-padding-inline":
    "Horizontal padding of `Button`. When unset, `1.5ex`, which scales with the font.",
  "--ui-button-padding-inline-large":
    "Horizontal padding of `Button` with `.ui-large`. When unset, `2.5ex`.",
  "--ui-button-padding-inline-small":
    "Horizontal padding of `Button` with `.ui-small`. When unset, `1.25ex`.",
  "--ui-button-padding-inline-x-small":
    "Horizontal padding of `Button` with `.ui-x-small`. When unset, `1ex`.",
  "--ui-button-radius":
    "Corner radius for `Button`, `ControlGroup`, `ToggleButton` and `ToggleGroup`. When unset, they follow `--ui-control-radius`, then `--ui-radius`, also where it's set on a part of the page.",
  "--ui-button-selected-bg-color":
    "Background of the current page (`aria-current=\"page\"`) in a text or outlined `Button`, also in a `ControlGroup`. When unset, the button's accent at `--ui-state-selected-alpha-accent`, mixed into an outlined button's own fill. Tonal and filled buttons keep their own current page.",
  "--ui-button-selected-text-color":
    "Text color of the current page in a text or outlined `Button`, on `--ui-button-selected-bg-color`. When unset, `--ui-text-strong`.",
  "--ui-button-shadow":
    "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal`, and of the `Copy` confirmation. Buttons in a `ControlGroup` have none. When unset, `--ui-shadow-control`, the shadow buttons share with toggle buttons, outlined chips and fields. Set it to give buttons alone a shadow, like a pressable edge, while toggle buttons, chips and fields keep `--ui-shadow-control`.",
  "--ui-button-text-padding-inline":
    "Horizontal padding of a `Button` without a variant (a text button) at the default size. When unset, `--ui-button-padding-inline`, then `1.5ex`.",
  "--ui-callout-bg-color":
    "Background of a tonal `Callout` without a severity, and of a toast without one. When unset, `--ui-surface-tonal`. Severities keep their tint.",
  "--ui-callout-border-width":
    "Border width of a `Callout` and a toast. When unset, `--ui-border-width`.",
  "--ui-callout-content-gap":
    "Space between the parts of a `Callout`'s content, such as its title and the paragraph under it. When unset, `--ui-space-2`.",
  "--ui-callout-font-size":
    "Font size of the content of a `Callout`, and of a toast's text unless `--ui-toast-font-size` is set. When unset, `--ui-font-size-small`.",
  "--ui-callout-gap":
    "Gap between the icon and the content of a `Callout`, and between its content and actions. When unset, `--ui-space-4`. Toasts take `--ui-toast-gap`.",
  "--ui-callout-icon-size":
    "Size of the icon in a `Callout` and a toast. When unset, `--ui-icon-size`.",
  "--ui-callout-padding":
    "Padding of a `Callout` and a toast on every side, one length. When unset, `--ui-space-4`. `--ui-callout-padding-block` and `--ui-callout-padding-inline` come first for one axis, and a toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` before them.",
  "--ui-callout-padding-block":
    "Block padding of a `Callout` and a toast. When unset, `--ui-callout-padding`, then `--ui-space-4`. A toast reads `--ui-toast-padding-block` first.",
  "--ui-callout-padding-inline":
    "Inline padding of a `Callout` and a toast. When unset, `--ui-callout-padding`, then `--ui-space-4`. A toast reads `--ui-toast-padding-inline` first.",
  "--ui-callout-radius":
    "Corner radius of a `Callout`, and of a toast unless `--ui-toast-radius` is set. When unset, `--ui-radius`.",
  "--ui-callout-title-font-size":
    "Font size of the heading in a `Callout`. When unset, `--ui-font-size-body`.",
  "--ui-callout-title-font-weight":
    "Font weight of the heading in a `Callout`. When unset, `--ui-font-weight-label`.",
  "--ui-carousel-button-icon-size":
    "Size of the arrow in the `Carousel` scroll buttons, a length or a share of the button. When unset, `60%`.",
  "--ui-carousel-button-radius":
    "Corner radius of the `Carousel` scroll buttons. When unset, `--ui-radius-round`.",
  "--ui-carousel-button-size":
    "Width and height of the `Carousel` scroll buttons. When unset, `--ui-button-size-small`.",
  "--ui-carousel-media-radius":
    "Corner radius of the images, videos and iframes in a `Carousel`'s items. When unset, `--ui-radius`.",
  "--ui-chip-bg-color":
    "Background of a `Chip` without a variant or severity. When unset, `--ui-surface-tonal`.",
  "--ui-chip-border-width":
    "Border width of a `Chip` without `.ui-outlined`, which keeps `--ui-border-width`. When unset, `--ui-border-width`.",
  "--ui-chip-font-size":
    "Font size of a default-size `Chip`. When unset, `--ui-font-size-caption`. Large chips keep `--ui-font-size-small`.",
  "--ui-chip-font-weight":
    "Font weight of a `Chip`. When unset, it inherits its weight.",
  "--ui-chip-gap":
    "Space between a `Chip`'s icon, text and close button. When unset, `--ui-space-1`.",
  "--ui-chip-icon-padding-inline":
    "Padding of a `Chip` on the side of its icon. When unset, `--ui-space-1`, and `--ui-space-2` with `.ui-large`.",
  "--ui-chip-icon-size":
    "Size of the icon in a `Chip`. When unset, `--ui-control-icon-size`, then `--ui-icon-size-small`, and `--ui-icon-size` with `.ui-large`.",
  "--ui-chip-outlined-bg-color":
    "Background of an outlined `Chip`. When unset, `--ui-control-bg-color`, then `--ui-surface`.",
  "--ui-chip-padding-inline":
    "Horizontal padding of a `Chip`. When unset, `--ui-space-2`, and `--ui-space-4` with `.ui-large`.",
  "--ui-chip-radius":
    "Corner radius for `Chip`. When unset, chips follow `--ui-control-radius`, then `--ui-radius`.",
  "--ui-chip-shadow":
    "Shadow of an outlined `Chip`. When unset, `--ui-shadow-control`.",
  "--ui-chip-text-color":
    "Text color of a `Chip` without a variant or color. When unset, `--ui-text-strong`. Pair it with `--ui-chip-bg-color`.",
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
  "--ui-divider-gap":
    "Block margin on each side of a `Divider`, times `--ui-space-scale`. Cards, callouts, dialogs and drawers set it to `--ui-space-4`. A divider that is a direct child of a card has no margin, since the card's gap already spaces it.",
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
  "--ui-list-bg-color":
    "Background of `List`. When unset, `--ui-surface-filled`. Transparent and tonal lists keep their own, and menus and the select picker sit on `--ui-surface-overlay`.",
  "--ui-list-border-width":
    "Width of the border around a `List`, in `--ui-border-color`. When unset, `0px`: a list has no border.",
  "--ui-list-divider-gap":
    "Space on each side of a line between `List` items (`.ui-bordered` lists and `.ui-border-top` items), in lists, menus and the select picker, like `--ui-divider-gap`. When unset, `--ui-space-2`. Dense lists keep `--ui-space-1`, and menus and the picker read `--ui-menu-divider-gap` first. `0px` puts the line between the items' own padding.",
  "--ui-list-item-font-size":
    "Font size of `List` and `Menu` items and select options. When unset, `--ui-font-size-small`.",
  "--ui-list-item-gap":
    "Gap between the parts of a `List` or `Menu` item or select option, such as an icon and its text. When unset, `--ui-space-4`. Dense lists keep `--ui-space-2`.",
  "--ui-list-item-hover-bg-color":
    "Background of a hovered `List` or `Menu` item and select option. When unset, `--ui-primary` at `--ui-state-hover-alpha-accent`. Critical menu items keep their own tint.",
  "--ui-list-item-hover-border-color":
    "Border of a hovered `List` or `Menu` item and select option, drawn inside it at `--ui-border-width` so nothing moves. When unset, hovered items have no border.",
  "--ui-list-item-hover-text-color":
    "Text color of a hovered `List` or `Menu` item and select option, to pair with `--ui-list-item-hover-bg-color`. When unset, the item keeps its own color. Critical `Menu` items keep theirs.",
  "--ui-list-item-padding-block":
    "Vertical padding of `List` and `Menu` items and select options. When unset, `--ui-space-2`. Dense lists keep `--ui-space-1`, and menus and the select picker read `--ui-menu-item-padding-block` first.",
  "--ui-list-item-padding-inline":
    "Horizontal padding of `List` and `Menu` items, headings and select options. When unset, `--ui-space-4`.",
  "--ui-list-item-radius":
    "Corner radius of `List` and `Menu` items and select options, which rounds their hover and selected fills. When unset, `0px`. Horizontal menus keep `--ui-radius-small`.",
  "--ui-list-item-size":
    "Least height of `List` and `Menu` items and select options. When unset, `--ui-control-size`. Dense lists keep `--ui-control-size-small`.",
  "--ui-list-padding-block":
    "Vertical padding of a `List`, between its edge and its first and last items. When unset, `--ui-space-2`. Menus and the select picker take `--ui-menu-padding-block`.",
  "--ui-menu-divider-gap":
    "Space on each side of a line between `Menu` items or select options. When unset, `--ui-list-divider-gap`, then `--ui-space-2`. Dense menus keep `--ui-space-1`.",
  "--ui-menu-heading-font-size":
    "Font size of a group heading (`li.ui-heading`) in a `Menu`. When unset, `--ui-font-size-caption`.",
  "--ui-menu-item-padding-block":
    "Vertical padding of `Menu` items and select options. When unset, `--ui-list-item-padding-block`, then `--ui-space-2`. Dense menus keep `--ui-space-1`.",
  "--ui-menu-item-size":
    "Least height of `Menu` items and select options. When unset, `--ui-list-item-size`, then `--ui-control-size`. Dense menus keep `--ui-control-size-small`.",
  "--ui-menu-min-inline-size":
    "Least width of a `Menu`. When unset, `12rem`. A menu opened from a wider button is as wide as the button.",
  "--ui-menu-padding-block":
    "Vertical padding of a `Menu` and the select picker, between its edge and its first and last items. When unset, `--ui-space-1` in a menu and `--ui-space-2` in the picker.",
  "--ui-menu-padding-inline":
    "Horizontal padding of a `Menu` and the select picker, between their edge and the items. When unset, `0px`, so the item fills reach the edges. The lines between items still span the whole width.",
  "--ui-menu-radius":
    "Corner radius for `Menu` and the select picker. When unset, menus follow `--ui-radius` and the picker `--ui-field-radius`, like its field.",
  "--ui-message-avatar-size":
    "Size of the avatar beside a `Message`. When unset, `--ui-control-size-small`.",
  "--ui-message-bg-color":
    "Background of an incoming `Message` bubble. When unset, `--ui-surface-tonal`. Outgoing bubbles keep `--ui-primary`.",
  "--ui-message-border-width":
    "Width of the border of every `Message` bubble, in `--ui-border-color`. When unset, `0px`: bubbles have no border.",
  "--ui-message-font-size":
    "Font size of the text in a `Message` bubble. When unset, the bubble inherits its size. The header and footer keep `--ui-font-size-caption`.",
  "--ui-message-padding-block":
    "Block padding of a `Message` bubble. When unset, `--ui-space-2`.",
  "--ui-message-padding-inline":
    "Inline padding of a `Message` bubble. When unset, `--ui-space-4`.",
  "--ui-message-radius":
    "Corner radius of a `Message` bubble. When unset, `--ui-radius`, or 1.75 times it with squircle corners where `corner-shape` works. Once a theme sets it, the corners are round. Corners between messages in a run keep `--ui-radius-small`.",
  "--ui-motion":
    "Motion multiplier. `0` disables transitions, `1` is normal speed. Set to `0` automatically under `prefers-reduced-motion`. See [Motion](/guide/theming#motion).",
  "--ui-on-selected":
    "Text color on `--ui-selected`. When unset, `--ui-on-primary` on toggles, the item's own text color on list items and the selected options of a select, and `--ui-text-strong` on a checked `Message` reaction.",
  "--ui-progress-block-size":
    "Height of the track of a `Progress` bar or a `Meter`. When unset, `--ui-space-1`. A round progress keeps its own size.",
  "--ui-progress-value-border-color":
    "A line at the end of the filled part of a `Progress` bar or a `Meter`, at `--ui-border-width`. When unset, there is no line.",
  "--ui-radio-checked-bg-color":
    "Background of a checked `Radio` around its dot. When unset, the choice accent. Set it with `--ui-radio-dot-bg-color` for a ring with a dot.",
  "--ui-radio-dot-bg-color":
    "Color of the dot of a checked `Radio`. When unset, `--ui-choice-on-accent`. `currentColor` takes the label's text color.",
  "--ui-radio-dot-size":
    "Size of the dot of a checked `Radio` at the default size. When unset (`auto`), about half the inside of the radio, rounded down to whole pixels. Small, x-small and large radios, and radios in a dense `List`, keep `auto`.",
  "--ui-radio-size":
    "Size of a `Radio` at the default size, apart from `Checkbox`. When unset, `--ui-choice-size`. Small, x-small and large radios, and radios in a dense `List`, keep their `--ui-choice-size-*`.",
  "--ui-range-thumb-bg-color":
    "Fill of the thumb of a range field. When unset, the choice accent.",
  "--ui-range-thumb-border-color":
    "Border of the thumb of a range field. When unset, `--ui-surface`.",
  "--ui-range-thumb-border-width":
    "Border width of the thumb of a range field. When unset, `3px`.",
  "--ui-range-thumb-shadow":
    "Shadow of the thumb of a range field, under its hover ring. When unset, `0 0 transparent`: no shadow.",
  "--ui-range-thumb-size":
    "Size of the thumb of a default-size range field with a mouse. When unset, `3ex`. Touch screens keep 30px, and small, x-small and large fields their own.",
  "--ui-range-track-bg-color":
    "Fill of the empty track of a range field. When unset, `--ui-track-bg-color`, then `--ui-field-border-color`.",
  "--ui-range-track-block-size":
    "Height of the track of a default-size range field. When unset, `0.75ex`. Small, x-small and large fields keep their own.",
  "--ui-rating-accent":
    "Color of the filled stars of a `Rating`. When unset, `--ui-warning`.",
  "--ui-safe-area-inset-block-end":
    "The part of the bottom of the screen a home indicator covers, `env(safe-area-inset-bottom)`. A `Drawer` at the block end or on an inline side pads its content above it, and a `Toaster` at the block end sits above it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-block-start":
    "The part of the top of the screen a notch or a status bar covers, `env(safe-area-inset-top)`. A `Drawer` at the block start or on an inline side pads its content below it, and a `Toaster` at the block start sits below it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-inline-end":
    "The part of the inline end side a notch or a rounded corner covers, as on a phone held sideways: `env(safe-area-inset-right)`, and `env(safe-area-inset-left)` on a right-to-left page. A `Drawer` on that side or at the block start or end pads its content clear of it, and a `Toaster` keeps its toasts clear of it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-safe-area-inset-inline-start":
    "The part of the inline start side a notch or a rounded corner covers, as on a phone held sideways: `env(safe-area-inset-left)`, and `env(safe-area-inset-right)` on a right-to-left page. A `Drawer` on that side or at the block start or end pads its content clear of it, and a `Toaster` keeps its toasts clear of it. `0px` unless the viewport meta tag has `viewport-fit=cover`.",
  "--ui-select-arrow-inset":
    "Inset of the arrow of a `Select` field from its inline end. When unset, `--ui-space-4`.",
  "--ui-select-arrow-text-color":
    "Color of the arrow of a `Select`. When unset, the select's text color: `--ui-select-text-color`, then `--ui-text-strong`.",
  "--ui-select-bg-color":
    "Background of a `Select` field. When unset, `--ui-field-bg-color`, then `--ui-surface`, like the other fields. Filled selects and selects that show several options keep the field background. Pair it with `--ui-select-text-color`.",
  "--ui-select-check-size":
    "Size of the check on the chosen option in the select picker. When unset, `--ui-icon-size`, or `--ui-icon-size-small` in a dense field.",
  "--ui-select-heading-bg-color":
    "Background of a group heading (the `label` or `legend` of a group) in the select picker. When unset, a shade of the picker background towards `--ui-text-strong`.",
  "--ui-select-heading-font-size":
    "Font size of a group heading in the select picker. When unset, the option size: `--ui-list-item-font-size`, then `--ui-font-size-small`.",
  "--ui-select-heading-font-weight":
    "Weight of a group heading in the select picker. When unset, `--ui-font-weight-emphasis`.",
  "--ui-select-heading-text-color":
    "Text color of a group heading in the select picker. When unset, `--ui-text`.",
  "--ui-select-selected-bg-color":
    "Background of the chosen option in the select picker. When unset, `--ui-selected`, then `--ui-primary` at `--ui-state-selected-alpha-accent`. `transparent` leaves the check alone to mark it. Pair it with `--ui-select-selected-text-color`.",
  "--ui-select-selected-text-color":
    "Text color of the chosen option in the select picker, and of its description. When unset, `--ui-on-selected`, then the option's own color.",
  "--ui-select-text-color":
    "Text and arrow color of a `Select` field, to pair with `--ui-select-bg-color`. When unset, `--ui-text-strong`. Filled selects and selects that show several options keep it.",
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
  "--ui-spinner-border-width":
    "Thickness of the spinner that `aria-busy` draws. When unset, `--ui-border-width-large` or `0.1875em`, whichever is larger.",
  "--ui-spinner-opacity":
    "Opacity of the spinner that `aria-busy` draws. When unset, `0.5`. With more contrast and in forced colors it is `1`.",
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
  "--ui-stepper-border-color":
    "Border of the current and done step markers in a `Stepper`, and the line between done steps. When unset, `--ui-selected-strong`. Steps with an error keep `--ui-invalid`.",
  "--ui-stepper-current-bg-color":
    "Background of the current step marker in a `Stepper`. When unset, `transparent`.",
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
  "--ui-table-border-width":
    "Width of the border around a `Table`. Its bottom side is also the line under the last row, so it stays at least `--ui-border-width`: `0px` keeps only that line. When unset, `--ui-border-width`.",
  "--ui-table-caption-font-size":
    "Font size of a `Table` caption. When unset, `--ui-table-font-size`, then `--ui-font-size-small`.",
  "--ui-table-caption-font-weight":
    "Font weight of a `Table` caption. When unset, the caption inherits its weight.",
  "--ui-table-caption-padding-block":
    "Block padding of a `Table` caption, the same above and below or the space above it and the space below it. When unset, `--ui-space-2`. Dense tables set their own.",
  "--ui-table-caption-text-align":
    "Alignment of a `Table` caption. When unset, `start`.",
  "--ui-table-caption-text-color":
    "Text color of a `Table` caption. When unset, `--ui-text-subtle`.",
  "--ui-table-cell-padding-block":
    "Block padding of `Table` cells. When unset, `--ui-space-1`. The footer keeps at least `--ui-space-2`, and dense and spacious tables set their own.",
  "--ui-table-cell-padding-inline":
    "Inline padding of `Table` cells. When unset, `--ui-space-2`. Dense and spacious tables set their own.",
  "--ui-table-column-border-width":
    "Width of the lines between `Table` columns. When unset, `--ui-border-width`. `0px` leaves only the lines between rows.",
  "--ui-table-font-size":
    "Font size of `Table` cells, and of the caption unless `--ui-table-caption-font-size` is set. When unset, `--ui-font-size-small`.",
  "--ui-table-footer-font-weight":
    "Font weight of the `Table` footer cells. When unset, `--ui-font-weight-label`.",
  "--ui-table-header-bg-color":
    "Background of the `Table` header cells and footer cells. When unset, `--ui-surface-filled`. Row headers in the body keep `--ui-surface`.",
  "--ui-table-header-font-weight":
    "Font weight of `Table` header cells, row headers included. When unset, `--ui-font-weight-label`. The footer takes `--ui-table-footer-font-weight`.",
  "--ui-table-header-padding-block":
    "Block padding of the cells in a `Table` head. When unset, `--ui-table-cell-padding-block`, then `--ui-space-1`. Dense and spacious tables set their own.",
  "--ui-table-header-text-color":
    "Text color of `Table` header cells, row headers included, and of the footer cells, which share the header background. When unset, `--ui-text-strong`.",
  "--ui-table-radius": "Corner radius of `Table`. When unset, `--ui-radius`.",
  "--ui-table-row-hover-bg-color":
    "Background of the cells of a hovered `Table` body row. When unset, `--ui-surface-filled` at 75%. A theme that sets the cell background, `--ui-surface`, has no hover fill.",
  "--ui-tabs-accent":
    "Color of the selected `Tabs` label, also on the pill `--ui-tabs-selected-bg-color` fills, and of the indicator with `.ui-line`. When unset, `--ui-text-strong`. Filled tabs keep `--ui-on-selected-strong`.",
  "--ui-tabs-bg-color":
    "Background of each `Tabs` label, which together make the track behind the selected pill. When unset, `--ui-surface-tonal`. Line and outlined tabs have none.",
  "--ui-tabs-border-color":
    "Border color above and below each `Tabs` label, which together draw the edge of the track, at `--ui-border-width`. When unset, `transparent`. Outlined tabs use `--ui-control-border-color`, and line tabs have no border.",
  "--ui-tabs-divider-border-width":
    "Thickness of a line under the row of horizontal `Tabs` with `.ui-line`, across the whole width, under the indicator, in `--ui-border-color`. When unset, `0px`: there is no line. The line sits at the end of the selected tab, an anchor, so it needs anchor positioning and a checked tab, and wrapping tabs (`.ui-overflow-wrap`), whose rows it would cross, have none.",
  "--ui-tabs-font-weight":
    "Font weight of the `Tabs` labels. When unset, `--ui-font-weight-emphasis`.",
  "--ui-tabs-gap":
    "Space between horizontal `Tabs` without `.ui-line`, so each tab shows the track's fill on its own. When unset, `0px`.",
  "--ui-tabs-indicator-bg-color":
    "Color of the line under the selected tab of `.ui-line` `Tabs`. When unset, `--ui-tabs-accent`, then `--ui-text-strong`.",
  "--ui-tabs-indicator-size":
    "Thickness of the line under the selected tab of `.ui-line` `Tabs`. When unset, `--ui-border-width-large`.",
  "--ui-tabs-line-size":
    "Least height of `Tabs` with `.ui-line`, which don't take `--ui-tabs-size`. When unset, `auto`.",
  "--ui-tabs-padding-inline":
    "Inline padding of a `Tabs` label. When unset, `--ui-space-4`.",
  "--ui-tabs-radius":
    "Corner radius of the `Tabs` track, and the radius the selected tab's corners follow unless `--ui-tabs-selected-radius` is set. When unset, `--ui-control-radius`, then `--ui-radius`.",
  "--ui-tabs-selected-bg-color":
    "Background of the selected pill of the default `Tabs`. When unset, `--ui-surface`, and in dark mode `--ui-text-strong` at `--ui-state-selected-alpha-accent`. Filled, line and outlined tabs set their own.",
  "--ui-tabs-selected-border-color":
    "Border of the selected tab in `Tabs` without a variant. When unset, `--ui-control-border-color`, then `--ui-field-border-color`.",
  "--ui-tabs-selected-inset":
    "Inset of the selected `Tabs` pill from the edge of the track, its border included. When unset, `--ui-space-1`. Line tabs have no track and ignore it.",
  "--ui-tabs-selected-radius":
    "Corner radius of the selected `Tabs` pill. When unset, the track radius less `--ui-tabs-selected-inset`, so the corners nest.",
  "--ui-tabs-size":
    "Least height of horizontal `Tabs` with a track, its border included. When unset, `auto`: the labels set the height. Line and vertical tabs ignore it.",
  "--ui-tabs-text-color":
    "Text color of the unselected tabs in `Tabs`. When unset, `--ui-text-subtle`. Hovered tabs take `--ui-text-strong`.",
  "--ui-text-disabled-strength":
    "How much of `--ui-text` is mixed into `--ui-surface` for `--ui-text-disabled`. `50%`, and `60%` with more contrast.",
  "--ui-text-strength-dark":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in dark mode. `80%`, and `90%` with more contrast.",
  "--ui-text-strength-light":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in light mode. `87%`, and `90%` with more contrast.",
  "--ui-timeline-border-color":
    "Border of the current item's marker in a `Timeline`, and the line between the items before it in `.ui-tracked`. When unset, `--ui-selected-strong`.",
  "--ui-timeline-current-shadow":
    "The halo around the current item's marker in a `Timeline`. When unset, a ring of `--ui-space-1` in `--ui-selected-strong` at `--ui-state-selected-alpha-accent`.",
  "--ui-toast-bg-color":
    "Background of every toast, whatever its severity, with an edge in the same color unless `--ui-border-color-raised` is set. When unset, toasts take the callout fills: `--ui-callout-bg-color` without a severity and the severity's tint with one.",
  "--ui-toast-font-size":
    "Font size of a toast's text. When unset, `--ui-callout-font-size`, then `--ui-font-size-small`.",
  "--ui-toast-gap":
    "Gap between the icon, text and buttons of a toast. When unset, `--ui-space-2`.",
  "--ui-toast-max-inline-size": "Most width of a toast. When unset, `24rem`.",
  "--ui-toast-padding-block":
    "Block padding of a toast. When unset, `--ui-callout-padding-block`, then `--ui-callout-padding`, then `--ui-space-4`.",
  "--ui-toast-padding-inline":
    "Inline padding of a toast. When unset, `--ui-callout-padding-inline`, then `--ui-callout-padding`, then `--ui-space-4`.",
  "--ui-toast-radius":
    "Corner radius of a toast. When unset, `--ui-callout-radius`, then `--ui-radius`.",
  "--ui-toast-shadow": "Shadow of a toast. When unset, `--ui-shadow-overlay`.",
  "--ui-toast-text-color":
    "Text color of every toast, whatever its severity, also for its icon and buttons, to pair with `--ui-toast-bg-color`. When unset, toasts take the callout colors.",
  "--ui-toggle-button-font-weight":
    "Font weight of `ToggleButton` labels. When unset, the label inherits its weight.",
  "--ui-toggle-button-gap":
    "Space between the icon and the label of a `ToggleButton`. When unset, `--ui-space-2`.",
  "--ui-toggle-button-hover-bg-color":
    "Background of a hovered unselected `ToggleButton`. When unset, `--ui-text-strong` at `--ui-state-hover-alpha-light` in light mode and `--ui-state-hover-alpha-dark` in dark mode. With `--ui-button-hover: none`, toggle buttons keep their fill on hover.",
  "--ui-toggle-button-padding-inline":
    "Horizontal padding of a default size `ToggleButton` on its own. When unset, `--ui-space-2`. Items in a `ToggleGroup` keep `--ui-space-2`, and `.ui-large` pads `--ui-space-4`.",
  "--ui-tooltip-bg-color":
    "Background of `Tooltip` and its arrow. When unset, `--ui-surface-inverse`. Pair it with `--ui-tooltip-text-color`.",
  "--ui-tooltip-border-width":
    "Width of the `Tooltip` border, in `--ui-border-color`. When unset, `0px`: there is no border. The arrow has none.",
  "--ui-tooltip-font-size":
    "Font size of a `Tooltip`. When unset, `--ui-font-size-small`.",
  "--ui-tooltip-offset":
    "Space between a `Tooltip` and its trigger. When unset, `--ui-space-2`. With `.ui-arrow`, half the arrow is added.",
  "--ui-tooltip-padding-block":
    "Block padding of `Tooltip`. When unset, `--ui-space-1`.",
  "--ui-tooltip-padding-inline":
    "Inline padding of `Tooltip`. When unset, `--ui-space-2`.",
  "--ui-tooltip-text-color":
    "Text color of `Tooltip`. When unset, `--ui-on-inverse`.",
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
      ...resolveTokens().map((token) => [token.name, token.description]),
      ...specTokens().map((token) => [token.name, token.description]),
    ].toSorted(([a], [b]) => (a < b ? -1 : 1)),
  )
