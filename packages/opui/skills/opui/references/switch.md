# Switch

An on and off switch for a setting that applies right away.

- CSS: `opui-css/css/components/switch.css`, `opui-css/css/components/choice.css`, `opui-css/css/components/card.css` and `opui-css/css/components/form.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/switch.md), [Astro](https://opui.dev/astro/components/switch.md), [Nunjucks](https://opui.dev/nunjucks/components/switch.md), [React](https://opui.dev/react/components/switch.md), [Solid](https://opui.dev/solid/components/switch.md), [Svelte](https://opui.dev/svelte/components/switch.md), [Vue](https://opui.dev/vue/components/switch.md).
- The docs page also documents `FieldGroup`, see `form.md`.

## Switch

### Parts

- `label.ui-switch` (root): Container element.
- `<input>` (model): The switch input.
- `.ui-icon-unchecked` (slot `icon-unchecked`): An optional icon on the track, shown while unchecked.
- `.ui-icon-checked` (slot `icon-checked`): An optional icon on the track, shown while checked.
- `.ui-label` (prop `label`, slot `default`): The label.
- `.ui-end-text` (prop `endText`, slot `end-text`): Supporting text displayed below the label.

### Props and modifiers

- `card`: `boolean`, `.ui-card`. Renders the switch as a card: a padded, outlined surface that tints when hovered and when checked, with the label and `endText` inside. Add `spread` to put the input at the end, and `variant` to change the surface.
- `disabled`: `boolean`, `input[aria-disabled="true"]`, `input[disabled]`. Dims the switch and shows a not-allowed cursor. `aria-disabled="true"` looks the same, but keeps the switch focusable and its value in the form, and doesn't stop the change, so block it with a script.
- `error`: `boolean`, `input[aria-invalid="true"]`. Marks the control invalid and shows error styles.
- `hideLabel`: `boolean`, `.ui-switch > span.ui-sr-only`. Visually hides the label, `.ui-sr-only` instead of `.ui-label`.
- `id`: `string`. The id of the `<input>`.
- `name`: `string`. The name of the `<input>`.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element. `vertical` stacks the label under the switch.
- `required`: `boolean`, `input[required]`. Adds a required mark after the label. The form won't submit until it's on.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- `spread`: `boolean`, `.ui-spread`. Pushes the label and the switch to opposite ends.
- `value`: `string`. The value of the `<input>`, submitted with the form when it's checked.
- `variant`: `"elevated"` (`.ui-elevated`), `"outlined"` (default), `"tonal"` (`.ui-tonal`). The surface of the card, with `card`. `outlined` has a border, `tonal` a tinted surface and `elevated` a shadow, like Card.

Model: `checked` (`boolean | (string | number)[]`), the checked state, or the checked values of a group. Astro, Nunjucks, React and Solid `checked`, Svelte `bind:checked`, `bind:group`, Vue `v-model`.

### Notes

- HTML: The input needs `type="checkbox"` and `role="switch"`.
- Astro, Nunjucks and Vue: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or the slot.
- React: Attributes that aren't props go to the `<input>`, like `autoFocus` and `form`, and `className` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. Use `checked` with `onChange`, or `defaultChecked`.
- Solid: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`. `checked` sets the state and follows it when it changes, and `onChange` reports changes.
- Svelte: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. To hide the label, set `hideLabel` and keep the text in `label` or `children`.

## SwitchInput

### Parts

- `<input type="checkbox" role="switch">` (root): The switch input, without a label.

### Props and modifiers

- `name`: `string`. The name of the `<input>`.

Model: `checked` (`boolean | (string | number)[]`), the checked state, or the checked values of a group. Astro, Nunjucks, React and Solid `checked`, Svelte `bind:checked`, `bind:group`, Vue `v-model`.

### Notes

- Astro, Nunjucks, React, Solid, Svelte and Vue: The switch `<input>` without the label, for a custom layout such as the end of a list item. Attributes that aren't props go to the `<input>`.

## Accessibility

- HTML: The label text names the switch, also an icon-only one. To hide it, use `.ui-sr-only`.
- Astro, Nunjucks, React, Solid, Svelte and Vue: The label text names the switch, also an icon-only one. To hide it, use `hideLabel`.

### Role & attributes

| Role/attribute | Usage |
| --- | --- |
| `role="switch"` | Required on the `input` element. Identifies the element that serves as a switch. |

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the next switch. Every switch in a group is a tab stop. |
| `Space` | Turns the focused switch on or off. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### switch.css

