# Control group

Buttons and fields joined into one control, like a split button or a search field with its button.

- CSS: `opui-css/css/components/control-group.css`, `opui-css/css/components/button.css` and `opui-css/css/components/field.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/control-group.md), [Astro](https://opui.dev/astro/components/control-group.md), [Nunjucks](https://opui.dev/nunjucks/components/control-group.md), [React](https://opui.dev/react/components/control-group.md), [Solid](https://opui.dev/solid/components/control-group.md), [Svelte](https://opui.dev/svelte/components/control-group.md), [Vue](https://opui.dev/vue/components/control-group.md).
- The docs page also documents `Button`, see `button.md`.

## ControlGroup

### Parts

- `.ui-control-group` (root): Container element.
- `& > .ui-field` (`Field`): A `Field` with an input, a select or a textarea (a textarea only in a vertical group). Its `.ui-field-container` joins the controls next to it.
- `& > .ui-button` (`Button`): A button or button link.

### Props and modifiers

- `color`: `"critical"` (`.ui-critical`), `"primary"` (`.ui-primary`). Optional colors for the buttons.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element.
- `overflow`: `"scroll"` (`.ui-overflow-scroll`), `"shrink"` (`.ui-overflow-shrink`), `"wrap"` (default). What the controls do when they don't fit. `wrap` wraps them onto more rows, `scroll` keeps them on one row and scrolls it sideways, and `shrink` keeps them on one row, shrinks the fields and truncates button labels with an ellipsis. Icon-only buttons keep their size.
- `role`: `string`, default `"group"`. The `role` of the root, such as `toolbar`. A passed role replaces `group`.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the buttons and fields.
- `variant`: `"filled"` (`.ui-filled`), `"outlined"` (`.ui-outlined`), `"tonal"` (`.ui-tonal`), `"transparent"` (default). The variant of the buttons.

### Slots

- `default`: The buttons and fields.

### Notes

- HTML: The root needs `role="group"` and a name.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### control-group.css

- `--_divider-accent`: The color `--_divider-enabled-border-color` lightens or darkens by 0.1, like the button's `--_accent-tonal`: `--ui-surface-tonal`, the palette tint in `.ui-critical`, and `--ui-primary-tonal` or the tint in `.ui-primary`. In a filled `.ui-critical` or `.ui-primary` group, `--ui-critical-fill` or `--ui-primary`, like the button's `--_accent-filled`.
- `--_divider-enabled-border-color`: Color of the line while a button in the group is enabled, from `--_divider-accent`. In a `.ui-filled` group without a color, `currentColor`, so where the buttons overlap each one draws the line in its own text color, and the rule between them is `transparent`, so the surface behind the group shows through. `--ui-control-border-color-filled`, the optional global token for filled controls, replaces it when a theme sets it.

Outputs: `--_border-color`, `--_divider-border-color`, `--_divider-disabled-border-color`, `--_divider-gap`, `--_end-end-radius`, `--_end-start-radius`, `--_overlap`, `--_ring-reach`, `--_shadow`, `--_start-border-color`, `--_start-end-radius` and `--_start-start-radius`.

### button.css

- `--_accent`: The accent color. Fills, borders, text, hover and active states are derived from it. Defaults to `--ui-button-accent` when a theme sets it. `.ui-primary` and `.ui-critical` set it.
- `--_accent-filled`: Fill of filled buttons, of hovered outlined buttons unless `--ui-button-hover` is `layer`, of hovered tonal ones when it is unset, and the base of the filled hover and pressed shades. `--ui-button-accent-filled` when a theme sets it, else `--_accent`, and in `.ui-critical` `--ui-critical-fill`, so the light text stays readable while the border keeps `--ui-critical`. `.ui-primary` resets it to `--_accent`, so the token applies to default buttons only.
- `--_accent-tonal`: Background of `.ui-tonal`. `--ui-surface-tonal`, a palette tint in `.ui-critical`, and `--ui-primary-tonal` or the tint in `.ui-primary`.
- `--_border-width`: The border width.
- `--_ease`: Easing of the transitions. Defaults to `--ui-ease`.
- `--_end-end-radius`: The radius of the end-end corner. Defaults to `--_radius`. A `ControlGroup` sets it to `0` where the button joins the next control.
- `--_end-start-radius`: The radius of the end-start corner. Defaults to `--_radius`. A `ControlGroup` sets it to `0` where the button joins another control.
- `--_font-size`: The font size. Set by `.ui-x-small` and `.ui-small`.
- `--_icon-padding-inline`: The inline padding on the side of a leading or trailing icon. `--ui-button-icon-padding-inline` at the default size when a theme sets it, otherwise three quarters of `--_padding-inline`.
- `--_icon-size`: The largest size of a direct child `svg`. Icon-only buttons scale it with `--_size`. `--ui-button-icon-size` takes its place when a theme sets it.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off.
- `--_on-accent`: Text color on a fill of `--_accent`. Defaults to `--ui-button-on-accent` when a theme sets it. `.ui-primary` sets `--ui-on-primary`, `.ui-critical` `--ui-on-fill`.
- `--_on-accent-filled`: Text color on `--_accent-filled`: filled buttons, hovered outlined ones unless `--ui-button-hover` is `layer`, and hovered tonal ones when it is unset. `--ui-button-on-accent-filled` when a theme sets it, else `--_on-accent`.
- `--_on-accent-tonal`: Text color of `.ui-tonal`.
- `--_padding-inline`: The inline padding. Set by the size classes from `--ui-button-padding-inline` and its size variants, and on a default-size text button from `--ui-button-text-padding-inline` when a theme sets it.
- `--_radius`: The corner radius. Defaults to `--ui-button-radius`, or `--ui-radius` when the theme doesn't set it, with `--ui-control-radius-small` and `--ui-control-radius-large` first in `.ui-small` and `.ui-large`. `.ui-round` makes it round.
- `--_size`: The height, and the width of an icon-only button. Defaults to `--ui-button-size`, set by the size classes.
- `--_start-end-radius`: The radius of the start-end corner. Defaults to `--_radius`. A `ControlGroup` sets it to `0` where the button joins another control.
- `--_start-start-radius`: The radius of the start-start corner. Defaults to `--_radius`. A `ControlGroup` sets it to `0` where the button joins the control before it.

Outputs: `--_accent-text`, `--_actions-shift`, `--_bg-color`, `--_border-color`, `--_duration`, `--_filled-active-bg-color`, `--_filled-hover-bg-color`, `--_outlined-active-bg-color`, `--_outlined-active-border-color`, `--_outlined-active-text-color`, `--_outlined-bg-color`, `--_outlined-hover-bg-color`, `--_outlined-hover-border-color`, `--_outlined-hover-text-color`, `--_rest-shadow`, `--_selected-bg-color`, `--_selected-text-color`, `--_selected-tint-bg-color`, `--_shadow`, `--_text-color`, `--_tonal-active-bg-color`, `--_tonal-active-text-color`, `--_tonal-hover-bg-color`, `--_tonal-hover-text-color`, `--_tonal-selected-bg-color`, `--_transparent-active-bg-color` and `--_transparent-hover-bg-color`.

### field.css

- `--_accent`: Border color of `.ui-field-container` on focus without `:focus-visible`: a clicked select, file or color input, not a text field. Defaults to `--ui-field-accent`, else `--ui-primary`, and `--ui-invalid` when invalid. Once a theme sets `--ui-field-accent`, it also colors the caret.
- `--_arrow-inset`: Distance of the select and `datalist` arrow from the inline end. `--ui-space-4`, or `--ui-select-arrow-inset` in a field with a select when a theme sets it.
- `--_chevron-image`: Mask image of the select and `datalist` arrow. Defaults to `--ui-icon-expand`.
- `--_chevron-size`: Size of the select and `datalist` arrow.
- `--_ease`: Easing of the transitions. Defaults to `--ui-ease`.
- `--_end-end-radius`: End-end corner radius of `.ui-field-container`. Defaults to `--_radius`, `0` against the next control in a `ControlGroup`.
- `--_end-start-radius`: End-start corner radius of `.ui-field-container`. Defaults to `--_radius`, `0` against another control in a `ControlGroup`.
- `--_field-padding-block`: Preferred block padding of the control. Set by the size classes.
- `--_field-padding-inline`: Inline padding of the control and affixes. Defaults to `--ui-field-padding-inline` (else `--ui-space-2`), `--ui-field-padding-inline-small` first in `.ui-small`, or `--ui-field-padding-inline-large` (else `--ui-space-4`) in `.ui-large`. An affix with a `.ui-button` uses `--ui-space-1`.
- `--_file-button-padding`: Preferred space above and below the `::file-selector-button`, outside `.ui-drop-zone`. `--ui-space-2`, `--ui-space-1` in `.ui-small` and `.ui-x-small`.
- `--_font-size`: Font size of the control, `.ui-start` and `.ui-end`. `--ui-field-font-size`, else `--ui-font-size-control`. Set by `.ui-x-small`, `.ui-small` and `.ui-large` (`--ui-font-size-control-large` first), at least 16px on iPhone and iPad.
- `--_min-inline-size`: Minimum width of the control beside `.ui-start` and `.ui-end`, which shrink to keep it, capped at the field's width. Defaults to `8ch`, `4ch` with a `StepButton`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off.
- `--_radius`: Corner radius of `.ui-field-container` and the file button. Defaults to `--ui-field-radius`, else `--ui-radius`, with `--ui-control-radius-small` and `--ui-control-radius-large` first in `.ui-small` and `.ui-large`.
- `--_select-text-color`: Text and arrow color of a select. `--ui-text-strong`, or `--ui-select-text-color` around a select that shows one option, unless `.ui-filled`.
- `--_shadow`: Shadow of `.ui-field-container`. Defaults to `--ui-field-shadow`, else `--ui-shadow-control`; `none` in a `ControlGroup`.
- `--_size`: Minimum height of `.ui-field-container`, and the width and height of a color field. Defaults to `--ui-field-size`, set by the size classes.
- `--_start-end-radius`: Start-end corner radius of `.ui-field-container`. Defaults to `--_radius`, `0` against another control in a `ControlGroup`.
- `--_start-start-radius`: Start-start corner radius of `.ui-field-container`. Defaults to `--_radius`, `0` against the previous control in a `ControlGroup`.

Outputs: `--_affix-block-size`, `--_affix-button-size`, `--_affix-padding-block`, `--_affix-text-color`, `--_arrow-padding`, `--_bg-color`, `--_border-color`, `--_duration`, `--_end-min-inline-size`, `--_field-padding-block-fit`, `--_file-button-inset`, `--_focus-border-color`, `--_helper-text-color` and `--_start-min-inline-size`.

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-accent-filled`, `--ui-button-active-shadow`, `--ui-button-active-translate`, `--ui-button-edge`, `--ui-button-focus`, `--ui-button-font-weight`, `--ui-button-gap`, `--ui-button-hover`, `--ui-button-hover-shadow`, `--ui-button-hover-translate`, `--ui-button-icon-padding-inline`, `--ui-button-icon-size`, `--ui-button-on-accent`, `--ui-button-on-accent-filled`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline`, `--ui-button-padding-inline-large`, `--ui-button-padding-inline-small`, `--ui-button-padding-inline-x-small`, `--ui-button-radius`, `--ui-button-selected-bg-color`, `--ui-button-selected-text-color`, `--ui-button-shadow`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-button-text-padding-inline`, `--ui-card-padding`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-on-accent`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-critical`, `--ui-critical-fill`, `--ui-critical-text`, `--ui-duration`, `--ui-duration-fast`, `--ui-ease`, `--ui-ease-move`, `--ui-field-accent`, `--ui-field-affix-bg-color`, `--ui-field-bg-color`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-disabled-bg-color`, `--ui-field-end-text-gap`, `--ui-field-focus-border-color`, `--ui-field-font-size`, `--ui-field-gap`, `--ui-field-helper-font-size`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-invalid-helper-font-weight`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-text-color`, `--ui-field-line-height`, `--ui-field-padding-inline`, `--ui-field-padding-inline-large`, `--ui-field-padding-inline-small`, `--ui-field-placeholder-text-color`, `--ui-field-radius`, `--ui-field-required-text-color`, `--ui-field-shadow`, `--ui-field-size`, `--ui-field-size-large`, `--ui-field-size-small`, `--ui-field-size-x-small`, `--ui-field-start-text-gap`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-highlight`, `--ui-focus-ring-color`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-family-body`, `--ui-font-family-code`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-expand`, `--ui-icon-hide`, `--ui-icon-show`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-invalid`, `--ui-invalid-text`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-focus-highlight`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-palette-on-strong`, `--ui-palette-on-tonal`, `--ui-palette-strong`, `--ui-palette-tonal`, `--ui-primary`, `--ui-primary-text`, `--ui-primary-tonal`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-select-arrow-inset`, `--ui-select-bg-color`, `--ui-select-text-color`, `--ui-shadow-control`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-space-5`, `--ui-state-active-alpha-accent`, `--ui-state-active-alpha-dark`, `--ui-state-active-alpha-light`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-target-min-size`, `--ui-text`, `--ui-text-disabled`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Variants

