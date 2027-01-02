# Checkbox

A box people check for choices submitted with a form, alone or in a group.

- CSS: `opui-css/css/components/checkbox.css`, `opui-css/css/components/choice.css`, `opui-css/css/components/select-all.css`, `opui-css/css/components/card.css` and `opui-css/css/components/form.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/checkbox.md), [Astro](https://opui.dev/astro/components/checkbox.md), [Nunjucks](https://opui.dev/nunjucks/components/checkbox.md), [React](https://opui.dev/react/components/checkbox.md), [Solid](https://opui.dev/solid/components/checkbox.md), [Svelte](https://opui.dev/svelte/components/checkbox.md), [Vue](https://opui.dev/vue/components/checkbox.md).
- The docs page also documents `FieldGroup`, see `form.md`.

## Checkbox

### Parts

- `label.ui-checkbox` (root): Container element.
- `<input>` (model): The checkbox input.
- `.ui-label` (prop `label`, slot `default`): The label.
- `.ui-end-text` (prop `endText`, slot `end-text`): Supporting text displayed below the label.

### Props and modifiers

- `card`: `boolean`, `.ui-card`. Renders the checkbox as a card: a padded, outlined surface that tints when hovered and when checked, with the label and `endText` inside. Add `spread` to put the input at the end, and `variant` to change the surface.
- `disabled`: `boolean`, `input[aria-disabled="true"]`, `input[disabled]`. Dims the checkbox and shows a not-allowed cursor. `aria-disabled="true"` looks the same, but keeps the checkbox focusable and its value in the form, and doesn't stop the change, so block it with a script.
- `error`: `boolean`, `input[aria-invalid="true"]`. Marks the control invalid and shows error styles.
- `hideLabel`: `boolean`, `.ui-checkbox > span.ui-sr-only`. Visually hides the label, `.ui-sr-only` instead of `.ui-label`.
- `id`: `string`. The id of the `<input>`.
- `indeterminate`: `boolean`, `input[data-indeterminate]`. Shows a partially checked state. Sets the `indeterminate` property on the `<input>`.
- `name`: `string`. The name of the `<input>`.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element. `vertical` stacks the label under the input.
- `required`: `boolean`, `input[required]`. Adds a required mark after the label. The form won't submit until it's checked.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- `spread`: `boolean`, `.ui-spread`. Pushes the label and the input to opposite ends.
- `value`: `string`. The value of the `<input>`, submitted with the form when it's checked.
- `variant`: `"elevated"` (`.ui-elevated`), `"outlined"` (default), `"tonal"` (`.ui-tonal`). The surface of the card, with `card`. `outlined` has a border, `tonal` a tinted surface and `elevated` a shadow, like Card.

Model: `checked` (`boolean | (string | number)[]`), the checked state, or the checked values of a group. Astro, Nunjucks, React and Solid `checked`, Svelte `bind:checked`, `bind:group`, Vue `v-model`.

### Notes

- HTML: `data-indeterminate` needs `checkbox.js`. It sets the `indeterminate` property, and keeps it in step when the attribute changes or a checkbox is added.
- Astro, Nunjucks and Vue: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or the slot.
- React: Attributes that aren't props go to the `<input>`, like `autoFocus` and `form`, and `className` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. Use `checked` with `onChange`, or `defaultChecked`. For a group, keep the checked values in your own state.
- Solid: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. `checked` sets the state and follows it when it changes, and `onChange` reports changes. For a group, keep the checked values in your own state.
- Svelte: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`.

## CheckboxInput

### Parts

- `<input type="checkbox">` (root): The checkbox input, without a label.

### Props and modifiers

- `indeterminate`: `boolean`, `[data-indeterminate]`. Shows a partially checked state. Sets the `indeterminate` property on the `<input>`.
- `name`: `string`. The name of the `<input>`.

Model: `checked` (`boolean | (string | number)[]`), the checked state, or the checked values of a group. Astro, Nunjucks, React and Solid `checked`, Svelte `bind:checked`, `bind:group`, Vue `v-model`.

### Notes