- `--_accent`: Fill and border of the checked track. In forced colors `SelectedItem`, `GrayText` when disabled.
- `--_on-accent`: Color of the checked thumb on `--_accent`. `SelectedItemText` in forced colors.
- `--_thumb-bg-color`: Color of the unchecked thumb. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--_on-accent`. Default: `--ui-switch-thumb-bg-color`.
- `--_thumb-size`: Width and height of the thumb. Set by the size classes. Default: `round(var(--ui-switch-thumb-size), 1px)`.
- `--_track-bg-color`: Background of the unchecked track. Default: `--ui-switch-track-bg-color`, then `--ui-track-bg-color`, then `light-dark(var(--ui-surface-tonal), oklch(from var(--ui-surface-tonal) 0.58 c h))`.
- `--_track-block-size`: Height of the track. Set by the size classes. Default: `round(var(--ui-switch-track-block-size), 1px)`.
- `--_track-border-color`: Border of the track, like the checkbox and radio borders, and `--ui-choice-checked-border-color`, else `--_accent`, when checked. A focused switch draws `--ui-focus-border-color` instead when the theme sets it. Default: `--ui-switch-track-border-color`, then `--ui-choice-border-color`, then `--ui-field-border-color`.
- `--_track-inline-size`: Width of the track. Set by the size classes. Default: `round(var(--ui-switch-track-inline-size), 1px)`.

Outputs: `--_icon-inset`, `--_icon-size`, `--_size`, `--_thumb-checked-size`, `--_thumb-inset`, `--_thumb-inset-inline` and `--_thumb-outline-width`.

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

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-choice-accent`, `--ui-choice-bg-color`, `--ui-choice-border-color`, `--ui-choice-border-width`, `--ui-choice-card-padding`, `--ui-choice-card-radius`, `--ui-choice-card-selected-bg-color`, `--ui-choice-card-selected-text-color`, `--ui-choice-card-shadow`, `--ui-choice-checked-accent`, `--ui-choice-checked-border-color`, `--ui-choice-gap`, `--ui-choice-invalid-accent`, `--ui-choice-label-font-weight`, `--ui-choice-label-offset`, `--ui-choice-on-accent`, `--ui-choice-ripple-bg-color`, `--ui-choice-size`, `--ui-choice-size-large`, `--ui-choice-size-small`, `--ui-choice-size-x-small`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-disabled`, `--ui-control-on-accent`, `--ui-description-text-color`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-field-border-color`, `--ui-field-border-width`, `--ui-field-helper-font-size`, `--ui-field-helper-line-height`, `--ui-field-helper-text-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-text-color`, `--ui-field-required-text-color`, `--ui-focus-border-color`, `--ui-focus-border-width`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-invalid`, `--ui-invalid-text`, `--ui-letter-spacing-heading`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-primary`, `--ui-primary`, `--ui-radius`, `--ui-radius-round`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-switch-thumb-bg-color`, `--ui-switch-thumb-border-color`, `--ui-switch-thumb-checked-bg-color`, `--ui-switch-thumb-checked-size`, `--ui-switch-thumb-inset`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-large`, `--ui-switch-thumb-size-small`, `--ui-switch-thumb-size-x-small`, `--ui-switch-track-bg-color`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-large`, `--ui-switch-track-block-size-small`, `--ui-switch-track-block-size-x-small`, `--ui-switch-track-border-color`, `--ui-switch-track-inline-size`, `--ui-switch-track-inline-size-large`, `--ui-switch-track-inline-size-small`, `--ui-switch-track-inline-size-x-small`, `--ui-target-min-size`, `--ui-text`, `--ui-text-disabled`, `--ui-text-strong` and `--ui-track-bg-color`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<label class="ui-switch">
  <input
    type="checkbox"
    role="switch"
    checked
    name="switch-basics"
    value="wifi"
  />
  <span class="ui-sr-only">Wi-Fi</span>
</label>
<label class="ui-switch">
  <input type="checkbox" role="switch" name="switch-basics" value="bluetooth" />
  <span class="ui-sr-only">Bluetooth</span>
</label>
<label class="ui-switch">
  <input
    type="checkbox"
    role="switch"
    checked
    disabled
    name="switch-basics"
    value="location"
  />
  <span class="ui-sr-only">Location</span>
</label>
<label class="ui-switch">
  <input
    type="checkbox"
    role="switch"
    disabled
    name="switch-basics"
    value="airplane-mode"
  />
  <span class="ui-sr-only">Airplane mode</span>
</label>
```

## Astro

