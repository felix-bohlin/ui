# One-time code

A one-time password (OTP) field: one input drawn as a box per character, with paste and SMS autofill.

- CSS: `opui-css/css/components/one-time-code.css` and `opui-css/css/components/field.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/one-time-code.md), [Astro](https://opui.dev/astro/components/one-time-code.md), [Nunjucks](https://opui.dev/nunjucks/components/one-time-code.md), [React](https://opui.dev/react/components/one-time-code.md), [Solid](https://opui.dev/solid/components/one-time-code.md), [Svelte](https://opui.dev/svelte/components/one-time-code.md), [Vue](https://opui.dev/vue/components/one-time-code.md).

## OneTimeCode

### Parts

- `div.ui-one-time-code` (root): Holds the label, the boxes and the end text, and fits the boxes to its width.
- `.ui-label` (prop `label`, slot `label`): The label for the field.
- `.ui-field-container`: Draws a box per character and a ring on the next one.
- `<input>`: Your input, written directly inside the container with the `id` the field's label names. Its maximum length, from 4 to 8, sets the number of boxes. One-time-code autocomplete lets the browser fill in a code it received; turn it off for a code read off another screen. Mark it required, disabled or invalid like any input.
- `.ui-end-text` (prop `endText`, slot `end-text`): Supporting text displayed below the field.

### Props and modifiers

- `for` (Astro, Nunjucks, Solid, Svelte and Vue): `string`. The `id` of your `<input>`. The label points at it, and the end text gets an id that starts with it: `x-end-text` for `for="x"`. Point the input's `aria-describedby` at it.
- `grouped`: `boolean`, `.ui-grouped`. Draws a dash between the two halves of the code. Use it with an even maximum length.
- `hideLabel`: `boolean`, `.ui-one-time-code > label.ui-sr-only`. Visually hides the label, `.ui-sr-only` instead of `.ui-label`. The input keeps it as its accessible name.
- `htmlFor` (React): `string`. The `id` of your `<input>`, as `htmlFor` like on the element. The label points at it, and the end text gets an id that starts with it: `x-end-text` for `htmlFor="x"`. Point the input's `aria-describedby` at it.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.

### Slots

- `default`: Your `<input>`, which goes in `.ui-field-container`.

### Notes

- HTML: Use one `<input>` with `autocomplete="one-time-code"`, `maxlength` and a matching `pattern`, such as `[0-9]{6}`, plus `inputmode="numeric"` for digits.
- Astro, Nunjucks, Solid, Svelte and Vue: Write the `<input>` inside, with its `id` set to `for`, `autocomplete="one-time-code"`, a `maxlength` from 4 to 8, which sets the number of boxes, and a matching `pattern`: `inputmode="numeric"` and `[0-9]{6}` for digits, or `autocapitalize="characters"`, `spellcheck="false"` and `[A-Za-z0-9]{6}` for letters and digits. Bind it like any input. Other attributes go to the `.ui-one-time-code` root.
- React: Write the `<input>` inside, with its `id` set to `htmlFor`, `autoComplete="one-time-code"`, a `maxLength` from 4 to 8, which sets the number of boxes, and a matching `pattern`: `inputMode="numeric"` and `[0-9]{6}` for digits, or `autoCapitalize="characters"`, `spellCheck={false}` and `[A-Za-z0-9]{6}` for letters and digits. Give it `value` with `onChange`, or `defaultValue`. Other attributes go to the `.ui-one-time-code` root.

## Accessibility

- One input, so screen readers read the code once, not per box.
- The label names the input through `<label for>`, and the end text describes it once the input's `aria-describedby` points at it, so a hint or an error is read after the name, not as part of it.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### one-time-code.css

- `--_box-border-width`: Line width of the boxes and of the ring on the next empty box. Twice as wide while the field has focus. Default: `--ui-field-border-width`.
- `--_box-feather`: Half the width over which the box edges and corners fade, so the arcs stay smooth. The side edges start twice this far inside the corners, and the radius stays this far under a quarter of the cell, so no corner reaches into the next. Default: `0.5px`.
- `--_box-radius`: Corner radius of the boxes and of the ring, capped `--_box-feather` under a quarter of `--_cell-size`. Default: `min(var(--ui-field-radius, var(--ui-control-radius, var(--ui-radius))), var(--_cell-size) * 0.25 - var(--_box-feather))`.
- `--_dash-bg-color`: Color of the dash between the two halves with `.ui-grouped`. Default: `--ui-text-subtle`.
- `--_dash-block-size`: Thickness of the dash. Default: `--ui-border-width-large`.
- `--_font-size`: Font size of the code. `--ui-font-size-body` with `.ui-small` and `.ui-x-small`, and `--ui-font-size-h4` with `.ui-large`. Default: `--ui-font-size-large`.
- `--_max-cell-size`: Widest box: 1.2 times the control size or 1.6 times the font size, rounded to `--ui-space-2`. Default: `round(max(var(--_size) * 1.2, var(--_font-size) * 1.6), var(--ui-space-2))`.

Outputs: `--_box-end`, `--_box-start`, `--_cell-size`, `--_dash-image` and `--_length`.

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

The stylesheets read `--ui-border-width-large`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-duration`, `--ui-ease`, `--ui-field-accent`, `--ui-field-affix-bg-color`, `--ui-field-bg-color`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-disabled-bg-color`, `--ui-field-end-text-gap`, `--ui-field-focus-border-color`, `--ui-field-font-size`, `--ui-field-gap`, `--ui-field-helper-font-size`, `--ui-field-helper-invalid-font-weight`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-line-height`, `--ui-field-label-text-color`, `--ui-field-line-height`, `--ui-field-padding-inline`, `--ui-field-padding-inline-large`, `--ui-field-padding-inline-small`, `--ui-field-padding-inline-x-small`, `--ui-field-placeholder-text-color`, `--ui-field-radius`, `--ui-field-required-text-color`, `--ui-field-shadow`, `--ui-field-size`, `--ui-field-size-large`, `--ui-field-size-small`, `--ui-field-size-x-small`, `--ui-field-start-text-gap`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-family-body`, `--ui-font-family-code`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-h4`, `--ui-font-size-large`, `--ui-font-size-small`, `--ui-icon-expand`, `--ui-icon-hide`, `--ui-icon-show`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-invalid`, `--ui-invalid-text`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-select-arrow-inset`, `--ui-select-bg-color`, `--ui-select-text-color`, `--ui-shadow-control`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-space-5`, `--ui-state-disabled-opacity`, `--ui-surface`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-target-min-size`, `--ui-text`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<div class="ui-one-time-code">
  <label class="ui-label" for="one-time-code-basics-1">Verification code</label>
  <span class="ui-field-container">
    <input
      aria-describedby="one-time-code-basics-1-end-text"
      autocomplete="one-time-code"
      id="one-time-code-basics-1"
      inputmode="numeric"
      maxlength="6"
      name="code"
      pattern="[0-9]{6}"
      required
    />
  </span>
  <span class="ui-end-text" id="one-time-code-basics-1-end-text"
    >The code expires in 10 minutes.</span
  >