- Astro, Nunjucks, React, Solid, Svelte and Vue: The checkbox `<input>` without the label, for a custom layout inside a `label.ui-checkbox`, such as the end of a `ListItem` with `choice="checkbox"`. Attributes that aren't props go to the `<input>`.

## SelectAll

### Parts

- `opui-select-all.ui-select-all` (root): The `<opui-select-all>` custom element, `display: contents`, around the group, such as a `Fieldset` or a `Table`.
- `<input type="checkbox" data-select-all>`: The checkbox that checks and unchecks the other enabled checkboxes inside. It's checked when they all are, and `indeterminate` when some are.

### Slots

- `default`: The group: the controlling checkbox and the checkboxes it controls.

### Element

- `<opui-select-all>`, defined by `opui-css/elements/select-all.js`:
  - `control`: The controlling checkbox, the one with `data-select-all`, or `null`. Read-only.
  - `items`: The enabled checkboxes it controls, in document order. Read-only.
  - `sync()`: Sets the controlling checkbox's `checked` and `indeterminate` from the others. The element calls it when one of them changes, also when a script or your framework sets its `checked`, and when one is added, removed, enabled or disabled inside it.

### Notes

- HTML: Wrap the group in `<opui-select-all class="ui-select-all">`, add `data-select-all` to the controlling checkbox and import `opui-css/elements/select-all.js`. It clicks each checkbox it changes, so each one fires its own `input` and `change` events: batch work you do on every change, like a count, into one frame.
- Astro: The component loads `opui-css/elements/select-all.js`. Leave the controlling checkbox uncontrolled: the element sets its `checked` and `indeterminate`. It clicks each checkbox it changes, so each one fires its own `input` and `change` events: batch work you do on every change, like a count, into one frame.
- Nunjucks: The macro renders the element without its script, so load `opui-css/elements/select-all.js` on the page. Leave the controlling checkbox uncontrolled: the element sets its `checked` and `indeterminate`. It clicks each checkbox it changes, so each one fires its own `input` and `change` events: batch work you do on every change, like a count, into one frame.
- React: The component loads `opui-css/elements/select-all.js` once it mounts, unless the page imports it first. Leave the controlling checkbox uncontrolled: the element sets its `checked` and `indeterminate`. It clicks each checkbox it changes, so each one fires its own `input` and `change` events: batch work you do on every change, like a count, into one frame.
- Solid, Svelte and Vue: The component imports `opui-css/elements/select-all.js`, so the element runs as soon as the component's code loads. Leave the controlling checkbox uncontrolled: the element sets its `checked` and `indeterminate`. It clicks each checkbox it changes, so each one fires its own `input` and `change` events: batch work you do on every change, like a count, into one frame.

## Accessibility

- HTML: The label text names the checkbox. To hide it, use `.ui-sr-only`.
- Astro, Nunjucks, React, Solid, Svelte and Vue: The label text names the checkbox. To hide it, use `hideLabel`.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the next checkbox. Every checkbox in a group is a tab stop. |
| `Space` | Checks or unchecks the focused checkbox. An indeterminate checkbox gets checked. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### checkbox.css

Outputs: `--_border-color`.

### choice.css

