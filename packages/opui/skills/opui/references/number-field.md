# Number field

A number input in a Field with step buttons that step the value down and up, for amounts like a quantity.

- CSS: `opui-css/css/components/step-button.css`, `opui-css/css/components/button.css` and `opui-css/css/components/field.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/number-field.md), [Astro](https://opui.dev/astro/components/number-field.md), [Nunjucks](https://opui.dev/nunjucks/components/number-field.md), [React](https://opui.dev/react/components/number-field.md), [Solid](https://opui.dev/solid/components/number-field.md), [Svelte](https://opui.dev/svelte/components/number-field.md), [Vue](https://opui.dev/vue/components/number-field.md).

## StepButton

### Parts

- `<opui-step-button>` (root): A `.ui-button.ui-round` with `command="--step-down"` or `command="--step-up"`, showing a minus or a plus, or your icon. Disabled with the input, and `aria-disabled` at `min` or `max` or while the input is read-only or `aria-disabled`. Hidden until `<opui-step-button>` is defined.

### Props and modifiers

- `command`: `"--step-down" | "--step-up"`. Which way the button steps: `--step-down` or `--step-up`.
- `for` (Astro, Nunjucks, Solid, Svelte and Vue): `string`. The `id` of the number input, as its button's `commandfor` and `aria-controls`.
- `htmlFor` (React): `string`. The `id` of the number input, as its button's `commandfor` and `aria-controls`.
- `label`: `string`, `aria-label`, default `"Decrease" or "Increase"`. The accessible name of the button, by `command`. Pass it translated.

### Slots

- `default`: The icon, an `svg`.

### Element

- `<opui-step-button>`, defined by `opui-css/elements/step-button.js`:
  - `input`: The `<input>` its button's `commandfor` names, or `null`. Read-only.
  - `step()`: Steps the value by `step` in the button's direction, within `min` and `max` and unless the input is disabled or read-only, and fires `input` and `change`.

### Notes

- HTML: Put `<opui-step-button>` in `.ui-start` and `.ui-end`, around a `.ui-button.ui-round` with `command="--step-down"` or `command="--step-up"`, `commandfor` and `aria-controls` naming the input and an `aria-label`, and import `opui-css/elements/step-button.js`. Without it, the input keeps its own spin buttons.
- Astro, Solid, Svelte and Vue: Put one with `command="--step-down"` in `start` and one with `command="--step-up"` in `end`, next to an `<input type="number">`. It loads `opui-css/elements/step-button.js`. Attributes that aren't props, `class` and `style` go to the `<opui-step-button>`, not the button.
- Nunjucks: Put one with `command="--step-down"` in `slots.start` and one with `command="--step-up"` in `slots.end`, next to an `<input type="number">`, and load `opui-css/elements/step-button.js` on the page. Attributes that aren't props, `class` and `style` go to the `<opui-step-button>`, not the button.
- React: Put one with `command="--step-down"` in `start` and one with `command="--step-up"` in `end`, next to an `<input type="number">`. It loads `opui-css/elements/step-button.js`. Attributes that aren't props, `className` and `style` go to the `<opui-step-button>`, not the button.

## Accessibility

- Screen readers don't announce a value the step buttons change. The arrow keys on the input do.
- Leave parts that only hold step buttons out of `aria-describedby`.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus between the decrease button, the input and the increase button. |
| `Enter`, `Space` | On a step button, steps the value, repeating while held. |
| `Up Arrow`, `Down Arrow` | In the input, steps the value up or down by `step`. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### step-button.css

- `--_min-inline-size`: Minimum width of the input between the step buttons, which fits its value in `.ui-auto-fit`. Default: `4ch`.

### button.css

- `--_accent`: The accent color. Fills, borders, text, hover and active states are derived from it. `.ui-primary` and `.ui-critical` set it. Default: `--ui-button-accent`, then `--ui-control-accent`, then `--ui-palette-strong`.
- `--_accent-filled`: Fill of filled buttons, of hovered outlined buttons unless `--ui-button-hover` is `layer`, of hovered tonal ones when it is unset, and the base of the filled hover and pressed shades. `--ui-critical-fill` in `.ui-critical`, so the light text stays readable while the border keeps `--ui-critical`. `.ui-primary` resets it to `--_accent`, so the token applies to default buttons only. Default: `--ui-button-accent-filled`, then `--_accent`.
- `--_accent-tonal`: Background of `.ui-tonal`. A palette tint in `.ui-critical`, and `--ui-primary-tonal` or the tint in `.ui-primary`. Default: `--ui-surface-tonal`.
- `--_border-width`: The border width. Default: `--ui-border-width`.
- `--_ease`: Easing of the transitions. Default: `--ui-ease`.
- `--_end-end-radius`: The radius of the end-end corner. A `ControlGroup` sets it to `0` where the button joins the next control. Default: `--_radius`.
- `--_end-start-radius`: The radius of the end-start corner. A `ControlGroup` sets it to `0` where the button joins another control. Default: `--_radius`.
- `--_font-size`: The font size. Set by `.ui-x-small` and `.ui-small`. Default: `--ui-font-size-control`.
- `--_icon-padding-inline`: The inline padding on the side of a leading or trailing icon. The size classes set it to three quarters of `--_padding-inline`. Default: `--ui-button-icon-padding-inline`, then `calc(var(--_padding-inline) * 0.75)`.
- `--_icon-size`: The largest size of a direct child `svg`. Icon-only buttons scale it with `--_size`. `--ui-control-icon-size` takes its place when a theme sets it. Default: `0.7lh`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_on-accent`: Text color on a fill of `--_accent`. `.ui-primary` sets `--ui-on-primary`, `.ui-critical` `--ui-on-fill`. Default: `--ui-button-on-accent`, then `--ui-control-on-accent`, then `--ui-palette-on-strong`.
- `--_on-accent-filled`: Text color on `--_accent-filled`: filled buttons, hovered outlined ones unless `--ui-button-hover` is `layer`, and hovered tonal ones when it is unset. Default: `--ui-button-on-accent-filled`, then `--_on-accent`.
- `--_on-accent-tonal`: Text color of `.ui-tonal`. Default: `--_accent`.
- `--_padding-inline`: The inline padding. Set by the size classes from `--ui-button-padding-inline` and its size variants, and on a default-size text button from `--ui-button-text-padding-inline` when a theme sets it.
- `--_radius`: The corner radius, with `--ui-control-radius-small` and `--ui-control-radius-large` first in `.ui-small` and `.ui-large`. `.ui-round` makes it round. Default: `--ui-button-radius`, then `--ui-control-radius`, then `--ui-radius`.
- `--_size`: The height, and the width of an icon-only button. Set by the size classes. Default: `--ui-button-size`.
- `--_start-end-radius`: The radius of the start-end corner. A `ControlGroup` sets it to `0` where the button joins another control. Default: `--_radius`.
- `--_start-start-radius`: The radius of the start-start corner. A `ControlGroup` sets it to `0` where the button joins the control before it. Default: `--_radius`.