```html
<div class="ui-control-group" role="group" aria-label="Edit history">
  <button class="ui-button" type="button">Undo</button>
  <button class="ui-button" type="button">Redo</button>
  <a class="ui-button" href="#">History</a>
</div>

<div
  class="ui-control-group ui-outlined"
  role="group"
  aria-label="Edit history"
>
  <button class="ui-button" type="button">Undo</button>
  <button class="ui-button" type="button">Redo</button>
  <a class="ui-button" href="#">History</a>
</div>

<div class="ui-control-group ui-tonal" role="group" aria-label="Edit history">
  <button class="ui-button" type="button">Undo</button>
  <button class="ui-button" type="button">Redo</button>
  <a class="ui-button" href="#">History</a>
</div>

<div class="ui-control-group ui-filled" role="group" aria-label="Edit history">
  <button class="ui-button" type="button">Undo</button>
  <button class="ui-button" type="button">Redo</button>
  <a class="ui-button" href="#">History</a>
</div>
```

## Astro

`import { ControlGroup } from "opui-css/astro"`

### Example: Variants

```astro
---
import { Button, ControlGroup } from "opui-css/astro"
---

<ControlGroup aria-label="Edit history">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="outlined">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="tonal">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="filled">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>
```

## Nunjucks

`{% from "opui/index.njk" import ControlGroup %}`

