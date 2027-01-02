# Radio

Radio buttons for picking one option from a few, with sizes, cards and an invalid state.

- CSS: `opui-css/css/components/radio.css`, `opui-css/css/components/choice.css`, `opui-css/css/components/card.css` and `opui-css/css/components/form.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/radio.md), [Astro](https://opui.dev/astro/components/radio.md), [Nunjucks](https://opui.dev/nunjucks/components/radio.md), [React](https://opui.dev/react/components/radio.md), [Solid](https://opui.dev/solid/components/radio.md), [Svelte](https://opui.dev/svelte/components/radio.md), [Vue](https://opui.dev/vue/components/radio.md).
- The docs page also documents `FieldGroup`, see `form.md`.

## Radio

### Parts

- `label.ui-radio` (root): Container element.
- `<input>` (model): The radio input.
- `.ui-label` (prop `label`, slot `default`): The label.
- `.ui-end-text` (prop `endText`, slot `end-text`): Supporting text displayed below the label.

### Props and modifiers

- `card`: `boolean`, `.ui-card`. Renders the radio as a card: a padded, outlined surface that tints when hovered and when checked, with the label and `endText` inside. Add `spread` to put the input at the end, and `variant` to change the surface.
- `disabled`: `boolean`, `input[aria-disabled="true"]`, `input[disabled]`. Dims the radio and shows a not-allowed cursor. `aria-disabled="true"` looks the same, but keeps the radio focusable and its value in the form, and doesn't stop the change, so block it with a script.
- `error`: `boolean`, `input[aria-invalid="true"]`. Marks the control invalid and shows error styles.
- `hideLabel`: `boolean`, `.ui-radio > span.ui-sr-only`. Visually hides the label, `.ui-sr-only` instead of `.ui-label`.
- `id`: `string`. The id of the `<input>`.
- `name`: `string`. The name of the `<input>`. Radios with the same `name` are one group, in which one can be checked.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element. `vertical` stacks the label under the input.
- `required`: `boolean`, `input[required]`. The form won't submit until one radio in the group is checked. The legend of the enclosing fieldset shows the required mark.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- `spread`: `boolean`, `.ui-spread`. Pushes the label and the input to opposite ends.
- `value`: `string | number | boolean`. The value of the `<input>`, submitted with the form when it's checked.
- `variant`: `"elevated"` (`.ui-elevated`), `"outlined"` (default), `"tonal"` (`.ui-tonal`). The surface of the card, with `card`. `outlined` has a border, `tonal` a tinted surface and `elevated` a shadow, like Card.

Model: `value` (`string | number | boolean`), the selected value of the group. Astro, Nunjucks, React and Solid `value`, Svelte `bind:group`, Vue `v-model`.

### Notes

- Astro, Nunjucks and Vue: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or the slot.
- React: Attributes that aren't props go to the `<input>`, like `autoFocus` and `form`, and `className` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. Use `checked` with `onChange` on each radio, or `defaultChecked`.
- Solid: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. `checked` sets each radio's state and follows it when it changes, and `onChange` reports changes.
- Svelte: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`.

## RadioInput

### Parts

- `<input type="radio">` (root): The radio input, without a label.

### Props and modifiers

- `name`: `string`. The name of the `<input>`. Radios with the same `name` are one group, in which one can be checked.

Model: `value` (`string | number | boolean`), the selected value of the group. Astro, Nunjucks, React and Solid `value`, Svelte `bind:group`, Vue `v-model`.

### Notes

- Astro, Nunjucks, React, Solid, Svelte and Vue: The radio `<input>` without the label, for a custom layout inside a `label.ui-radio`, such as the end of a `ListItem` with `choice="radio"`. Attributes that aren't props go to the `<input>`.

## Accessibility

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus into the group, to the checked radio. When none is checked, focus goes to the first radio. The next Tab leaves the group. |
| `Space` | Checks the focused radio. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | Moves focus to the previous or next radio and checks it, wrapping around at the ends (Safari stops at the first and the last). Left and Right follow the reading direction. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### radio.css

- `--_accent`: Fill and border of the checked circle. `SelectedItem` in forced colors, and `GrayText` there when disabled.
- `--_on-accent`: Color of the dot on `--_accent`. `SelectedItemText` in forced colors.
- `--_size`: Width and height of the radio input. `choice.css` declares it, and the size classes and a dense `List` set `--ui-radio-size` to their `--ui-choice-size`. Default: `--ui-radio-size`, then `--ui-choice-size`.

Outputs: `--_border-color`, `--_dot-bg-color`, `--_dot-radius`, `--_dot-size` and `--_selected-bg-color`.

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

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-choice-accent`, `--ui-choice-bg-color`, `--ui-choice-border-color`, `--ui-choice-border-width`, `--ui-choice-card-padding`, `--ui-choice-card-radius`, `--ui-choice-card-selected-bg-color`, `--ui-choice-card-selected-text-color`, `--ui-choice-card-shadow`, `--ui-choice-checked`, `--ui-choice-checked-accent`, `--ui-choice-checked-border-color`, `--ui-choice-gap`, `--ui-choice-invalid-accent`, `--ui-choice-label-font-weight`, `--ui-choice-label-offset`, `--ui-choice-on-accent`, `--ui-choice-ripple-bg-color`, `--ui-choice-size`, `--ui-choice-size-large`, `--ui-choice-size-small`, `--ui-choice-size-x-small`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-disabled`, `--ui-control-on-accent`, `--ui-description-text-color`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-helper-font-size`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-text-color`, `--ui-field-required-text-color`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-invalid`, `--ui-invalid-text`, `--ui-letter-spacing-heading`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-primary`, `--ui-primary`, `--ui-radio-checked-bg-color`, `--ui-radio-dot-bg-color`, `--ui-radio-dot-size`, `--ui-radio-size`, `--ui-radius`, `--ui-radius-round`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-large`, `--ui-switch-thumb-size-small`, `--ui-switch-thumb-size-x-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-large`, `--ui-switch-track-block-size-small`, `--ui-switch-track-block-size-x-small`, `--ui-switch-track-inline-size-large`, `--ui-switch-track-inline-size-small`, `--ui-switch-track-inline-size-x-small`, `--ui-target-min-size`, `--ui-text`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<form class="ui-form">
  <fieldset class="ui-fieldset">
    <legend>Payment method</legend>
    <div class="ui-field-group">
      <label class="ui-radio">
        <input type="radio" checked name="radio-group" value="card" />
        <span class="ui-label">Card</span>
      </label>
      <label class="ui-radio">
        <input type="radio" name="radio-group" value="paypal" />
        <span class="ui-label">PayPal</span>
      </label>
      <label class="ui-radio">
        <input type="radio" name="radio-group" value="bank-transfer" />
        <span class="ui-label">Bank transfer</span>
      </label>
    </div>
  </fieldset>
</form>
```

