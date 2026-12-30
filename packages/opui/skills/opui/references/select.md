# Select

A dropdown for picking one value from a list in a form.

- CSS: `opui-css/css/components/select.css`, `opui-css/css/components/field.css` and `opui-css/css/components/list.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/select.md), [Astro](https://opui.dev/astro/components/select.md), [Nunjucks](https://opui.dev/nunjucks/components/select.md), [React](https://opui.dev/react/components/select.md), [Solid](https://opui.dev/solid/components/select.md), [Svelte](https://opui.dev/svelte/components/select.md), [Vue](https://opui.dev/vue/components/select.md).

## SelectButton

### Parts

- `<button>` (root): The select's button, showing the selected option in `<selectedcontent>`.

### Notes

- HTML: Put `<button><selectedcontent></selectedcontent></button>` first in the `<select>`, before the options.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Put it first in your `<select>`. The browser copies the selected option into `<selectedcontent>`, icon and description included. Browsers without customizable select leave it out.

## Accessibility

- The keys are under [Keyboard support](https://opui.dev/html/components/field.md#keyboard-support) on the Field page.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### select.css

- `--_bg-color`: Background of the picker. Set on `::picker(select)`; on the root it is the field background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_divider-gap`: Room the lines of `.ui-border-top` options take, with the line in its middle. Set on `::picker(select)`, smaller in `.ui-dense`. Default: `calc(2 * var(--ui-menu-divider-gap, var(--ui-list-divider-gap, var(--ui-space-2))))`.
- `--_item-gap`: Gap between the parts of an option. Set on `::picker(select)`, smaller in `.ui-dense`. Default: `--ui-space-2`.
- `--_item-min-block-size`: Least height of the options. Set on `::picker(select)`. Default: `--ui-menu-item-size`, then `--ui-list-item-size`, then `--ui-control-size`.
- `--_item-padding-block`: Vertical padding of the options. Set on `::picker(select)`. Default: `--ui-menu-item-padding-block`, then `--ui-list-item-padding-block`, then `--ui-space-2`.
- `--_padding-inline`: Horizontal padding of the picker. Set on `::picker(select)`. Default: `--ui-menu-padding-inline`, then `0px`.
- `--_picker-bg-image`: The image over the picker's background, such as a gradient. Set on the `select`, whose picker reads it. Default: `--ui-surface-image-raised`, then `none`.
- `--_selected-bg-color`: Background of the chosen option. Set on `::picker(select)`. Default: `--ui-select-selected-bg-color`, then `--ui-selected`, then `oklch(from var(--ui-primary) l c h / var(--ui-state-selected-alpha-accent))`.
- `--_selected-text-color`: Text color of the chosen option and its description. When a theme leaves both tokens unset, the option keeps its own color. Default: `--ui-select-selected-text-color`, then `--ui-on-selected`.
- `--_start-size`: Size of the icons in an option and of the check. Set on `::picker(select)`, smaller in `.ui-dense`. Default: `--ui-icon-size-small`.

Outputs: `--_ease-move`, `--_selected-indicator-offset` and `--_selected-shadow`.

### field.css