### Example: Variants

```njk
{% from "opui/index.njk" import Button, ControlGroup %}

{% call ControlGroup({ "aria-label": "Edit history" }) %}
  {% call Button() %}Undo{% endcall %}
  {% call Button() %}Redo{% endcall %}
  {% call Button({ href: "#" }) %}History{% endcall %}
{% endcall %}

{% call ControlGroup({ "aria-label": "Edit history", variant: "outlined" }) %}
  {% call Button() %}Undo{% endcall %}
  {% call Button() %}Redo{% endcall %}
  {% call Button({ href: "#" }) %}History{% endcall %}
{% endcall %}

{% call ControlGroup({ "aria-label": "Edit history", variant: "tonal" }) %}
  {% call Button() %}Undo{% endcall %}
  {% call Button() %}Redo{% endcall %}
  {% call Button({ href: "#" }) %}History{% endcall %}
{% endcall %}

{% call ControlGroup({ "aria-label": "Edit history", variant: "filled" }) %}
  {% call Button() %}Undo{% endcall %}
  {% call Button() %}Redo{% endcall %}
  {% call Button({ href: "#" }) %}History{% endcall %}
{% endcall %}
```

## React

`import { ControlGroup } from "opui-css/react"`

### Example: Variants

```tsx
import { Button, ControlGroup } from "opui-css/react"

export default function Variants() {
  return (
    <>
      <ControlGroup aria-label="Edit history">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="outlined">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="tonal">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="filled">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>
    </>
  )
}
```