- `--_accent`: Fill and border of the checked input, and `--ui-invalid`, with its lightness capped in dark mode, when invalid. Default: `--ui-choice-accent`, then `--ui-control-accent`, then `--ui-choice-checked-accent`.
- `--_ease`: Easing of the transitions. Default: `--ui-ease`.
- `--_focus-ring-offset`: Offset of the focus ring of a `.ui-card`. Inside the card in `Dialog` and `Drawer` content, so the edge of the scrolling content doesn't cut it.
- `--_hover-bg-color`: Background of a hovered `.ui-card`. Defaults to `--ui-surface-tonal-hover`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_on-accent`: Color of the checkmark, dash and dots on `--_accent`. `--ui-on-fill` when invalid. Default: `--ui-choice-on-accent`, then `--ui-control-on-accent`, then `light-dark(var(--ui-on-primary), var(--ui-on-fill))`.
- `--_padding`: Padding of `.ui-card`. `--ui-choice-card-padding`, else `--ui-card-padding`, or `--ui-space-4` when a theme leaves both unset, and `--ui-space-2` in `.ui-small` and `.ui-x-small`.
- `--_ripple-size`: Size of the hover ripple of checkboxes and radios, relative to the input. Set on `input`.
- `--_selected-bg-color`: Background of a checked `.ui-card`: `--_accent` at `--ui-state-selected-alpha-accent`, so the fill, the border and the checked input share one color, red when invalid.
- `--_size`: Width and height of the checkbox and radio input, which the label centers on. Defaults to `--ui-choice-size`, set by the size classes. `radio.css` sets it to `--ui-radio-size` first, and `switch.css` to the track height.

Outputs: `--_bg-color`, `--_border-color`, `--_border-width`, `--_duration`, `--_mark-bg-color`, `--_rest-border-width`, `--_ripple-scale` and `--_shadow`.

### card.css

- `--_actions-padding-inline`: Inline padding of `.ui-actions`. The actions pass it on as `--ui-card-padding`, so a text button at either end keeps its focus ring inside the card. Default: `--_padding`.
- `--_backdrop-bg-color`: Backdrop color of a dialog or drawer. Default: `--ui-backdrop-bg-color`.
- `--_backdrop-blur`: Backdrop filter of a dialog or drawer. Default: `blur(var(--ui-backdrop-blur))`.
- `--_ease`: Easing of the card link border transition, the focus ring animation and the accordion transitions. Default: `--ui-ease`.
- `--_elevated-bg-color`: Background of `.ui-elevated`. Default: `--ui-surface-raised`.
- `--_elevated-bg-image`: Image over the background of `.ui-elevated`. Default: `--ui-surface-image-raised`, then `none`.
- `--_elevated-shadow`: Shadow of `.ui-elevated`. Default: `--ui-shadow-elevated`.
- `--_footer-gap`: Gap between the items in a dialog's or drawer's `.ui-footer` and between the buttons in its `.ui-actions`. Default: `--ui-dialog-footer-gap`, then `--ui-space-2`.
- `--_gap`: Gap between the parts. `--ui-space-2` in `.ui-dense`. The part after an image subtracts it from its padding. Default: `--ui-card-gap`, then `--ui-space-4`.
- `--_media-inline-size`: Width of the image when it sits at the start of the card, as a share of the card, and the start margin of the parts next to it. Default: `40%`.
- `--_motion`: Motion multiplier for the card link border transition, the focus ring animation and the accordion transitions. `0` turns them off. Default: `--ui-motion`.
- `--_outlined-border-color`: Border color of `.ui-outlined`. A card reads `--ui-card-border-color` first when a theme sets it. Default: `--ui-border-color`.
- `--_padding`: Padding of the header, content and actions. In an accordion it sets `--_padding-inline`, `--_summary-padding-block` and the block end of `--_content-padding-block`. Default: `--ui-card-padding`, then `--ui-space-4`.
- `--_scroll-shadow`: Shadow at the edges of a dialog's or drawer's `.ui-content` when it scrolls. Default: `--ui-shadow-scroll`.
- `--_surface-bg-color`: Background of default and `.ui-outlined` cards, and border color of `.ui-tonal` and `.ui-elevated` unless a theme sets `--ui-border-color-raised`. Default: `--ui-surface`.
- `--_title-font-size`: Font size of a dialog's or drawer's title, a heading in `.ui-header`. A drawer reads `--ui-drawer-title-font-size` first. Default: `--ui-dialog-title-font-size`, then `--ui-font-size-h4`.
- `--_tonal-bg-color`: Background of `.ui-tonal`. Default: `--ui-surface-tonal`.

Outputs: `--_bg-color`, `--_bg-image`, `--_border-color`, `--_border-width`, `--_content-anchor`, `--_duration`, `--_orientation`, `--_ring-reach` and `--_shadow`.

### form.css

- `--_field-min-inline-size`: Width a field in a horizontal `.ui-field-group` wraps at. Fields grow from it to share the row. Default: `11rem`.

## Theme tokens

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-checkbox-radius`, `--ui-choice-accent`, `--ui-choice-bg-color`, `--ui-choice-border-color`, `--ui-choice-border-width`, `--ui-choice-card-padding`, `--ui-choice-card-radius`, `--ui-choice-card-selected-bg-color`, `--ui-choice-card-selected-text-color`, `--ui-choice-card-shadow`, `--ui-choice-checked`, `--ui-choice-checked-accent`, `--ui-choice-checked-border-color`, `--ui-choice-gap`, `--ui-choice-invalid-accent`, `--ui-choice-label-font-weight`, `--ui-choice-label-offset`, `--ui-choice-on-accent`, `--ui-choice-ripple-bg-color`, `--ui-choice-size`, `--ui-choice-size-large`, `--ui-choice-size-small`, `--ui-choice-size-x-small`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-disabled`, `--ui-control-on-accent`, `--ui-description-text-color`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-helper-font-size`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-text-color`, `--ui-field-required-text-color`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-check`, `--ui-icon-close`, `--ui-invalid`, `--ui-invalid-text`, `--ui-letter-spacing-heading`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-primary`, `--ui-primary`, `--ui-radius`, `--ui-radius-x-small`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-large`, `--ui-switch-thumb-size-small`, `--ui-switch-thumb-size-x-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-large`, `--ui-switch-track-block-size-small`, `--ui-switch-track-block-size-x-small`, `--ui-switch-track-inline-size-large`, `--ui-switch-track-inline-size-small`, `--ui-switch-track-inline-size-x-small`, `--ui-target-min-size`, `--ui-text`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<label class="ui-checkbox">
  <input type="checkbox" checked name="checkbox-basics" />
  <span class="ui-sr-only">Checked</span>