- `--_accent`: Border color of `.ui-field-container` on focus without `:focus-visible`: a clicked select, file or color input, not a text field. `--ui-invalid` when invalid. Once a theme sets `--ui-field-accent`, it also colors the caret. Default: `--ui-field-accent`, then `--ui-primary`.
- `--_arrow-inset`: Distance of the select and `datalist` arrow from the inline end. `--ui-select-arrow-inset` in a field with a select when a theme sets it. Default: `--ui-space-4`.
- `--_chevron-image`: Mask image of the select and `datalist` arrow. Default: `--ui-icon-expand`.
- `--_chevron-size`: Size of the select and `datalist` arrow. Default: `--ui-icon-size-small`.
- `--_ease`: Easing of the transitions. Default: `--ui-ease`.
- `--_end-end-radius`: End-end corner radius of `.ui-field-container`, `0` against the next control in a `ControlGroup`. Default: `--_radius`.
- `--_end-start-radius`: End-start corner radius of `.ui-field-container`, `0` against another control in a `ControlGroup`. Default: `--_radius`.
- `--_field-padding-block`: Preferred block padding of the control. Set by the size classes. Default: `--ui-space-2`.
- `--_field-padding-inline`: Inline padding of the control and affixes. `--ui-field-padding-inline-small` first in `.ui-small`, or `--ui-field-padding-inline-large` (else `--ui-space-4`) in `.ui-large`. An affix with a `.ui-button` uses `--ui-space-1`. Default: `--ui-field-padding-inline`, then `--ui-space-2`.
- `--_file-button-padding`: Preferred space above and below the `::file-selector-button`, outside `.ui-drop-zone`. `--ui-space-2`, `--ui-space-1` in `.ui-small` and `.ui-x-small`.
- `--_focus-ring-offset`: Offset of the field's focus ring. Inside the field in `Dialog` and `Drawer` content, so the edge of the scrolling content doesn't cut it. Default: `--ui-focus-ring-offset`.
- `--_font-size`: Font size of the control, `.ui-start` and `.ui-end`. Set by `.ui-x-small`, `.ui-small` and `.ui-large` (`--ui-font-size-control-large` first), at least 16px on iPhone and iPad. Default: `--ui-field-font-size`, then `--ui-font-size-control`.
- `--_min-inline-size`: Minimum width of the control beside `.ui-start` and `.ui-end`, which shrink to keep it, capped at the field's width. Defaults to `8ch`, `4ch` with a `StepButton`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_radius`: Corner radius of `.ui-field-container` and the file button, with `--ui-control-radius-small` and `--ui-control-radius-large` first in `.ui-small` and `.ui-large`. Default: `--ui-field-radius`, then `--ui-control-radius`, then `--ui-radius`.
- `--_select-text-color`: Text and arrow color of a select. `--ui-select-text-color` first around a select that shows one option, unless `.ui-filled`. Default: `--ui-text-strong`.
- `--_shadow`: Shadow of `.ui-field-container`. `none` in a `ControlGroup`. Default: `--ui-field-shadow`, then `--ui-shadow-control`.
- `--_size`: Minimum height of `.ui-field-container`, and the width and height of a color field. Set by the size classes. Default: `--ui-field-size`.
- `--_start-end-radius`: Start-end corner radius of `.ui-field-container`, `0` against another control in a `ControlGroup`. Default: `--_radius`.
- `--_start-start-radius`: Start-start corner radius of `.ui-field-container`, `0` against the previous control in a `ControlGroup`. Default: `--_radius`.

Outputs: `--_affix-block-size`, `--_affix-button-size`, `--_affix-padding-block`, `--_affix-text-color`, `--_arrow-padding`, `--_bg-color`, `--_border-color`, `--_duration`, `--_end-min-inline-size`, `--_field-padding-block-fit`, `--_file-button-inset`, `--_focus-border-color`, `--_helper-text-color` and `--_start-min-inline-size`.

### list.css