</div>
```

## Astro

`import { OneTimeCode } from "opui-css/astro"`

- `OneTimeCode` named slots: `end-text` and `label`. Fill one with `slot="end-text"` on a child.

### Example: Basics

```astro
---
import { OneTimeCode } from "opui-css/astro"
---

<OneTimeCode
  endText="The code expires in 10 minutes."
  for="one-time-code-basics-1"
  label="Verification code"
>
  <input
    aria-describedby="one-time-code-basics-1-end-text"
    autocomplete="one-time-code"
    id="one-time-code-basics-1"
    inputmode="numeric"
    maxlength="6"
    name="code"
    pattern="[0-9]{6}"
    required
  />
</OneTimeCode>
```

## Nunjucks

`{% from "opui/index.njk" import OneTimeCode %}`

- `OneTimeCode` named slots: `slots.endText` and `slots.label`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import OneTimeCode %}

{% call OneTimeCode({
  endText: "The code expires in 10 minutes.",
  for: "one-time-code-basics-1",
  label: "Verification code"
}) %}
  <input
    aria-describedby="one-time-code-basics-1-end-text"
    autocomplete="one-time-code"
    id="one-time-code-basics-1"
    inputmode="numeric"
    maxlength="6"
    name="code"
    pattern="[0-9]{6}"
    required
  />
{% endcall %}
```

## React

`import { OneTimeCode } from "opui-css/react"`

- `OneTimeCode` slot props (`ReactNode`): `children`, `endText` and `label`.

### Example: Basics

```tsx
import { OneTimeCode } from "opui-css/react"

export default function Basics() {
  return (
    <OneTimeCode
      endText="The code expires in 10 minutes."
      htmlFor="one-time-code-basics-1"
      label="Verification code"
    >
      <input
        aria-describedby="one-time-code-basics-1-end-text"
        autoComplete="one-time-code"
        id="one-time-code-basics-1"
        inputMode="numeric"
        maxLength={6}
        name="code"
        pattern="[0-9]{6}"
        required
      />
    </OneTimeCode>
  )
}
```

## Solid

`import { OneTimeCode } from "opui-css/solid"`

- `OneTimeCode` slot props (`JSX.Element`): `children`, `endText` and `label`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { OneTimeCode } from "opui-css/solid"

export default function Basics() {
  return (
    <OneTimeCode
      endText="The code expires in 10 minutes."
      for="one-time-code-basics-1"
      label="Verification code"
    >
      <input
        aria-describedby="one-time-code-basics-1-end-text"
        autocomplete="one-time-code"
        id="one-time-code-basics-1"
        inputmode="numeric"
        maxlength="6"
        name="code"
        pattern="[0-9]{6}"
        required
      />
    </OneTimeCode>
  )
}
```

## Svelte

`import { OneTimeCode } from "opui-css/svelte"`

- `OneTimeCode` slot snippets: `children`, `endText` and `label`.

### Example: Basics

```svelte
<script lang="ts">
  import { OneTimeCode } from "opui-css/svelte"
</script>

<OneTimeCode
  endText="The code expires in 10 minutes."
  for="one-time-code-basics-1"
  label="Verification code"
>
  <input
    aria-describedby="one-time-code-basics-1-end-text"
    autocomplete="one-time-code"
    id="one-time-code-basics-1"
    inputmode="numeric"
    maxlength="6"
    name="code"
    pattern={"[0-9]{6}"}
    required
  />
</OneTimeCode>
```

## Vue

`import { OneTimeCode } from "opui-css/vue"`

- `OneTimeCode` named slots: `end-text` and `label`. Fill one with `<template #end-text>`.

### Example: Basics

```vue
<script setup lang="ts">
import { OneTimeCode } from "opui-css/vue"
</script>

<template>
  <OneTimeCode
    end-text="The code expires in 10 minutes."
    for="one-time-code-basics-1"
    label="Verification code"
  >
    <input
      aria-describedby="one-time-code-basics-1-end-text"
      autocomplete="one-time-code"
      id="one-time-code-basics-1"
      inputmode="numeric"
      maxlength="6"
      name="code"
      pattern="[0-9]{6}"
      required
    />
  </OneTimeCode>
</template>
```