</label>
<label class="ui-checkbox">
  <input type="checkbox" name="checkbox-basics" />
  <span class="ui-sr-only">Unchecked</span>
</label>
<label class="ui-checkbox">
  <input type="checkbox" data-indeterminate name="checkbox-basics" />
  <span class="ui-sr-only">Indeterminate</span>
</label>
<label class="ui-checkbox">
  <input type="checkbox" disabled name="checkbox-basics" />
  <span class="ui-sr-only">Disabled</span>
</label>
<label class="ui-checkbox">
  <input type="checkbox" checked disabled name="checkbox-basics" />
  <span class="ui-sr-only">Checked and disabled</span>
</label>

<script type="module">
  import "opui-css/elements/checkbox.js"
</script>
```

## Astro

`import { Checkbox, CheckboxInput, SelectAll } from "opui-css/astro"`

- `Checkbox` named slots: `end-text`. Fill one with `slot="end-text"` on a child.

### Example: Basics

```astro
---
import { Checkbox } from "opui-css/astro"
---

<Checkbox checked hideLabel name="checkbox-basics">Checked</Checkbox>
<Checkbox hideLabel name="checkbox-basics">Unchecked</Checkbox>
<Checkbox hideLabel indeterminate name="checkbox-basics"
  >Indeterminate</Checkbox
>
<Checkbox disabled hideLabel name="checkbox-basics">Disabled</Checkbox>
<Checkbox checked disabled hideLabel name="checkbox-basics"
  >Checked and disabled</Checkbox
>
```

## Nunjucks

`{% from "opui/index.njk" import Checkbox, CheckboxInput, SelectAll %}`

- `Checkbox` named slots: `slots.endText`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Checkbox %}

{% call Checkbox({ checked: true, hideLabel: true, name: "checkbox-basics" }) %}Checked{% endcall %}
{% call Checkbox({ hideLabel: true, name: "checkbox-basics" }) %}Unchecked{% endcall %}
{% call Checkbox({
  hideLabel: true,
  indeterminate: true,
  name: "checkbox-basics"
}) %}Indeterminate{% endcall %}
{% call Checkbox({ disabled: true, hideLabel: true, name: "checkbox-basics" }) %}Disabled{% endcall %}
{% call Checkbox({
  checked: true,
  disabled: true,
  hideLabel: true,
  name: "checkbox-basics"
}) %}Checked and disabled{% endcall %}

<script type="module">
  import "opui-css/elements/checkbox.js"
</script>
```