- `--_actions-margin-inline`: Room between the edge of a clickable item and the buttons beside it in `.ui-actions`. `0` in `.ui-flush`. Default: `--ui-space-2`.
- `--_bg-color`: Background of the list and its items. `.ui-transparent` and `.ui-tonal` set it. Default: `--ui-list-bg-color`, then `--ui-surface-filled`.
- `--_check-image`: The check on the selected item of a `.ui-menu`, a `[role="listbox"]` list or a select picker, as an image used as a mask in the text color. Default: `--ui-icon-check`.
- `--_description-text-color`: Text color of the description paragraph in an item, and `--ui-on-selected` on a selected or current row when a theme sets it. Default: `--ui-text-subtle`.
- `--_divider-border-color`: Color of the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom`, mixed with 20% `--ui-text-strong` in `.ui-tonal`. Default: `--ui-border-color`.
- `--_divider-gap`: Room the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom` take, with the line in its middle. A menu reads `--ui-menu-divider-gap` first. Smaller in `.ui-dense`. Default: `calc(2 * var(--ui-list-divider-gap, var(--ui-space-2)))`.
- `--_hover-bg-color`: Background of hovered items. Default: `--ui-list-item-hover-bg-color`, then `oklch(from var(--ui-primary) l c h / var(--ui-state-hover-alpha-accent))`.
- `--_hover-text-color`: Text color of hovered items. When a theme leaves `--ui-list-item-hover-text-color` unset, items keep their own color. Critical `Menu` items set it to their own color. Default: `--ui-list-item-hover-text-color`.
- `--_item-ease`: Easing of the row transitions. Default: `--ui-ease`.
- `--_item-gap`: Gap between the content of an item. Smaller in `.ui-dense`. Default: `--ui-list-item-gap`, then `--ui-space-4`.
- `--_item-min-block-size`: Least height of items and options. A menu reads `--ui-menu-item-size` first. Dense lists set their own. Default: `--ui-list-item-size`, then `--ui-control-size`.
- `--_item-padding-block`: Vertical padding of items and options. A menu reads `--ui-menu-item-padding-block` first. Dense lists set their own. Default: `--ui-list-item-padding-block`, then `--ui-space-2`.
- `--_item-padding-inline`: Horizontal padding of items, headings and options. Default: `--ui-list-item-padding-inline`, then `--ui-space-4`.
- `--_motion`: Motion multiplier for the row transitions of a `.ui-list`. `0` turns them off. A `Menu` and a select picker read their own.
- `--_padding-inline`: Horizontal padding between the edge of the list and its items. A `Menu` and the select picker set it from `--ui-menu-padding-inline`. The lines between items reach past it to the edges. Default: `0px`.
- `--_radius`: The corner radius of a `.ui-list`, `0` when the list is a direct child of a `Card`, `Accordion` or `Dialog`, which round and clip it themselves. Default: `--ui-radius`.
- `--_selected-bg-color`: Background of selected and current items and options, stronger than `--_hover-bg-color`. With more contrast it is `--_hover-bg-color`, so the text keeps 7:1, and the bar marks the row. Default: `--ui-selected`, then `oklch(from var(--ui-primary) l c h / var(--ui-state-selected-alpha-accent))`.
- `--_selected-indicator-bg-color`: Color of the bar on the start edge of selected and current items and options, which marks them without relying on the fill. Default: `--ui-selected-strong`.
- `--_selected-indicator-size`: Width of the bar on selected and current items. Default: `--ui-border-width-large`.
- `--_selected-text-color`: Text color of a chosen select option and its description. A select sets it from `--ui-select-selected-text-color` first. When neither is set, the option keeps its own color. Default: `--ui-on-selected`.
- `--_start-image-size`: Width of a square image in `.ui-start`. Default: `3.5rem`.
- `--_start-size`: Maximum size of leading and trailing icons, and the indent of `.ui-inset` items. Smaller in `.ui-dense`. Default: `--ui-icon-size`.
- `--_start-video-size`: Height of a video in `.ui-start`, which keeps a 16:9 ratio. Default: `4rem`.

Outputs: `--_font-size`, `--_icon-size`, `--_item-duration`, `--_selected-indicator-offset`, `--_selected-shadow`, `--_size` and `--_text-color`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-choice-size`, `--ui-choice-size-small`, `--ui-contrast`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-control-size`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-duration`, `--ui-duration-fast`, `--ui-ease`, `--ui-ease-move`, `--ui-field-accent`, `--ui-field-affix-bg-color`, `--ui-field-bg-color`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-disabled-bg-color`, `--ui-field-end-text-gap`, `--ui-field-focus-border-color`, `--ui-field-font-size`, `--ui-field-gap`, `--ui-field-helper-font-size`, `--ui-field-helper-invalid-font-weight`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-line-height`, `--ui-field-label-text-color`, `--ui-field-line-height`, `--ui-field-padding-inline`, `--ui-field-padding-inline-large`, `--ui-field-padding-inline-small`, `--ui-field-padding-inline-x-small`, `--ui-field-placeholder-text-color`, `--ui-field-radius`, `--ui-field-required-text-color`, `--ui-field-shadow`, `--ui-field-size`, `--ui-field-size-large`, `--ui-field-size-small`, `--ui-field-size-x-small`, `--ui-field-start-text-gap`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-family-body`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-kbd`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-emphasis`, `--ui-icon-check`, `--ui-icon-expand`, `--ui-icon-hide`, `--ui-icon-show`, `--ui-icon-size`, `--ui-icon-size-large`, `--ui-icon-size-small`, `--ui-invalid`, `--ui-invalid-text`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-list-bg-color`, `--ui-list-border-width`, `--ui-list-divider-gap`, `--ui-list-item-font-size`, `--ui-list-item-gap`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-border-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-padding-block`, `--ui-list-item-padding-inline`, `--ui-list-item-radius`, `--ui-list-item-size`, `--ui-list-padding-block`, `--ui-menu-divider-gap`, `--ui-menu-item-padding-block`, `--ui-menu-item-size`, `--ui-menu-padding-block`, `--ui-menu-padding-inline`, `--ui-menu-radius`, `--ui-motion`, `--ui-on-selected`, `--ui-primary`, `--ui-radius`, `--ui-select-arrow-inset`, `--ui-select-arrow-text-color`, `--ui-select-bg-color`, `--ui-select-check-size`, `--ui-select-heading-bg-color`, `--ui-select-heading-font-size`, `--ui-select-heading-font-weight`, `--ui-select-heading-text-color`, `--ui-select-selected-bg-color`, `--ui-select-selected-text-color`, `--ui-select-text-color`, `--ui-selected`, `--ui-selected-strong`, `--ui-shadow-control`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-space-5`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-filled`, `--ui-surface-image-raised`, `--ui-surface-overlay`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-small`, `--ui-switch-track-inline-size-small`, `--ui-target-min-size`, `--ui-text`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<div class="ui-field">
  <label class="ui-label" for="select-basics-1">Country</label>
  <span class="ui-field-container">
    <select id="select-basics-1" name="country">
      <button>
        <selectedcontent></selectedcontent>
      </button>
      <option value="dk">Denmark</option>
      <option value="fi">Finland</option>
      <option value="no">Norway</option>
      <option value="se">Sweden</option>
    </select>
  </span>
</div>
```