## Solid

`import { ControlGroup } from "opui-css/solid"`

### Example: Variants

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, ControlGroup } from "opui-css/solid"

export default function Variants() {
  return (
    <>
      <ControlGroup aria-label="Edit history">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="outlined">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="tonal">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>

      <ControlGroup aria-label="Edit history" variant="filled">
        <Button>Undo</Button>
        <Button>Redo</Button>
        <Button href="#">History</Button>
      </ControlGroup>
    </>
  )
}
```

## Svelte

`import { ControlGroup } from "opui-css/svelte"`

### Example: Variants

```svelte
<script lang="ts">
  import { Button, ControlGroup } from "opui-css/svelte"
</script>

<ControlGroup aria-label="Edit history">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="outlined">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="tonal">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>

<ControlGroup aria-label="Edit history" variant="filled">
  <Button>Undo</Button>
  <Button>Redo</Button>
  <Button href="#">History</Button>
</ControlGroup>
```

## Vue

`import { ControlGroup } from "opui-css/vue"`

### Example: Variants

```vue
<script setup lang="ts">
import { Button, ControlGroup } from "opui-css/vue"
</script>

<template>
  <ControlGroup aria-label="Edit history">
    <Button>Undo</Button>
    <Button>Redo</Button>
    <Button href="#">History</Button>
  </ControlGroup>

  <ControlGroup aria-label="Edit history" variant="outlined">
    <Button>Undo</Button>
    <Button>Redo</Button>
    <Button href="#">History</Button>
  </ControlGroup>

  <ControlGroup aria-label="Edit history" variant="tonal">
    <Button>Undo</Button>
    <Button>Redo</Button>
    <Button href="#">History</Button>
  </ControlGroup>

  <ControlGroup aria-label="Edit history" variant="filled">
    <Button>Undo</Button>
    <Button>Redo</Button>
    <Button href="#">History</Button>
  </ControlGroup>
</template>
```