## React

`import { Checkbox, CheckboxInput, SelectAll } from "opui-css/react"`

- `Checkbox` slot props (`ReactNode`): `children` and `endText`.
- Client components (`"use client"`): `CheckboxInput` and `SelectAll`.
- Hydration: `indeterminate` on `Checkbox` and `CheckboxInput`. A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component loads the module once it hydrates, so the box looks unchecked until then. Without hydration: Import `opui-css/elements/checkbox.js` in the page.

### Example: Basics

```tsx
import { Checkbox } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Checkbox defaultChecked hideLabel name="checkbox-basics">
        Checked
      </Checkbox>
      <Checkbox hideLabel name="checkbox-basics">
        Unchecked
      </Checkbox>
      <Checkbox hideLabel indeterminate name="checkbox-basics">
        Indeterminate
      </Checkbox>
      <Checkbox disabled hideLabel name="checkbox-basics">
        Disabled
      </Checkbox>
      <Checkbox defaultChecked disabled hideLabel name="checkbox-basics">
        Checked and disabled
      </Checkbox>
    </>
  )
}
```

## Solid

`import { Checkbox, CheckboxInput, SelectAll } from "opui-css/solid"`

- `Checkbox` slot props (`JSX.Element`): `children` and `endText`.
- Hydration: `indeterminate` on `Checkbox` and `CheckboxInput`. A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Without hydration: Import `opui-css/elements/checkbox.js` in the page.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Checkbox } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Checkbox defaultChecked hideLabel name="checkbox-basics">
        Checked
      </Checkbox>
      <Checkbox hideLabel name="checkbox-basics">
        Unchecked
      </Checkbox>
      <Checkbox hideLabel indeterminate name="checkbox-basics">
        Indeterminate
      </Checkbox>
      <Checkbox disabled hideLabel name="checkbox-basics">
        Disabled
      </Checkbox>
      <Checkbox defaultChecked disabled hideLabel name="checkbox-basics">
        Checked and disabled
      </Checkbox>
    </>
  )
}
```

## Svelte

`import { Checkbox, CheckboxInput, SelectAll } from "opui-css/svelte"`

- `Checkbox` slot snippets: `children` and `endText`.
- Hydration: `bind:checked` and `bind:group` on `Checkbox` and `CheckboxInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.
- Hydration: `indeterminate` on `Checkbox` and `CheckboxInput`. A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Without hydration: Import `opui-css/elements/checkbox.js` in the page.

### Example: Basics

```svelte
<script lang="ts">
  import { Checkbox } from "opui-css/svelte"
</script>

<Checkbox defaultChecked hideLabel name="checkbox-basics">Checked</Checkbox>
<Checkbox hideLabel name="checkbox-basics">Unchecked</Checkbox>
<Checkbox hideLabel indeterminate name="checkbox-basics">Indeterminate</Checkbox
>
<Checkbox disabled hideLabel name="checkbox-basics">Disabled</Checkbox>
<Checkbox defaultChecked disabled hideLabel name="checkbox-basics"
  >Checked and disabled</Checkbox
>
```

## Vue

`import { Checkbox, CheckboxInput, SelectAll } from "opui-css/vue"`

- `Checkbox` named slots: `end-text`. Fill one with `<template #end-text>`.
- Hydration: `indeterminate` on `Checkbox` and `CheckboxInput`. A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Without hydration: Import `opui-css/elements/checkbox.js` in the page.
- Hydration: `v-model` on `Checkbox` and `CheckboxInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```vue
<script setup lang="ts">
import { Checkbox } from "opui-css/vue"
</script>

<template>
  <Checkbox checked hide-label name="checkbox-basics">Checked</Checkbox>
  <Checkbox hide-label name="checkbox-basics">Unchecked</Checkbox>
  <Checkbox hide-label indeterminate name="checkbox-basics"
    >Indeterminate</Checkbox
  >
  <Checkbox disabled hide-label name="checkbox-basics">Disabled</Checkbox>
  <Checkbox checked disabled hide-label name="checkbox-basics"
    >Checked and disabled</Checkbox
  >
</template>
```