Outputs: `--_accent-text`, `--_actions-shift`, `--_bg-color`, `--_border-color`, `--_duration`, `--_filled-active-bg-color`, `--_filled-hover-bg-color`, `--_outlined-active-bg-color`, `--_outlined-active-border-color`, `--_outlined-active-text-color`, `--_outlined-bg-color`, `--_outlined-hover-bg-color`, `--_outlined-hover-border-color`, `--_outlined-hover-text-color`, `--_rest-shadow`, `--_selected-bg-color`, `--_selected-text-color`, `--_selected-tint-bg-color`, `--_shadow`, `--_shape-duration`, `--_text-color`, `--_tonal-active-bg-color`, `--_tonal-active-text-color`, `--_tonal-hover-bg-color`, `--_tonal-hover-text-color`, `--_tonal-selected-bg-color`, `--_transparent-active-bg-color` and `--_transparent-hover-bg-color`.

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

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-accent-filled`, `--ui-button-active-shadow`, `--ui-button-active-translate`, `--ui-button-edge`, `--ui-button-focus`, `--ui-button-font-weight`, `--ui-button-hover`, `--ui-button-hover-shadow`, `--ui-button-hover-translate`, `--ui-button-icon-padding-inline`, `--ui-button-on-accent`, `--ui-button-on-accent-filled`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline`, `--ui-button-padding-inline-large`, `--ui-button-padding-inline-small`, `--ui-button-padding-inline-x-small`, `--ui-button-radius`, `--ui-button-selected-bg-color`, `--ui-button-selected-text-color`, `--ui-button-shadow`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-button-text-padding-inline`, `--ui-card-padding`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-on-accent`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-critical`, `--ui-critical-fill`, `--ui-critical-text`, `--ui-duration`, `--ui-duration-fast`, `--ui-duration-shape`, `--ui-ease`, `--ui-ease-move`, `--ui-ease-shape`, `--ui-field-accent`, `--ui-field-affix-bg-color`, `--ui-field-bg-color`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-disabled-bg-color`, `--ui-field-end-text-gap`, `--ui-field-focus-border-color`, `--ui-field-font-size`, `--ui-field-gap`, `--ui-field-helper-font-size`, `--ui-field-helper-invalid-font-weight`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-line-height`, `--ui-field-label-text-color`, `--ui-field-line-height`, `--ui-field-padding-inline`, `--ui-field-padding-inline-large`, `--ui-field-padding-inline-small`, `--ui-field-padding-inline-x-small`, `--ui-field-placeholder-text-color`, `--ui-field-radius`, `--ui-field-required-text-color`, `--ui-field-shadow`, `--ui-field-size`, `--ui-field-size-large`, `--ui-field-size-small`, `--ui-field-size-x-small`, `--ui-field-start-text-gap`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-highlight`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-family-body`, `--ui-font-family-code`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-decrease`, `--ui-icon-expand`, `--ui-icon-hide`, `--ui-icon-increase`, `--ui-icon-show`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-invalid`, `--ui-invalid-text`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-focus-highlight`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-palette-on-strong`, `--ui-palette-on-tonal`, `--ui-palette-strong`, `--ui-palette-tonal`, `--ui-primary`, `--ui-primary-text`, `--ui-primary-tonal`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-select-arrow-inset`, `--ui-select-bg-color`, `--ui-select-text-color`, `--ui-shadow-control`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-space-5`, `--ui-state-active-alpha-accent`, `--ui-state-active-alpha-dark`, `--ui-state-active-alpha-light`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-target-min-size`, `--ui-text`, `--ui-text-disabled`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<div class="ui-field ui-auto-fit">
  <label class="ui-label" for="number-field-basics-1">Quantity</label>
  <span class="ui-field-container">
    <span class="ui-start" id="number-field-basics-1-start">
      <opui-step-button>
        <button
          class="ui-button ui-round"
          type="button"
          aria-controls="number-field-basics-1"
          aria-label="Decrease"
          command="--step-down"
          commandfor="number-field-basics-1"
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
          ></svg>
        </button>
      </opui-step-button>
    </span>
    <input
      id="number-field-basics-1"
      max="10"
      min="1"
      type="number"
      value="1"
    />
    <span class="ui-end" id="number-field-basics-1-end">
      <opui-step-button>
        <button
          class="ui-button ui-round"
          type="button"
          aria-controls="number-field-basics-1"
          aria-label="Increase"
          command="--step-up"
          commandfor="number-field-basics-1"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24"></svg>
        </button>
      </opui-step-button>
    </span>
  </span>