## Astro

`import { Radio, RadioInput } from "opui-css/astro"`

- `Radio` named slots: `end-text`. Fill one with `slot="end-text"` on a child.

### Example: Basics

```astro
---
import { FieldGroup, FieldLegend, Fieldset, Form, Radio } from "opui-css/astro"
---

<Form>
  <Fieldset>
    <FieldLegend>Payment method</FieldLegend>
    <FieldGroup>
      <Radio checked name="radio-group" value="card">Card</Radio>
      <Radio name="radio-group" value="paypal">PayPal</Radio>
      <Radio name="radio-group" value="bank-transfer">Bank transfer</Radio>
    </FieldGroup>
  </Fieldset>
</Form>
```

## Nunjucks

`{% from "opui/index.njk" import Radio, RadioInput %}`

- `Radio` named slots: `slots.endText`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import
  FieldGroup,
  FieldLegend,
  Fieldset,
  Form,
  Radio
%}

{% call Form() %}
  {% call Fieldset() %}
    {% call FieldLegend() %}Payment method{% endcall %}
    {% call FieldGroup() %}
      {% call Radio({ checked: true, name: "radio-group", value: "card" }) %}Card{% endcall %}
      {% call Radio({ name: "radio-group", value: "paypal" }) %}PayPal{% endcall %}
      {% call Radio({ name: "radio-group", value: "bank-transfer" }) %}Bank transfer{% endcall %}
    {% endcall %}
  {% endcall %}
{% endcall %}
```

## React

`import { Radio, RadioInput } from "opui-css/react"`

- `Radio` slot props (`ReactNode`): `children` and `endText`.

### Example: Basics

```tsx
import { FieldGroup, FieldLegend, Fieldset, Form, Radio } from "opui-css/react"

export default function Basics() {
  return (
    <Form>
      <Fieldset>
        <FieldLegend>Payment method</FieldLegend>
        <FieldGroup>
          <Radio defaultChecked name="radio-group" value="card">
            Card
          </Radio>
          <Radio name="radio-group" value="paypal">
            PayPal
          </Radio>
          <Radio name="radio-group" value="bank-transfer">
            Bank transfer
          </Radio>
        </FieldGroup>
      </Fieldset>
    </Form>
  )
}
```

## Solid

`import { Radio, RadioInput } from "opui-css/solid"`

- `Radio` slot props (`JSX.Element`): `children` and `endText`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { FieldGroup, FieldLegend, Fieldset, Form, Radio } from "opui-css/solid"

export default function Basics() {
  return (
    <Form>
      <Fieldset>
        <FieldLegend>Payment method</FieldLegend>
        <FieldGroup>
          <Radio defaultChecked name="radio-group" value="card">
            Card
          </Radio>
          <Radio name="radio-group" value="paypal">
            PayPal
          </Radio>
          <Radio name="radio-group" value="bank-transfer">
            Bank transfer
          </Radio>
        </FieldGroup>
      </Fieldset>
    </Form>
  )
}
```

## Svelte

`import { Radio, RadioInput } from "opui-css/svelte"`

- `Radio` slot snippets: `children` and `endText`.
- Hydration: `bind:group` on `Radio` and `RadioInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```svelte
<script lang="ts">
  import {
    FieldGroup,
    FieldLegend,
    Fieldset,
    Form,
    Radio,
  } from "opui-css/svelte"
</script>

<Form>
  <Fieldset>
    <FieldLegend>Payment method</FieldLegend>
    <FieldGroup>
      <Radio defaultChecked name="radio-group" value="card">Card</Radio>
      <Radio name="radio-group" value="paypal">PayPal</Radio>
      <Radio name="radio-group" value="bank-transfer">Bank transfer</Radio>
    </FieldGroup>
  </Fieldset>
</Form>
```

## Vue

`import { Radio, RadioInput } from "opui-css/vue"`

- `Radio` named slots: `end-text`. Fill one with `<template #end-text>`.
- Hydration: `v-model` on `Radio` and `RadioInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```vue
<script setup lang="ts">
import { FieldGroup, FieldLegend, Fieldset, Form, Radio } from "opui-css/vue"
</script>

<template>
  <Form>
    <Fieldset>
      <FieldLegend>Payment method</FieldLegend>
      <FieldGroup>
        <Radio checked name="radio-group" value="card">Card</Radio>
        <Radio name="radio-group" value="paypal">PayPal</Radio>
        <Radio name="radio-group" value="bank-transfer">Bank transfer</Radio>
      </FieldGroup>
    </Fieldset>
  </Form>
</template>
```
