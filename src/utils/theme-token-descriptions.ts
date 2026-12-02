import { paletteSteps } from "./palette-steps"

export const themeTokenDescriptions: Record<string, string> = {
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
    "Font size of the letters in a default `Avatar`. When unset, the avatar inherits its size.",
  "--ui-avatar-font-size-large":
    "Font size of the letters in an `Avatar` with `.ui-large`. When unset, `--ui-font-size-large`.",
  "--ui-avatar-font-size-small":
    "Font size of the letters in an `Avatar` with `.ui-small`. When unset, `--ui-font-size-small`.",
  "--ui-avatar-size":
    "Size of an `Avatar` at the default size. When unset, `--ui-control-size`.",
  "--ui-avatar-size-large":
    "Size of an `Avatar` with `.ui-large`. When unset, `--ui-control-size-large`.",
  "--ui-avatar-size-small":
    "Size of an `Avatar` with `.ui-small`. When unset, `--ui-control-size-small`.",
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
  "--ui-border-color":
    "Default border color for cards, lists, tables and dividers, on the page and inside every raised or filled surface. `--ui-text-strong` at `--ui-border-strength-light` or `--ui-border-strength-dark` over transparent, so it reads the same on every surface.",
  "--ui-border-color-raised":
    "The edge of every raised surface: tonal and elevated `Card`, `Accordion` and `Dialog`, tonal `Callout` without a severity, filled `Callout`, `Drawer`, `Menu` and the select picker. Set it to outline them all at once, or to `transparent` to drop their edges. When unset, each keeps its own edge: cards, accordions and dialogs the page background, so they stay visible on tonal surfaces, callouts their own fill, and drawers, menus and the picker `--ui-border-color`. The borders inside a raised surface are `--ui-border-color`.",
  "--ui-border-strength-dark":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in dark mode. `11%`, and `55%` with more contrast.",
  "--ui-border-strength-light":
    "How much of `--ui-text-strong` shows through `--ui-border-color` in light mode. `17%`, and `55%` with more contrast.",
  "--ui-border-width":
    "Default border width for components that draw a border.",
  "--ui-border-width-large":
    "Width of emphasized rules: the head and foot rules of rich text tables, the `AvatarGroup` ring, the `Badge` border, the neutral `Chip` dot, the dotted `DescriptionList` rule, the `Tabs` indicator, the bar on a selected `List` row, the `Spinner` ring, and at one and a half times, the blockquote bar.",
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
  "--ui-button-gap":
    "Gap between the icon and the label of a `Button`. When unset, `1ex`.",
  "--ui-button-hover":
    "How `Button` and `ControlGroup` show hover and pressed states. `layer` draws a translucent state layer: the text color over filled and tonal buttons, the accent over outlined ones, which keep their text and border. Filled, tonal, primary and critical buttons use `--ui-state-hover-alpha-accent` and `--ui-state-active-alpha-accent`, and neutral outlined buttons the light and dark alphas. `shade-all` shades the fill of every button that has one, filled and tonal: filled buttons as when unset, tonal ones with `--ui-surface-tonal-hover`, darker in light mode and lighter in dark mode, and a step further when pressed. Outlined buttons fill with the accent, as when unset. `none` changes no fill, text or border on filled, outlined and tonal buttons and on `ToggleButton`, so `--ui-button-hover-translate` and `--ui-button-hover-shadow` carry the hover; text buttons, which don't move, keep their tint. When unset (`shade`), filled buttons shade their fill and outlined and tonal buttons fill with the accent.",
  "--ui-button-hover-shadow":
    "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover. When unset, it keeps `--ui-button-shadow`.",
  "--ui-button-hover-translate":
    "Moves `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover, as a `translate` value. Pair it with `--ui-button-hover-shadow` to press buttons into their shadow. `none` when unset.",
  "--ui-button-icon-padding-inline":
    "Horizontal padding of a default-size `Button` on the side of a leading or trailing icon. When unset, three quarters of its padding. Small, x-small and large buttons keep that.",
  "--ui-button-icon-size":
    "Largest size of an icon in a `Button`, with or without a label. When unset, `--ui-control-icon-size`, then `0.7lh` next to a label and 60% of the button height in an icon-only button.",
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
    "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal`, and of the `Copy` confirmation. Buttons in a `ControlGroup` have none. When unset, `--ui-shadow-control`, the shadow buttons share with toggle buttons, outlined chips and fields. Set it to give buttons alone a shadow, like a pressable edge.",
  "--ui-button-size": "Default `Button` height.",
  "--ui-button-size-large": "`Button` height with `.ui-large`.",
  "--ui-button-size-small": "`Button` height with `.ui-small`.",
  "--ui-button-size-x-small":
    "`Button` and `ControlGroup` height with `.ui-x-small`.",
  "--ui-button-text-padding-inline":
    "Horizontal padding of a `Button` without a variant (a text button) at the default size. When unset, `--ui-button-padding-inline`, then `1.5ex`.",
  "--ui-callout-bg-color":
    "Background of a tonal `Callout` without a severity, and of a toast without one. When unset, `--ui-surface-tonal`. Severities keep their tint.",
  "--ui-callout-border-width":
    "Border width of a `Callout` and a toast. When unset, `--ui-border-width`.",
  "--ui-callout-content-gap":
    "Space between the parts of a `Callout`'s content, such as its title and the paragraph under it. When unset, `--ui-space-2`.",
  "--ui-callout-description-text-color":
    "Color of what follows the heading in the content of a `Callout` without a severity, such as the paragraph under its title. When unset, it keeps the callout's text color. Severities and filled callouts keep theirs.",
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
  "--ui-card-actions-padding-block":
    "Block padding of `Card` actions and of the `Dialog` footer, one value or the start and the end. When unset, `--ui-space-2` on both sides. `0 var(--ui-card-padding)` spaces them like the other parts: the gap above, the card padding below. `Accordion` actions take the start only.",
  "--ui-card-border-color":
    "Border color of outlined cards, and of a `Card` without a variant once `--ui-card-border-width` gives it a border. When unset, `--ui-border-color`. Other variants keep their own edges, and outlined accordions keep `--ui-border-color`.",
  "--ui-card-border-width":
    "Border width of a `Card` without a variant, in `--ui-card-border-color`. When unset, `0px`: a card without a variant has no border. Outlined cards keep `--ui-border-width`.",
  "--ui-card-description-font-size":
    "Font size of the paragraph under the title in a `Card`, `Dialog` or `Drawer` header. When unset, `--ui-font-size-body`.",
  "--ui-card-description-text-color":
    "Text color of the paragraph under the title in `Card`, `Accordion`, `Dialog` and `Drawer` headers. When unset, the paragraph inherits its color.",
  "--ui-card-gap":
    "Gap between the header, content and actions of a `Card` and the parts of a `Dialog`, which `--ui-dialog-gap` overrides. When unset, `--ui-space-4`. Dense cards keep `--ui-space-2`.",
  "--ui-card-header-gap":
    "Space between the title and the paragraph under it in a `Card`, `Dialog` or `Drawer` header. When unset, `0px`.",
  "--ui-card-padding":
    "Padding of `Card`, `Dialog`, `Drawer` and `Accordion` content, headers, footers and actions, and of `Checkbox`, `Radio` and `Switch` cards. When unset, `--ui-space-4`. `--ui-drawer-padding` overrides it for drawers. Card and accordion actions set it to their own inline padding, which caps how far a text button at either end pulls itself out.",
  "--ui-card-title-font-size":
    "Font size of the heading in a `Card` header. When unset, each heading keeps its own size. Dialog and drawer titles take `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` instead.",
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
  "--ui-chip-size": "Default `Chip` height.",
  "--ui-chip-size-large": "`Chip` height with `.ui-large`.",
  "--ui-chip-size-small": "`Chip` height with `.ui-small`.",
  "--ui-chip-size-x-small": "`Chip` height with `.ui-x-small`.",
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
  "--ui-code-bg-color":
    "Background of inline `code` in rich text and `Typography`. `--ui-text` at `--ui-code-bg-alpha-light` in light mode and `--ui-code-bg-alpha-dark` in dark mode, fainter with more contrast so the text stands out.",
  "--ui-code-block-bg-color":
    "Background of `pre.ui-code-block` and `pre` in rich text. `--ui-surface-inverse` in light mode and `--ui-surface-filled` in dark mode, so the block is dark in both.",
  "--ui-code-block-text-color":
    "Text color of `pre.ui-code-block` and `pre` in rich text. `--ui-on-inverse` in light mode and `--ui-text-strong` in dark mode, on `--ui-code-block-bg-color`.",
  "--ui-code-border-color":
    "Border of inline `code` in rich text, drawn inside it at `--ui-border-width` so it takes no space. When unset, inline code has no border.",
  "--ui-code-text-color":
    "Text color of inline `code` in rich text, outside links. When unset, it inherits the text color.",
  "--ui-color-scheme":
    "The color scheme in force: `light`, or `dark` under `prefers-color-scheme: dark`. In print it is `light`, also under `.ui-dark`. `html` reads it as its `color-scheme`, `.ui-light` and `.ui-dark` set it on a part of the page, and `Typography` reads it in a style query. Set the classes, not the token.",
  "--ui-contrast":
    "`more` tightens the contrast primitives (`--ui-text-strength-*`, `--ui-text-disabled-strength`, `--ui-border-strength-*`, `--ui-field-border-strength`, `--ui-code-bg-alpha-*`, `--ui-state-active-alpha-dark`, `--ui-state-selected-alpha-accent` and `--ui-focus-ring-width`) and the lightness and chroma limits the global color tokens are derived within, and every global token derived from them follows. Set to `more` under `prefers-contrast: more` or by `.ui-contrast-more`. Components read it in style queries for shape changes. See [Contrast](/guide/theming#contrast).",
  "--ui-control-accent":
    "The accent every control shares: `Button` and `ControlGroup` without `.ui-primary` or `.ui-critical`, a checked `Checkbox`, `Radio` and `Switch`, and the thumb and fill of a range. Unset by default, so buttons keep `--ui-palette-strong` and choice controls `--ui-primary`. Set it to `--ui-primary` to give every control the brand color in one line, like Material and shadcn, and `--ui-button-accent` or `--ui-choice-accent` to override one of them.",
  "--ui-control-accent-max-chroma-dark":
    "The most chroma a control's accent color keeps in dark mode where it colors text or a mark: `Button` text, the `Checkbox`, `Radio` and `Switch` mark and `Copy` text, whichever optional accent token sets the color. `0.1`.",
  "--ui-control-accent-min-lightness-dark":
    "The least lightness a control's accent color has in dark mode where it colors text or a mark, like `--ui-control-accent-max-chroma-dark`. `0.8`, and `0.9` with more contrast, so a dark accent from an optional accent token still reads on a dark surface.",
  "--ui-control-bg-color":
    "Background of a control without a fill of its own: an outlined `Button` and `Chip`, an unselected `ToggleButton` and an unchecked `Checkbox` and `Radio`. When unset, each keeps its own: `transparent` for buttons and toggle buttons, `--ui-surface` for chips and choices. Their own tokens come first.",
  "--ui-control-border-color":
    "Border color of controls without a fill: `Button` with `.ui-outlined`, also in an outlined `ControlGroup`, `ToggleButton`, `ToggleGroup`, `Chip` with `.ui-outlined`, the track of `Tabs` with `.ui-outlined`, and the selected `Tabs` pill. When unset, outlined buttons use their color, the selected `Tabs` pill `--ui-field-border-color` and the rest `--ui-border-color`. Themes that outline controls like fields set it to `--ui-field-border-color`.",
  "--ui-control-border-color-filled":
    "Border color of controls with a fill: `Button` with `.ui-filled` or `.ui-tonal`, also in a filled or tonal `ControlGroup`, the dividers between buttons in a `ControlGroup` that isn't outlined (unset, filled groups use `currentColor` dividers, or a shade of the accent in primary and critical ones), a checked `ToggleButton`, the selected tab of filled `Tabs`, `Chip` without `.ui-outlined` and the `Carousel` buttons. When unset, buttons and filled tabs have no visible border, the carousel buttons use a shade of their fill and the rest use `--ui-border-color`. Set it with `--ui-control-border-color` to outline every control.",
  "--ui-control-disabled":
    "How a disabled `Button`, `ToggleButton`, `Chip` and range show it. `fade` fades every one with `--ui-state-disabled-opacity` and keeps its colors, like Bootstrap and shadcn. When unset (`gray`), filled and tonal buttons, checked toggle buttons and chips without `.ui-outlined` fade, while text and outlined buttons, unchecked toggle buttons and outlined chips gray their text and border with `--ui-text-disabled` and a range grays its thumb. `Checkbox`, `Radio`, `Switch` and fields always fade.",
  "--ui-control-icon-size":
    "Size of the icons in a `Button`, `ToggleButton` and `Chip` and of the `Accordion` marker. When unset, each keeps its own: `0.7lh` in buttons, `--ui-icon-size` in toggle buttons, `--ui-icon-size-small` in chips and the marker's own size. Their own tokens come first.",
  "--ui-control-on-accent":
    "Text and mark color on a `--ui-control-accent` fill. Set it with `--ui-control-accent`. `--ui-button-on-accent` and `--ui-choice-on-accent` override it per component.",
  "--ui-control-radius":
    "Corner radius of the default-size controls: `Button`, fields, `Chip` and the `Tabs` track. When unset, `--ui-radius`. Their own tokens come first, and `.ui-small` and `.ui-large` take `--ui-control-radius-small` and `--ui-control-radius-large`.",
  "--ui-control-radius-large":
    "Corner radius of a `Button` and a `Field` with `.ui-large`. When unset, each keeps its own: `--ui-button-radius` and `--ui-field-radius`, then `--ui-radius`. Round buttons stay round.",
  "--ui-control-radius-small":
    "Corner radius of a `Button` and a `Field` with `.ui-small`. When unset, each keeps its own: `--ui-button-radius` and `--ui-field-radius`, then `--ui-radius`. Round buttons stay round.",
  "--ui-control-size":
    "Shared default height for fields and buttons so they line up.",
  "--ui-control-size-large": "Shared large height for fields and buttons.",
  "--ui-control-size-small": "Shared small height for fields and buttons.",
  "--ui-control-size-x-small": "Shared x-small height for fields and buttons.",
  "--ui-critical":
    "Severity color for errors and destructive actions. A red at hue 25 by default.",
  "--ui-critical-fill":
    "Critical as a fill under `--ui-on-fill` text: `--ui-critical` with its lightness capped so the text reads on it, darker with more contrast. Critical `Button`s and `ControlGroup` dividers, and the critical `Badge`. A theme that pins its critical fill sets it here.",
  "--ui-critical-text":
    "Critical as a text color: the `.ui-critical` items of a `Menu`, a `.ui-critical` `Button` with no variant or `.ui-outlined`, and `del` and `.ui-del` text. `--ui-critical` with its lightness limited so it reads as text on every surface.",
  "--ui-density":
    "Multiplier for the control sizes: `--ui-control-size*`, `--ui-chip-size*`, `--ui-choice-size*` and the `Switch` thumb and track sizes. `0.875` is compact, `1.125` is comfortable. See [Density](/guide/theming#density).",
  "--ui-dialog-bg-color":
    "Background of `Dialog`. When unset, `--ui-surface-overlay`, then `--ui-surface-raised`.",
  "--ui-dialog-content-font-size":
    "Font size of a `Dialog` content part, its supporting text. When unset, the content inherits its size.",
  "--ui-dialog-content-text-color":
    "Text color of a `Dialog` content part, its supporting text. When unset, the content inherits `--ui-text` from the dialog.",
  "--ui-dialog-divider-border-width":
    "Width of a line under the `Dialog` header and above its footer, in `--ui-border-color`. When unset, `0px`: a dialog has no lines. Set to another width, the header also pads its bottom by the dialog padding.",
  "--ui-dialog-footer-gap":
    "Gap between the items and buttons in the footer of a `Dialog` or `Drawer`. When unset, `--ui-space-2`.",
  "--ui-dialog-footer-padding-block":
    "Block padding of the `Dialog` footer, one value or start and end. When unset, `--ui-card-actions-padding-block`, then `--ui-space-2`.",
  "--ui-dialog-gap":
    "Gap between the header, content and footer of a `Dialog`. When unset, `--ui-card-gap`.",
  "--ui-dialog-margin-block-start":
    "Space above a `Dialog`. When unset, `15dvb`, so dialogs open in the upper part of the screen. `auto` centers them.",
  "--ui-dialog-max-inline-size":
    "Largest width of a `Dialog`, capped to fit the screen. When unset, `60ch`. `--_max-inline-size` changes it for one dialog.",
  "--ui-dialog-padding":
    "Inline padding of the `Dialog` header, content and footer, and the block padding of its outer edges. When unset, `--ui-card-padding`, then `--ui-space-4`.",
  "--ui-dialog-radius":
    "Corner radius for `Dialog`. When unset, dialogs follow `--ui-radius`.",
  "--ui-dialog-shadow":
    "Shadow of an elevated `Dialog`. When unset, `--ui-shadow-overlay`, the shadow of every overlay. Drawers take it too unless `--ui-drawer-shadow` is set. Set it to keep a shadow on dialogs while menus drop theirs.",
  "--ui-dialog-title-font-size":
    "Font size of a heading in a `Dialog` or `Drawer` header. When unset, `--ui-font-size-h4`. A drawer reads `--ui-drawer-title-font-size` first.",
  "--ui-dialog-title-font-weight":
    "Font weight of a heading in a `Dialog` or `Drawer` header. When unset, `--ui-font-weight-heading`.",
  "--ui-divider-gap":
    "Block margin on each side of a `Divider`, times `--ui-space-scale`. Cards, callouts, dialogs and drawers set it to `--ui-space-4`. A divider that is a direct child of a card has no margin, since the card's gap already spaces it.",
  "--ui-drawer-bg-color":
    "Background of `Drawer`. When unset, `--ui-dialog-bg-color`, then `--ui-surface-overlay`, then `--ui-surface-raised`.",
  "--ui-drawer-block-size":
    "Height of a `Drawer` at the block start or end. When unset, 80% of the screen, at most `650px`. `calc-size(auto, min(size, 100dvb - 6rem))` fits it to its content.",
  "--ui-drawer-divider-border-width":
    "Width of the lines under the header and above the footer of a `Drawer`. When unset, `--ui-border-width`. The edge keeps its border.",
  "--ui-drawer-handle-block-size":
    "Thickness of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-space-1`. Setting it or `--ui-drawer-handle-inline-size` shows the handle with every pointer, not only on touch screens.",
  "--ui-drawer-handle-border-color":
    "Color of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-border-color`.",
  "--ui-drawer-handle-inline-size":
    "Length of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-space-8`. Setting it or `--ui-drawer-handle-block-size` shows the handle with every pointer, not only on touch screens.",
  "--ui-drawer-inline-radius":
    "Radius of the inner corners of a `Drawer` at the inline start or end. When unset, `0px`. Drawers at the block start or end take `--ui-drawer-radius`.",
  "--ui-drawer-inline-size":
    "Width of a `Drawer` at the inline start or end, capped to the screen. When unset, `375px`.",
  "--ui-drawer-padding":
    "Padding of the header, content and footer of a `Drawer`. When unset, `--ui-dialog-padding`, then `--ui-card-padding`, then `--ui-space-4`.",
  "--ui-drawer-radius":
    "Corner radius of the inner corners of a `Drawer` at the block start or end. When unset, `0px`. Drawers at the inline start or end stay square.",
  "--ui-drawer-shadow":
    "Shadow of `Drawer`. When unset, `--ui-dialog-shadow`, then `--ui-shadow-overlay`.",
  "--ui-drawer-title-font-size":
    "Font size of a heading in a `Drawer` header. When unset, `--ui-dialog-title-font-size`, then `--ui-font-size-h4`.",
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
  "--ui-field-accent":
    "Border of a focused field the pointer focused, such as a `Select`, the focused box of a `OneTimeCode` and, once set, the caret of `TextField`, `Textarea` and `NumberField`. When unset, `--ui-primary`, and the caret keeps the page's caret color. Invalid fields take `--ui-invalid`.",
  "--ui-field-affix-bg-color":
    "Background of the text at the start or end of a field (`.ui-start` and `.ui-end` without a button), filling the field's height. When unset, they have none.",
  "--ui-field-bg-color":
    "Background of a `Field` around a text input, select or textarea. When unset, `--ui-surface`, the page color.",
  "--ui-field-border-color":
    "Border color of every empty control: a `Field` around a text input, select or textarea, the unchecked `Checkbox`, `Radio` and `Switch` unless `--ui-choice-border-color` is set, the track of a range and the `Progress` outline. `--ui-text-strong` at `--ui-field-border-strength` over transparent, so it reaches 3:1 on every surface. Lighter than `--ui-border-color`, which is decorative, is a choice a theme can make.",
  "--ui-field-border-strength":
    "How much of `--ui-text-strong` shows through `--ui-field-border-color`. `50%`, and `70%` with more contrast.",
  "--ui-field-border-width":
    "Border width for fields, `Checkbox`, `Radio` and `Switch`.",
  "--ui-field-disabled-bg-color":
    "Background of a disabled `Field` without `.ui-filled`, which still fades with `--ui-state-disabled-opacity`. When unset, it keeps its fill.",
  "--ui-field-end-text-gap":
    "Space between a field's control and its end text. When unset, `--ui-field-gap`, then `--ui-space-1`.",
  "--ui-field-focus-border-color":
    "Border of a focused field, such as a `TextField`, `Textarea` or `Select`, with the focus ring. When unset, `--ui-focus-border-color`, then the field's border color. Invalid fields keep theirs.",
  "--ui-field-font-size":
    "Font size of the text in a default-size field: the input, select or textarea, and the text at its start and end. When unset, `--ui-font-size-control`, the size buttons keep.",
  "--ui-field-gap":
    "Space between a field's label, start text and control, and between the control and its end text. When unset, `--ui-space-1`. `--ui-field-start-text-gap` and `--ui-field-end-text-gap` set the space around the helper texts apart.",
  "--ui-field-group-gap":
    "Space between the fields of a `FieldGroup`. When unset, `--ui-space-5`. Groups of only checkboxes, radios or switches, and of only buttons, keep `--ui-space-2`.",
  "--ui-field-helper-font-size":
    "Font size for helper and end text under a field.",
  "--ui-field-helper-line-height":
    "Line height for helper and end text under a field.",
  "--ui-field-helper-text-color":
    "Text color for helper and end text under a field.",
  "--ui-field-invalid-helper-font-weight":
    "Font weight of the start and end text of an invalid `Field`, and of the end text of an invalid `Fieldset`. When unset, they keep the weight around them.",
  "--ui-field-label-font-size": "Font size for field labels.",
  "--ui-field-label-font-weight":
    "Font weight for emphasized field labels and legends.",
  "--ui-field-label-text-color": "Text color for field labels.",
  "--ui-field-line-height":
    "Line height of the text in `TextField`, `Textarea`, `Select` and `NumberField` and of their text affixes. When unset, `--ui-line-height-tight`. A textarea's least height follows it.",
  "--ui-field-padding-inline":
    "Horizontal padding inside a `Field` around a text input, select or textarea. When unset, `--ui-space-2`. `.ui-large` reads `--ui-field-padding-inline-large`.",
  "--ui-field-padding-inline-large":
    "Horizontal padding inside a `Field` with `.ui-large`, around a text input, select or textarea. When unset, `--ui-space-4`.",
  "--ui-field-padding-inline-small":
    "Horizontal padding inside a `Field` with `.ui-small`. When unset, `--ui-field-padding-inline`, then `--ui-space-2`.",
  "--ui-field-placeholder-text-color":
    "Color of placeholder text in fields. When unset, `--ui-text-subtle`.",
  "--ui-field-radius":
    "Corner radius for fields. When unset, they follow `--ui-control-radius`, then `--ui-radius`, also where it's set on a part of the page.",
  "--ui-field-required-text-color": "Color of the required asterisk.",
  "--ui-field-shadow":
    "Shadow of a `Field` around a text input, select or textarea. When unset, it follows `--ui-shadow-control`. Set it to `none` to lift buttons but keep fields flat.",
  "--ui-field-size": "Default field height.",
  "--ui-field-size-large": "Field height with `.ui-large`.",
  "--ui-field-size-small": "Field height with `.ui-small`.",
  "--ui-field-size-x-small": "Field height with `.ui-x-small`.",
  "--ui-field-start-text-gap":
    "Space between a field's start text and its control. When unset, `--ui-field-gap`, then `--ui-space-1`.",
  "--ui-fieldset-legend-gap":
    "Gap between the legend of a `Fieldset` without a description and what follows it. When unset, `--ui-space-4`.",
  "--ui-fluid-max-inline-size":
    "Viewport inline size where `--ui-fluid-progress` reaches 1 and the fluid heading sizes their maximum, 48rem.",
  "--ui-fluid-min-inline-size":
    "Viewport inline size where `--ui-fluid-progress` starts at 0 and the fluid heading sizes at their minimum, 20rem.",
  "--ui-fluid-progress":
    "Position of the viewport inline size in the `--ui-fluid-min-inline-size` to `--ui-fluid-max-inline-size` window, 0 to 1, from `progress()`. `--ui-font-size-h1` to `--ui-font-size-h4` grow with it, and a theme can ramp other values on the same window.",
  "--ui-focus-border-color":
    "Border color of a focused `Button`, `Checkbox`, `Chip`, `Radio`, `Switch` and `ToggleButton`, of a `Field` whose input, select or textarea has focus, and of a checkbox or radio card and a `Card` with a focused card link. It gives the focus ring a second color to sit on, like a dark edge under a bright ring, so pair it with `--ui-focus-ring-offset: 0px`. When set, the focus ring promises its contrast against this border instead of the page. Links and buttons that highlight, with `--ui-link-focus` or `--ui-button-focus` set to `highlight`, show neither the ring nor this border: `--ui-on-focus-highlight` carries their contrast. When unset, each keeps its own border. Forced colors ignore it.",
  "--ui-focus-border-width":
    "Border width of a focused `Checkbox` and `Radio` and of a `Field` whose input, select or textarea has focus, so the focus edge thickens, like GOV.UK's 4px and Material 3's 2dp outlined fields. Never thinner than `--ui-choice-border-width` or `--ui-field-border-width`, and the extra width grows inward, so the check, the dot and the text keep their place. Forced colors keep the wider border. When wider than the ring, it is also the bar under a highlighted link, with `--ui-link-focus` set to `highlight`. When unset, the border keeps its width.",
  "--ui-focus-highlight":
    "Fill of a focused link or button that highlights instead of showing the ring, when `--ui-link-focus` or `--ui-button-focus` is `highlight`: `--ui-focus-ring-color` made opaque. A translucent ring, like Bootstrap's, fills at full strength, since text contrast on a see-through fill depends on what is behind it.",
  "--ui-focus-ring-color":
    "Color of the keyboard focus ring. Black on surfaces lighter than OKLCH 0.6 and white on darker ones, so it reaches 3:1 on any `--ui-surface`.",
  "--ui-focus-ring-inset":
    "Negative offset for focus rings drawn inside a control, such as `List` items and select options: `--ui-focus-ring-width`, or twice `--ui-border-width` when that is wider, so a ring inside a bordered box clears a border as wide as the ring instead of covering it.",
  "--ui-focus-ring-offset": "Distance between a control and its focus ring.",
  "--ui-focus-ring-style": "Outline style of the focus ring.",
  "--ui-focus-ring-width": "Width of the focus ring. `3px` with more contrast.",
  "--ui-font-family-body":
    "Font family for body text, fields and buttons. `system-ui, sans-serif` by default.",
  "--ui-font-family-code":
    "Font family for `code`, `kbd`, `samp` and `pre` in rich text, `.ui-kbd`, `.ui-samp`, `.ui-var`, code blocks and `kbd` in buttons and lists. A monospace stack by default.",
  "--ui-font-family-code-inline":
    "Font family of inline `code` in rich text. When unset, `--ui-font-family-code`. Code blocks keep `--ui-font-family-code`.",
  "--ui-font-family-heading":
    "Font family for `h1`–`h6` and the `.ui-h1`–`.ui-h6` classes. When unset, headings follow `--ui-font-family-body`.",
  "--ui-font-family-kbd":
    "Font of `.ui-kbd`, `kbd` in rich text and the shortcuts in a `Menu`. When unset, `--ui-font-family-code-inline`, then `--ui-font-family-code`.",
  "--ui-font-size-100":
    "The smallest step of the type scale, 12px. `--ui-font-size-caption` reads it. Set the steps to reshape every size at once, or a type token such as `--ui-font-size-body` to move one.",
  "--ui-font-size-200":
    "Type scale step, 14px. `--ui-font-size-small` reads it.",
  "--ui-font-size-300":
    "Type scale step, 16px. `--ui-font-size-body`, `--ui-font-size-control` and `--ui-font-size-h6` read it.",
  "--ui-font-size-400":
    "Type scale step, 18px. `--ui-font-size-h5` reads it, and `--ui-font-size-h4` grows from it.",
  "--ui-font-size-500":
    "Type scale step, 20px. `--ui-font-size-large` reads it, `--ui-font-size-h3` grows from it and `--ui-font-size-h4` grows to it.",
  "--ui-font-size-600":
    "Type scale step, 24px. `--ui-font-size-h2` grows from it and `--ui-font-size-h3` grows to it.",
  "--ui-font-size-700":
    "Type scale step, 32px. `--ui-font-size-h1` grows from it.",
  "--ui-font-size-800":
    "Type scale step, 40px. `--ui-font-size-h2` grows to it.",
  "--ui-font-size-900":
    "The largest step of the type scale, 56px. `--ui-font-size-h1` grows to it.",
  "--ui-font-size-body":
    "Font size of body copy, `Card` text and the `Callout` title. Defaults to `--ui-font-size-300`.",
  "--ui-font-size-caption":
    "Font size of captions, `Badge`, `Chip`, `Divider` labels, `List` secondary text, `Menu` shortcuts, overlines, `small`, `figcaption` and x-small buttons, toggles and fields. Defaults to `--ui-font-size-100`.",
  "--ui-font-size-control":
    "Font size of the default `Button`, `Field`, `Tabs` and `ToggleButton`. Small and x-small sizes read `--ui-font-size-small` and `--ui-font-size-caption`. Defaults to `--ui-font-size-300`.",
  "--ui-font-size-control-large":
    "Font size of a `Button`, `Field` and `ToggleButton` with `.ui-large`. When unset, each keeps its default size: `--ui-font-size-control`, and for fields `--ui-field-font-size` first.",
  "--ui-font-size-control-small":
    "Font size of a `Button`, `Field` and `ToggleButton` with `.ui-small`. When unset, `--ui-font-size-small`.",
  "--ui-font-size-h1":
    "Font size for `h1` and `.ui-h1`. Grows from `--ui-font-size-700` to `--ui-font-size-900` with `--ui-fluid-progress`.",
  "--ui-font-size-h2":
    "Font size for `h2` and `.ui-h2`. Grows from `--ui-font-size-600` to `--ui-font-size-800` with `--ui-fluid-progress`.",
  "--ui-font-size-h3":
    "Font size for `h3` and `.ui-h3`. Grows from `--ui-font-size-500` to `--ui-font-size-600` with `--ui-fluid-progress`.",
  "--ui-font-size-h4":
    "Font size for `h4` and `.ui-h4`. Grows from `--ui-font-size-400` to `--ui-font-size-500` with `--ui-fluid-progress`.",
  "--ui-font-size-h5":
    "Font size for `h5` and `.ui-h5`. Defaults to `--ui-font-size-400`.",
  "--ui-font-size-h6":
    "Font size for `h6` and `.ui-h6`. Defaults to `--ui-font-size-300`.",
  "--ui-font-size-large":
    "Font size of lead paragraphs, `.ui-p.ui-large`, large `Avatar` initials, the `DescriptionList` total row, the value of a small `Stat` and the `OneTimeCode` digits. Defaults to `--ui-font-size-500`.",
  "--ui-font-size-small":
    "Font size of helper text, `Callout`, `Table`, `Tooltip`, code blocks, `List` text, small buttons, toggles and fields, and large chips. Defaults to `--ui-font-size-200`.",
  "--ui-font-weight-body":
    "Font weight for body text, `List` text and `Button` keyboard shortcuts.",
  "--ui-font-weight-emphasis":
    "Font weight for badges, overlines and group labels.",
  "--ui-font-weight-heading": "Font weight for headings, buttons and terms.",
  "--ui-font-weight-label": "Font weight for labels, table headers and titles.",
  "--ui-gray-chroma": "Chroma of the gray ramp. Raise it for tinted grays.",
  "--ui-gray-hue": "Hue of the gray ramp.",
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
  "--ui-info":
    "Severity color for informational messages, and the dotted underline of `abbr`, `dfn`, `.ui-abbr` and `.ui-dfn`. A blue at hue 240 by default, the same blue as the `.ui-info` palette.",
  "--ui-info-fill":
    "Info as a fill under `--ui-on-fill` text: `--ui-info` with its lightness capped so the text reads on it, darker with more contrast. Critical `Button`s and `ControlGroup` dividers, and the info `Badge`. A theme that pins its info fill sets it here.",
  "--ui-info-text":
    "Info as a text color, for informational text outside an `.ui-info` scope. `--ui-info` with its lightness limited so it reads as text on every surface.",
  "--ui-invalid":
    "Color for invalid field borders, fills and outlines. Lighter in dark mode with more contrast, so invalid borders stand out from the page.",
  "--ui-invalid-text":
    "Color for validation messages and invalid labels. `--ui-invalid` with its lightness limited so it reads as text on every surface, so it stays readable where `--ui-invalid` is lighter for borders.",
  "--ui-kbd-bg-color":
    "Background of `.ui-kbd` and `kbd` in rich text. When unset, `--ui-surface-inverse`. Pair it with `--ui-kbd-text-color`.",
  "--ui-kbd-border-color":
    "Border of `.ui-kbd` and `kbd` in rich text, drawn inside it at `--ui-border-width` so it takes no space. When unset, there is no border.",
  "--ui-kbd-font-size":
    "Font size of `.ui-kbd` and `kbd` in rich text, in `em`, so a key scales with the text it sits in. When unset, each inherits its size.",
  "--ui-kbd-font-weight":
    "Font weight of `.ui-kbd` and `kbd` in rich text. When unset, each inherits its weight.",
  "--ui-kbd-text-color":
    "Text color of `.ui-kbd` and `kbd` in rich text. When unset, `--ui-on-inverse`.",
  "--ui-letter-spacing-caps":
    "Letter spacing of uppercase text: overlines and the first paragraph of an `hgroup`.",
  "--ui-letter-spacing-display":
    "Letter spacing of `h1` and `h2`, tighter than the body.",
  "--ui-letter-spacing-heading":
    "Letter spacing of `h3` and `h4`, slightly tighter than the body.",
  "--ui-line-height-body":
    "Line height of the page text set on `html`, and of `Tabs` labels.",
  "--ui-line-height-compact":
    "Line height of short text that isn't page prose: `Checkbox`, `Radio` and `Switch` labels, field start and end text, form descriptions, captions, the lead paragraph, `List` text, the `Stat` label and description and the `Stepper` description. Page text uses `--ui-line-height-body`.",
  "--ui-line-height-tight":
    "Line height of single-line controls and dense text: field inputs, dense `Table` cells, the `Stat` value, `Tooltip`, `Card` captions and keyboard hints in buttons.",
  "--ui-link-focus":
    "How a focused `.ui-link` and a focused link in `.ui-rich-text` show focus. `highlight` fills the link with `--ui-focus-highlight`, draws its text and a bar under it in `--ui-on-focus-highlight` and drops the underline, like GOV.UK. The bar is a block-end border as thick as the focus ring or `--ui-focus-border-width`, whichever is wider, so it follows the writing mode and sits under every line of a wrapped link. The outline stays, transparent, so forced colors still draw the ring. When unset (`ring`), the focus ring shows.",
  "--ui-link-font-weight":
    "Font weight of `.ui-link` and of links in `.ui-rich-text`. When unset, links follow `--ui-font-weight-heading`, the weight of headings.",
  "--ui-link-hover-text-color":
    "Color of a hovered or focused link (`.ui-link` and links in rich text). When unset, the link color 20% darker, or 15% lighter in dark mode.",
  "--ui-link-visited-text-color":
    "Text and underline color of a visited `.ui-link` and of visited links in `.ui-rich-text`. Hover and focus keep their own color. When unset, visited links look like the others.",
  "--ui-list-bg-color":
    "Background of `List`. When unset, `--ui-surface-filled`. Transparent and tonal lists keep their own, and menus and the select picker sit on `--ui-surface-overlay`.",
  "--ui-list-border-color":
    "Color of the border around a `List` that `--ui-list-border-width` draws. When unset, `--ui-border-color`.",
  "--ui-list-border-width":
    "Width of the border around a `List`, in `--ui-list-border-color`. When unset, `0px`: a list has no border.",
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
  "--ui-message-border-color":
    "Color of the border of every `Message` bubble that `--ui-message-border-width` draws. When unset, `--ui-border-color`.",
  "--ui-message-border-width":
    "Width of the border of every `Message` bubble, in `--ui-message-border-color`. When unset, `0px`: bubbles have no border.",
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
  "--ui-neutral":
    "Severity color for neutral messages. `--ui-gray-hue` and `--ui-gray-chroma` at `0.53`, the lightness of `--ui-gray-9`, darker in light mode with more contrast. The `.ui-neutral` scope derives its palette from its hue and chroma.",
  "--ui-neutral-fill":
    "Neutral as a fill under `--ui-on-fill` text: `--ui-neutral` with its lightness capped so the text reads on it, darker with more contrast. Critical `Button`s and `ControlGroup` dividers, and the neutral `Badge`. A theme that pins its neutral fill sets it here.",
  "--ui-neutral-text":
    "Neutral as a text color, for neutral text outside an `.ui-neutral` scope. `--ui-neutral` with its lightness limited so it reads as text on every surface.",
  "--ui-on-fill":
    "Text on an intent fill: `--ui-critical-fill`, `--ui-info-fill`, `--ui-neutral-fill` and `--ui-success-fill` for critical `Button`s and the critical, info, neutral and success `Badge`, and `--ui-choice-checked-accent` and `--ui-choice-invalid-accent` for the checked and invalid choice marks. Near-white in both modes. Not `--ui-palette-on-strong`, which turns dark in dark mode for the light `--ui-palette-strong`.",
  "--ui-on-focus-highlight":
    "Text color on `--ui-focus-highlight`, and the bar under a highlighted link: black or white, whichever reads on it. It switches at OKLCH lightness 0.57, where black and white both reach 4.5:1 on a gray, since it colors text; the focus ring switches at 0.6, which only needs 3:1. Set it to match a brand's focus text, and hand it back under more contrast with the ring color.",
  "--ui-on-inverse": "Text color on `--ui-surface-inverse`.",
  "--ui-on-primary":
    "Text color on `--ui-primary`. Derived with relative color from the primary's relative luminance (the `y` of `xyz-d65`): white on a primary below 0.182, near-black above it, so either side keeps 4.5:1 and a custom `--ui-primary` gets readable text.",
  "--ui-on-primary-tonal":
    "Text color on `--ui-primary-tonal`. Set it with `--ui-primary-tonal`.",
  "--ui-on-selected":
    "Text color on `--ui-selected`. When unset, `--ui-on-primary` on toggles, the item's own text color on list items and the selected options of a select, and `--ui-text-strong` on a checked `Message` reaction.",
  "--ui-on-selected-strong":
    "Text color on `--ui-selected-strong`: the selected tab of filled `Tabs` and the number or icon of the current `Stepper` and `Timeline` markers. Defaults to `--ui-on-primary`.",
  "--ui-on-warning":
    "Text color on a `--ui-warning` fill: the warning `Badge`. White on a warning below 0.182 relative luminance and near-black above it, like `--ui-on-primary`.",
  "--ui-palette-accent":
    "The accent shade of the current palette: `Callout` icons and outlined borders. Stronger with more contrast. The severity `Chip` dot reads it. Re-derived inside every severity scope, so `.ui-success` gets a green one.",
  "--ui-palette-border":
    "The border shade of the current palette: tonal `Callout` borders. Stronger with more contrast. Severity `Chip` borders read it. Re-derived inside every severity scope.",
  "--ui-palette-chroma":
    "Chroma of the palette source color, as a multiplier of `0.21`.",
  "--ui-palette-fill":
    "The current palette as a fill under `--ui-on-fill` text: palette step 9 with its lightness capped like the intent fills, darker with more contrast. The `accent` `Badge`. Re-derived inside every severity scope and `.ui-scope`.",
  "--ui-palette-hue":
    "Hue of the palette source color in degrees. `222.8` (blue) by default, in both color schemes.",
  "--ui-palette-hue-rotate-by":
    "Hue drift per palette step in degrees: each step rotates one more time than the last, so `1` spreads 15° across the ramp. `.ui-critical`, `.ui-info`, `.ui-success` and `.ui-warning` use `1` for livelier tints; `.ui-neutral` and the brand palette `0`.",
  "--ui-palette-on-strong": "Text color on `--ui-palette-strong`.",
  "--ui-palette-on-tonal": "Text color on `--ui-palette-tonal`.",
  "--ui-palette-source":
    "The source color the palette is derived from. When unset, `palette.css` builds it from `--ui-palette-hue` and `--ui-palette-chroma`: `oklch(58% 0.105 222.8)` by default. Set it to replace those two primitives. Any color works: the palette keeps its oklch hue, scales its chroma and sets the lightness per step. See [Palette](/guide/theming#palette).",
  "--ui-palette-strong":
    "The strongest shade of the current palette, the darkest in light mode and the lightest in dark mode, with the most contrast against the page: `Callout` text, the default `Button` fill when `--ui-button-accent` is unset. Severity `Chip` text reads it. Re-derived inside every severity scope.",
  "--ui-palette-text":
    "A readable text shade of the current palette, light enough in dark mode to read as text. Darker in light mode and lighter in dark mode with more contrast. Re-derived inside every severity scope.",
  "--ui-palette-tonal":
    "The tonal fill of the current palette: primary and critical tonal buttons when `--ui-primary-tonal` is unset. Stronger with more contrast. Re-derived inside every severity scope.",
  "--ui-palette-tonal-subtle":
    "A faint fill of the current palette: tonal severity `Callout`s. Tonal severity `Chip`s read it. Re-derived inside every severity scope.",
  "--ui-primary":
    "Brand color for primary actions and accents. Derived from `--ui-primary-source` within the lightness range more contrast narrows. Set `--ui-primary-source` to keep more contrast working, or this token to pin the color.",
  "--ui-primary-source":
    "The brand color `--ui-primary` is derived from, within the lightness range more contrast narrows. Set it to a theme's brand color so more contrast can darken or lighten it while keeping its hue. Setting `--ui-primary` directly pins the color in every contrast mode.",
  "--ui-primary-text":
    "Primary as a text color: links, rich text links, `Callout` link hover, `Button` and `ControlGroup` with `.ui-primary` and no variant or `.ui-outlined`. Defaults to `--ui-primary` with its lightness limited so it reads as text on every surface, and is derived again from the more-contrast primary. Set it when the primary needs another shade for text.",
  "--ui-primary-tonal":
    "Background of `Button` and `ControlGroup` with `.ui-primary` and `.ui-tonal`, and of a tonal `Avatar`. When unset, they use `--ui-palette-tonal`. Material's `primary-container` and shadcn's `secondary` go here.",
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
  "--ui-radius":
    "Corner radius for every component: cards, callouts, menus, buttons and fields follow it, and small parts like `kbd`, tooltips and checkboxes never get rounder than it. Set it to `0` for square corners. Takes a single length.",
  "--ui-radius-large":
    "Largest step of the radius scale, for your own large surfaces that want more rounding than controls. `--ui-radius` times 1.5, so `0` still squares it. No component reads it.",
  "--ui-radius-round":
    "The pill radius for round buttons, avatars, badges, the chip dot, radios, switches, the range track and the carousel buttons and markers.",
  "--ui-radius-small":
    "Corner radius of small parts: `kbd`, inline `code`, `mark`, `var`, `Tooltip`, the file input and a `rounded` `Avatar`. `--ui-radius`, capped at 5px.",
  "--ui-radius-x-small":
    "Corner radius of the `Checkbox` box. `--ui-radius`, capped at 2px.",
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
  "--ui-reactions-checked-border-color":
    "Border of a chosen reaction in `Reactions`. When unset, `--ui-selected-strong`.",
  "--ui-rhythm-step":
    "Vertical rhythm unit. Rich text margins and heading line heights round to it.",
  "--ui-rich-text-flow-gap":
    "Space between paragraphs, lists, blockquotes, tables, `details` and `address` in `.ui-rich-text`, rounded to `--ui-rhythm-step`. Headings, code blocks, figures and `hr` take multiples of it, with more room above headings than below. When unset, `1.25em` of the rich text font size.",
  "--ui-rich-text-heading-margin-block-end":
    "Space below `h1` to `h6` in `.ui-rich-text`, rounded to `--ui-rhythm-step`. `em` is the heading's own font size, so larger headings get more room, and `rem` gives every level the same space. When unset, each level takes a multiple of `--ui-rich-text-flow-gap`: 1 under `h1`, 0.75 under `h2` and 0.5 under `h3` to `h6`. A heading group keeps its own spacing.",
  "--ui-rich-text-heading-margin-block-start":
    "Space above `h1` to `h6` in `.ui-rich-text`, rounded to `--ui-rhythm-step`. It overlaps the margin of the block before, so `0px` leaves the paragraph gap. Give a length: a unitless `0` drops both margins. `em` is the heading's own font size, so larger headings get more room, and `rem` gives every level the same space. When unset, each level takes a multiple of `--ui-rich-text-flow-gap`: 3 above `h1` and `h2`, 2 above `h3` and 1.5 above `h4` to `h6`. A heading group keeps its own spacing.",
  "--ui-rich-text-line-height":
    "Line height of `.ui-rich-text`, for themes whose prose is looser than their interface text. When unset, rich text keeps the line height around it, `--ui-line-height-body` on the page.",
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
  "--ui-selected-strong":
    "Mark of a selected item that has to stand out from the page on its own: the current `Carousel` marker, the bar on the start edge of a selected `List` row, the selected tab of filled `Tabs`, the current `Stepper` and `Timeline` markers, the border of a checked `Message` reaction, and the done part of a `Progress` bar, a `Stepper` and a tracked `Timeline`. Defaults to `--ui-primary`. `--ui-selected` is the fill behind a selected item and may be faint.",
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
  "--ui-space-1":
    "Spacing step 1, 0.25rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-12":
    "Spacing step 12, 3rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-2":
    "Spacing step 2, 0.5rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-3":
    "Spacing step 3, 0.75rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-4":
    "Spacing step 4, 1rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-5":
    "Spacing step 5, 1.25rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-6":
    "Spacing step 6, 1.5rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-7":
    "Spacing step 7, 1.75rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-8":
    "Spacing step 8, 2rem times `--ui-space-scale`: a step's number is its size in quarter rems.",
  "--ui-space-scale":
    "Multiplier for the `--ui-space-*` scale, the gaps, padding and margins of containers such as cards, dialogs, forms and tables, and the padding and gaps of rich text. Controls follow `--ui-density` instead. See [Spacing](/guide/theming#spacing).",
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
  "--ui-success":
    "Severity color for success messages. A green at hue 145 by default.",
  "--ui-success-fill":
    "Success as a fill under `--ui-on-fill` text: `--ui-success` with its lightness capped so the text reads on it, darker with more contrast. Critical `Button`s and `ControlGroup` dividers, and the success `Badge`. A theme that pins its success fill sets it here.",
  "--ui-success-text":
    "Success as a text color, for success text outside an `.ui-success` scope, and `ins` and `.ui-ins` text. `--ui-success` with its lightness limited so it reads as text on every surface.",
  "--ui-surface": "Page and card background.",
  "--ui-surface-filled":
    "Background of filled areas: lists, `.ui-filled` progress and range tracks, table headers and footers, and hovered table rows.",
  "--ui-surface-image":
    "An image, such as a gradient, painted over `--ui-surface` on the page (`html`). `none` when unset. It spans the whole page and scrolls with it, so give gradient stops a length to keep a glow at the top. Contrast checks measure text against `--ui-surface`, so keep the image close to it.",
  "--ui-surface-inverse":
    "Background of `Tooltip`, the `Carousel` buttons and `kbd`, `var`, `.ui-kbd` and `.ui-var`, inverted against the page.",
  "--ui-surface-overlay":
    "Background of what floats over the page: elevated dialogs, drawers, menus, the select picker and the popovers of `Copy` and `FileUpload`. When unset, `--ui-surface-raised`, so overlays and elevated cards share one surface until a theme parts them.",
  "--ui-surface-overlay-image":
    "An image painted over `--ui-surface-overlay`, as `--ui-surface-raised-image` is over `--ui-surface-raised`. When unset, `--ui-surface-raised-image`. Contrast checks measure text against the overlay surface, so keep the image close to it.",
  "--ui-surface-raised":
    "Background of elevated cards and accordions, and of the overlays while `--ui-surface-overlay` is unset.",
  "--ui-surface-raised-image":
    "An image, such as a gradient, painted over `--ui-surface-raised` on elevated cards and accordions, and on the overlays while `--ui-surface-overlay-image` is unset. `none` when unset. Contrast checks measure text against `--ui-surface-raised`, so keep the image close to it.",
  "--ui-surface-tonal": "Background of tonal variants.",
  "--ui-surface-tonal-hover":
    "Hover fill of a `--ui-surface-tonal` surface: clickable `Chip`s, a filled `Field` and tonal `Button`s with `--ui-button-hover: shade-all`. Derived from `--ui-surface-tonal`, darker in light mode and lighter in dark mode.",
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
    "Color of the selected `Tabs` label, and of the indicator with `.ui-line`. When unset, `--ui-text-strong`. Filled tabs keep `--ui-on-selected-strong`.",
  "--ui-tabs-bg-color":
    "Background of each `Tabs` label, which together make the track behind the selected pill. When unset, `--ui-surface-tonal`. Line and outlined tabs have none.",
  "--ui-tabs-border-color":
    "Border color above and below each `Tabs` label, which together draw the edge of the track, at `--ui-border-width`. When unset, `transparent`. Outlined tabs use `--ui-control-border-color`, and line tabs have no border.",
  "--ui-tabs-divider-border-color":
    "Color of the line under the row of horizontal `Tabs` with `.ui-line` that `--ui-tabs-divider-border-width` draws. When unset, `--ui-border-color`.",
  "--ui-tabs-divider-border-width":
    "Thickness of a line under the row of horizontal `Tabs` with `.ui-line`, across the whole width, under the indicator, in `--ui-tabs-divider-border-color`. When unset, `0px`: there is no line. The line sits at the end of the selected tab, an anchor, so it needs anchor positioning and a checked tab, and wrapping tabs (`.ui-overflow-wrap`), whose rows it would cross, have none.",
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
  "--ui-tabs-selected-text-color":
    "Text color of the selected label of the default `Tabs`, for a pill that `--ui-tabs-selected-bg-color` fills. When unset, `--ui-tabs-accent`, then `--ui-text-strong`. Line and outlined tabs keep `--ui-tabs-accent`, and filled tabs `--ui-on-selected-strong`.",
  "--ui-tabs-size":
    "Least height of horizontal `Tabs` with a track, its border included. When unset, `auto`: the labels set the height. Line and vertical tabs ignore it.",
  "--ui-tabs-text-color":
    "Text color of the unselected tabs in `Tabs`. When unset, `--ui-text-subtle`. Hovered tabs take `--ui-text-strong`.",
  "--ui-target-min-size":
    "The least width and height of a control that has no text of its own: a `Button` in a field's `.ui-start` or `.ui-end`, a `Checkbox`, `Radio` or `Switch` whose label is hidden, the `Carousel` markers and the stars of an input `Rating`. `24px`, the WCAG 2.5.8 minimum target size. It follows neither `--ui-density` nor `--ui-space-scale`, so a compact density or a small spacing scale doesn't shrink it. A theme that copies a design system with smaller targets sets it lower, as `bootstrap.css`, `shadcn.css` and `brutalist.css` set `0px`. See [Density](/guide/theming#density).",
  "--ui-text":
    "Body text color. `--ui-text-strong` mixed into `--ui-surface` at `--ui-text-strength-light` or `--ui-text-strength-dark`.",
  "--ui-text-disabled":
    "Text color of disabled buttons and chips. `--ui-text` mixed into `--ui-surface` at `--ui-text-disabled-strength`. Also the label and border of an unchecked disabled `ToggleButton`.",
  "--ui-text-disabled-strength":
    "How much of `--ui-text` is mixed into `--ui-surface` for `--ui-text-disabled`. `50%`, and `60%` with more contrast.",
  "--ui-text-strength-dark":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in dark mode. `80%`, and `90%` with more contrast.",
  "--ui-text-strength-light":
    "How much of `--ui-text-strong` is mixed into `--ui-surface` for `--ui-text` in light mode. `87%`, and `90%` with more contrast.",
  "--ui-text-strong":
    "Strongest text color, for headings, labels and values. Body text is `--ui-text`.",
  "--ui-text-subtle":
    "Secondary text: placeholders, field helper text, overlines, descriptions in `List` and `Menu` items, unselected `Tabs` labels and `Table` captions. `--ui-text` unless a theme sets it.",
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
  "--ui-toggle-button-bg-color":
    "Background of an unselected `ToggleButton`, alone and in a `ToggleGroup`. When unset, `--ui-control-bg-color`, then `transparent`.",
  "--ui-toggle-button-font-weight":
    "Font weight of `ToggleButton` labels. When unset, the label inherits its weight.",
  "--ui-toggle-button-gap":
    "Space between the icon and the label of a `ToggleButton`. When unset, `--ui-space-2`.",
  "--ui-toggle-button-hover-bg-color":
    "Background of a hovered unselected `ToggleButton`. When unset, `--ui-text-strong` at `--ui-state-hover-alpha-light` in light mode and `--ui-state-hover-alpha-dark` in dark mode. With `--ui-button-hover: none`, toggle buttons keep their fill on hover.",
  "--ui-toggle-button-icon-size":
    "Size of the icons in a `ToggleButton`. When unset, `--ui-control-icon-size`, then `--ui-icon-size`.",
  "--ui-toggle-button-padding-inline":
    "Horizontal padding of a default size `ToggleButton` on its own. When unset, `--ui-space-2`. Items in a `ToggleGroup` keep `--ui-space-2`, and `.ui-large` pads `--ui-space-4`.",
  "--ui-toggle-button-shadow":
    "Shadow of a `ToggleButton` on its own. When unset, `--ui-shadow-control`. Items in a `ToggleGroup` have none.",
  "--ui-tooltip-bg-color":
    "Background of `Tooltip` and its arrow. When unset, `--ui-surface-inverse`. Pair it with `--ui-tooltip-text-color`.",
  "--ui-tooltip-border-color":
    "Color of the `Tooltip` border that `--ui-tooltip-border-width` draws. When unset, `--ui-border-color`.",
  "--ui-tooltip-border-width":
    "Width of the `Tooltip` border, in `--ui-tooltip-border-color`. When unset, `0px`: there is no border. The arrow has none.",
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
  "--ui-track-bg-color":
    "The empty part of a track: the unchecked `Switch`, `Progress` and the track of a range. When unset, `Progress` uses `--ui-surface-tonal`, the range its field border and the switch `--ui-surface-tonal` (at `0.58` lightness in dark mode). `--ui-switch-track-bg-color` comes first on the switch.",
  "--ui-underline-hover-thickness":
    "Underline thickness of `Link` and rich text links on hover and keyboard focus. At rest they take `--ui-underline-thickness`.",
  "--ui-underline-offset":
    "Gap between text and its underline for `Link`, rich text links and `Stepper` links.",
  "--ui-underline-offset-small":
    "Gap between text and the underline of `abbr`, `dfn`, `ins` and `u` and their classes.",
  "--ui-underline-thickness":
    "Underline thickness of `Link` and rich text links at rest. When unset, the font's own thickness (`auto`). `--ui-underline-hover-thickness` sets it on hover and keyboard focus.",
  "--ui-warning":
    "Severity color for warnings, an orange at hue 75 by default. Unlike the other severities it keeps its lightness with more contrast: the fill is light and takes dark `--ui-on-warning` text, and `--ui-warning-text` gets the stricter lightness limits instead.",
  "--ui-warning-text":
    "Warning as a text color, for warning text outside a `.ui-warning` scope. `--ui-warning` with its lightness limited so it reads as text on every surface.",
  ...Object.fromEntries(
    paletteSteps().map(({ family, lightness, name, step }) => [
      name,
      family === "color"
        ? `Step ${step} of the palette, at ${lightness} lightness.`
        : `Step ${step} of the gray palette: the lightness of \`--ui-color-${step}\` at \`--ui-gray-chroma\` and \`--ui-gray-hue\`.`,
    ]),
  ),
}