</div>

<script type="module">
  import "opui-css/elements/step-button.js"
</script>
```

## Astro

`import { Field, StepButton } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Field, StepButton } from "opui-css/astro"
---

<Field autoFit for="number-field-basics-1" label="Quantity">
  <input id="number-field-basics-1" max="10" min="1" type="number" value="1" />
  <StepButton command="--step-down" for="number-field-basics-1" slot="start" />
  <StepButton command="--step-up" for="number-field-basics-1" slot="end" />
</Field>
```

## Nunjucks

`{% from "opui/index.njk" import Field, StepButton %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Field, StepButton %}

{% set start %}{{ StepButton({ command: "--step-down", for: "number-field-basics-1" }) }}{% endset %}
{% set end %}{{ StepButton({ command: "--step-up", for: "number-field-basics-1" }) }}{% endset %}
{% call Field({
  autoFit: true,
  for: "number-field-basics-1",
  label: "Quantity",
  slots: { end: end, start: start }
}) %}
  <input id="number-field-basics-1" max="10" min="1" type="number" value="1" />
{% endcall %}

<script type="module">
  import "opui-css/elements/step-button.js"
</script>
```

## React

`import { Field, StepButton } from "opui-css/react"`

- Client components (`"use client"`): `StepButton`.

### Example: Basics

```tsx
import { Field, StepButton } from "opui-css/react"

export default function Basics() {
  return (
    <Field
      autoFit
      end={<StepButton command="--step-up" htmlFor="number-field-basics-1" />}
      htmlFor="number-field-basics-1"
      label="Quantity"
      start={
        <StepButton command="--step-down" htmlFor="number-field-basics-1" />
      }
    >
      <input
        id="number-field-basics-1"
        max="10"
        min="1"
        type="number"
        defaultValue="1"
      />
    </Field>
  )
}
```

## Solid

`import { Field, StepButton } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Field, StepButton } from "opui-css/solid"

export default function Basics() {
  return (
    <Field
      autoFit
      end={<StepButton command="--step-up" for="number-field-basics-1" />}
      for="number-field-basics-1"
      label="Quantity"
      start={<StepButton command="--step-down" for="number-field-basics-1" />}
    >
      <input
        id="number-field-basics-1"
        max="10"
        min="1"
        type="number"
        defaultValue="1"
      />
    </Field>
  )
}
```

## Svelte

`import { Field, StepButton } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Field, StepButton } from "opui-css/svelte"
</script>

<Field autoFit for="number-field-basics-1" label="Quantity">
  <input id="number-field-basics-1" max="10" min="1" type="number" value="1" />
  {#snippet start()}
    <StepButton command="--step-down" for="number-field-basics-1" />
  {/snippet}
  {#snippet end()}
    <StepButton command="--step-up" for="number-field-basics-1" />
  {/snippet}
</Field>
```

## Vue

`import { Field, StepButton } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Field, StepButton } from "opui-css/vue"
</script>

<template>
  <Field auto-fit for="number-field-basics-1" label="Quantity">
    <input
      id="number-field-basics-1"
      max="10"
      min="1"
      type="number"
      :value.attr="'1'"
    />
    <template #start>
      <StepButton command="--step-down" for="number-field-basics-1" />
    </template>
    <template #end>
      <StepButton command="--step-up" for="number-field-basics-1" />
    </template>
  </Field>
</template>
```