`import { Switch, SwitchInput } from "opui-css/astro"`

- `Switch` named slots: `end-text`, `icon-checked` and `icon-unchecked`. Fill one with `slot="end-text"` on a child.

### Example: Basics

```astro
---
import { Switch } from "opui-css/astro"
---

<Switch checked hideLabel name="switch-basics" value="wifi">Wi-Fi</Switch>
<Switch hideLabel name="switch-basics" value="bluetooth">Bluetooth</Switch>
<Switch checked disabled hideLabel name="switch-basics" value="location"
  >Location</Switch
>
<Switch disabled hideLabel name="switch-basics" value="airplane-mode"
  >Airplane mode</Switch
>
```

## Nunjucks

`{% from "opui/index.njk" import Switch, SwitchInput %}`

- `Switch` named slots: `slots.endText`, `slots.iconChecked` and `slots.iconUnchecked`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Switch %}

{% call Switch({
  checked: true,
  hideLabel: true,
  name: "switch-basics",
  value: "wifi"
}) %}Wi-Fi{% endcall %}
{% call Switch({ hideLabel: true, name: "switch-basics", value: "bluetooth" }) %}Bluetooth{% endcall %}
{% call Switch({
  checked: true,
  disabled: true,
  hideLabel: true,
  name: "switch-basics",
  value: "location"
}) %}Location{% endcall %}
{% call Switch({
  disabled: true,
  hideLabel: true,
  name: "switch-basics",
  value: "airplane-mode"
}) %}Airplane mode{% endcall %}
```

## React

`import { Switch, SwitchInput } from "opui-css/react"`

- `Switch` slot props (`ReactNode`): `children`, `endText`, `iconChecked` and `iconUnchecked`.

### Example: Basics

```tsx
import { Switch } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Switch defaultChecked hideLabel name="switch-basics" value="wifi">
        Wi-Fi
      </Switch>
      <Switch hideLabel name="switch-basics" value="bluetooth">
        Bluetooth
      </Switch>
      <Switch
        defaultChecked
        disabled
        hideLabel
        name="switch-basics"
        value="location"
      >
        Location
      </Switch>
      <Switch disabled hideLabel name="switch-basics" value="airplane-mode">
        Airplane mode
      </Switch>
    </>
  )
}
```

## Solid

`import { Switch, SwitchInput } from "opui-css/solid"`

- `Switch` slot props (`JSX.Element`): `children`, `endText`, `iconChecked` and `iconUnchecked`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Switch } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Switch defaultChecked hideLabel name="switch-basics" value="wifi">
        Wi-Fi
      </Switch>
      <Switch hideLabel name="switch-basics" value="bluetooth">
        Bluetooth
      </Switch>
      <Switch
        defaultChecked
        disabled
        hideLabel
        name="switch-basics"
        value="location"
      >
        Location
      </Switch>
      <Switch disabled hideLabel name="switch-basics" value="airplane-mode">
        Airplane mode
      </Switch>
    </>
  )
}
```

## Svelte

`import { Switch, SwitchInput } from "opui-css/svelte"`

- `Switch` slot snippets: `children`, `endText`, `iconChecked` and `iconUnchecked`.
- Hydration: `bind:checked` and `bind:group` on `Switch` and `SwitchInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```svelte
<script lang="ts">
  import { Switch } from "opui-css/svelte"
</script>

<Switch defaultChecked hideLabel name="switch-basics" value="wifi">Wi-Fi</Switch
>
<Switch hideLabel name="switch-basics" value="bluetooth">Bluetooth</Switch>
<Switch defaultChecked disabled hideLabel name="switch-basics" value="location"
  >Location</Switch
>
<Switch disabled hideLabel name="switch-basics" value="airplane-mode"
  >Airplane mode</Switch
>
```

## Vue

`import { Switch, SwitchInput } from "opui-css/vue"`

- `Switch` named slots: `end-text`, `icon-checked` and `icon-unchecked`. Fill one with `<template #end-text>`.
- Hydration: `v-model` on `Switch` and `SwitchInput`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```vue
<script setup lang="ts">
import { Switch } from "opui-css/vue"
</script>

<template>
  <Switch checked hide-label name="switch-basics" value="wifi">Wi-Fi</Switch>
  <Switch hide-label name="switch-basics" value="bluetooth">Bluetooth</Switch>
  <Switch checked disabled hide-label name="switch-basics" value="location"
    >Location</Switch
  >
  <Switch disabled hide-label name="switch-basics" value="airplane-mode"
    >Airplane mode</Switch
  >
</template>
```