## Astro

`import { Field, SelectButton } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Field, SelectButton } from "opui-css/astro"
---

<Field for="select-basics-1" label="Country">
  <select id="select-basics-1" name="country">
    <SelectButton />
    <option value="dk">Denmark</option>
    <option value="fi">Finland</option>
    <option value="no">Norway</option>
    <option value="se">Sweden</option>
  </select>
</Field>
```

## Nunjucks

`{% from "opui/index.njk" import Field, SelectButton %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Field, SelectButton %}

{% call Field({ for: "select-basics-1", label: "Country" }) %}
  <select id="select-basics-1" name="country">
    {{ SelectButton() }}
    <option value="dk">Denmark</option>
    <option value="fi">Finland</option>
    <option value="no">Norway</option>
    <option value="se">Sweden</option>
  </select>
{% endcall %}
```

## React

`import { Field, SelectButton } from "opui-css/react"`

### Example: Basics

```tsx
import { Field, SelectButton } from "opui-css/react"

export default function Basics() {
  return (
    <Field htmlFor="select-basics-1" label="Country">
      <select id="select-basics-1" name="country">
        <SelectButton />
        <option value="dk">Denmark</option>
        <option value="fi">Finland</option>
        <option value="no">Norway</option>
        <option value="se">Sweden</option>
      </select>
    </Field>
  )
}
```

## Solid

`import { Field, SelectButton } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Field, SelectButton } from "opui-css/solid"

export default function Basics() {
  return (
    <Field for="select-basics-1" label="Country">
      <select id="select-basics-1" name="country">
        <SelectButton />
        <option value="dk">Denmark</option>
        <option value="fi">Finland</option>
        <option value="no">Norway</option>
        <option value="se">Sweden</option>
      </select>
    </Field>
  )
}
```

## Svelte

`import { Field, SelectButton } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Field, SelectButton } from "opui-css/svelte"
</script>

<Field for="select-basics-1" label="Country">
  <select id="select-basics-1" name="country">
    <SelectButton />
    <option value="dk">Denmark</option>
    <option value="fi">Finland</option>
    <option value="no">Norway</option>
    <option value="se">Sweden</option>
  </select>
</Field>
```

## Vue

`import { Field, SelectButton } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Field, SelectButton } from "opui-css/vue"
</script>

<template>
  <Field for="select-basics-1" label="Country">
    <select id="select-basics-1" name="country">
      <SelectButton />
      <option value="dk">Denmark</option>
      <option value="fi">Finland</option>
      <option value="no">Norway</option>
      <option value="se">Sweden</option>
    </select>
  </Field>
</template>
```
