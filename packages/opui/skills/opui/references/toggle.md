# Toggle

Buttons that switch options on and off, alone or in a group, like bold in a toolbar.

- CSS: `opui-css/css/components/toggle-group.css` and `opui-css/css/components/toggle-button.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/toggle.md), [Astro](https://opui.dev/astro/components/toggle.md), [Nunjucks](https://opui.dev/nunjucks/components/toggle.md), [React](https://opui.dev/react/components/toggle.md), [Solid](https://opui.dev/solid/components/toggle.md), [Svelte](https://opui.dev/svelte/components/toggle.md), [Vue](https://opui.dev/vue/components/toggle.md).

## ToggleGroup

### Parts

- `.ui-toggle-group` (root): Container element.
- `.ui-toggle-button` (`ToggleButton`): A toggle button. In a browser test, click the button's label, or its input with `{ force: true }` in Playwright, since the label covers the input.

### Props and modifiers

- `defaultValue` (React and Solid): `string | string[]`. The starting selection when `value` is omitted.
- `multiple`: `boolean`, `[role="group"]`. Lets several buttons be checked, with checkbox inputs, and renders `focusgroup="toolbar inline"` (`"toolbar block"` when vertical), so in Chromium the group is one tab stop with arrow keys. Without it, one button is checked at a time, with radio inputs in a `[role="radiogroup"]`.
- `name`: `string`. The name shared by the inputs. Generated when omitted.
- `onValueChange` (React and Solid): `(value: string | string[]) => void`. Called with the new selection when a button is toggled.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element.
- `overflow`: `"scroll"` (`.ui-overflow-scroll`), `"shrink"` (`.ui-overflow-shrink`), `"wrap"` (default). What the items do when they don't fit. `wrap` wraps them onto more rows, spread evenly over the rows in Chromium, `scroll` keeps them on one row and scrolls it sideways, and `shrink` keeps them on one row and truncates labels with an ellipsis. Icon-only items keep their size.
- `role`: `string`. The `role` of the root, such as `toolbar`. Without it, `radiogroup`, or `group` with `multiple`.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the buttons.
- `value` (Astro, Nunjucks, React and Solid): `string | string[]`. The value of the checked button, or the values of the checked buttons with `multiple`. The buttons whose `value` matches are checked, and their own `checked` is ignored.

### Slots

- `default`: The toggle buttons.

Model: `value` (`string | string[]`), the value of the checked button, or the values of the checked buttons with `multiple`. Astro, Nunjucks, React and Solid `value`, Svelte `bind:value`, Vue `v-model`.

### Notes

- HTML: Give a multi-select group `focusgroup="toolbar inline"`, or `"toolbar block"` with `.ui-vertical`, for the arrow keys in Chromium.
- Astro and Nunjucks: `value` checks the buttons whose `value` matches on the server. After that the selection lives in the inputs: read it from the form, or listen for `change` in a script.
- React and Solid: Use `value` with `onValueChange`, or `defaultValue`. Without them the buttons keep their own state, and `onValueChange` still reports changes.
- Svelte: Bind `value` to control the selection, `""` or `[]` for none. Bound to `undefined`, it takes the buttons that start checked. A `value` passed without `bind:` is a starting value: the group keeps the selection itself until you pass another.
- Vue: Bind `v-model` to control the selection, `""` or `[]` for none: each button binds its input with `v-model`, like native radios or checkboxes. Without it, the buttons keep their own state.

## ToggleButton

### Parts

- `label.ui-toggle-button` (root): Container element.
- `<input>` (model): A visually hidden checkbox or radio input. The label covers it, so in a browser test click the label, or the input with `{ force: true }` in Playwright.

### Props and modifiers

- `checked`: `boolean`, `input[checked]`. Selects the button.
- `disabled`: `boolean`, `input[aria-disabled="true"]`, `input[disabled]`. Dims the button and skips it with Tab and the arrow keys. `aria-disabled="true"` looks the same, but keeps the button focusable and its value in the form, and doesn't stop the change, so block it with a script.
- `id`: `string`. The id of the `<input>`.
- `label`: `string`. The button text when there is no child content.
- `name`: `string`. The name of the input. Falls back to the `ToggleGroup`'s name.
- `required`: `boolean`. The form won't submit until it's checked. A `ToggleGroup` without `multiple` needs it on one button only.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- `type`: `"checkbox"` (`input[type="checkbox"]`, default), `"radio"` (`input[type="radio"]`). The input type. `radio` allows one selection in a group. A `ToggleGroup` without `multiple` makes every button a radio.
- `value`: `string`. The value of the input.

### Slots

- `default`: The label and an optional icon.

Model: `checked` (`boolean`), the checked state of a standalone button. Astro, Nunjucks, React and Solid `checked`, Svelte `bind:checked`, Vue `v-model`.

### Notes

- Astro and Nunjucks: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`.
- React: Attributes that aren't props go to the `<input>`, like `autoFocus` and `form`, and `className` and `style` go to the root `<label>`. `defaultChecked` sets the starting state, and `checked` with `onChange` controls it, like on any input. In a `ToggleGroup` with a `value` or `defaultValue`, the group's value wins and a button's own `checked` and `defaultChecked` are ignored.
- Solid: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. `checked` sets the state and follows it when it changes, and `onChange` reports changes. In a `ToggleGroup` with a `value`, the group's value wins and a button's own `checked` is ignored.
- Svelte: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. `bind:checked` binds a standalone checkbox button. A radio fires no `change` when another one takes the check, so for a choice of one, use a `ToggleGroup` with `bind:value`. In a `ToggleGroup`, `checked` only sets the starting state: the group's value wins once it has one.
- Vue: Attributes that aren't props go to the `<input>`, like `autofocus` and `form`, and `class` and `style` go to the root `<label>`. `v-model` binds a standalone checkbox button. A radio fires no `change` when another one takes the check, so for a choice of one, use a `ToggleGroup` with `v-model`. In a `ToggleGroup`, `checked` only sets the starting state: the group's value wins once it has one.

## Accessibility

- HTML: Give a single-select group `role="radiogroup"` and a multi-select one `role="group"`. Name it with `aria-label`.
- Astro, Nunjucks, React, Solid, Svelte and Vue: `ToggleGroup` renders `role="radiogroup"`, or `role="group"` with `multiple`. Name it with `aria-label`.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to a standalone toggle button, or into a group. A single-select group is one tab stop, at the checked button. In Chromium, a multi-select group is one tab stop too, through the `focusgroup` it renders: Tab moves to the button focused last, or the first one, and the next Tab moves out of the group. In Firefox and Safari it has a tab stop per button. Disabled buttons are skipped, but buttons with `aria-disabled="true"` aren't. |
| `Space` | Turns a standalone or multi-select toggle button on or off, and checks the focused button of a single-select group. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | In a single-select group, moves focus to the previous or next button and checks it, wrapping around at the ends (Safari stops at the first and the last). Left and Right follow the reading direction in Chromium and Firefox; Safari always takes Left as the previous button. In a multi-select group, Chromium moves focus to the previous or next button without checking it, skipping disabled ones and stopping at the ends, with Left Arrow and Right Arrow, or Up Arrow and Down Arrow in a vertical group. Firefox and Safari don't move focus there. |
| `Home`, `End` | In Chromium, move to the first or the last button of a multi-select group. Firefox and Safari don't move focus. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### toggle-group.css

- `--_bg-color`: Background of the group, made transparent by `--_joined-fraction` once a theme sets `--ui-toggle-group-gap`. Default: `--ui-surface`.
- `--_border-color`: Color of the outline around the group and the lines between buttons. Each button inherits it, and takes its own back (`revert-layer`) once a theme sets `--ui-toggle-group-gap`, so a selected or disabled button colors its border as it does on its own. Default: `--ui-control-border-color`, then `--ui-border-color`.
- `--_radius`: Corner radius of the group, capped at half of `--_size` so a round radius doesn't clip the end items. Once a theme sets `--ui-toggle-group-gap`, the outer corners of the first and last buttons instead. Default: `min(var(--ui-button-radius, var(--ui-control-radius, var(--ui-radius))), var(--_size) / 2)`.
- `--_size`: Height of a button in the group, which caps `--_radius`. Set by the size classes. Default: `--ui-button-size`.

Outputs: `--_divider-border-width`, `--_divider-gap`, `--_divider-shadow`, `--_end-radius`, `--_gap`, `--_inner-active-radius`, `--_inner-radius`, `--_inner-selected-radius`, `--_joined-fraction` and `--_start-radius`.

### toggle-button.css

- `--_ease`: Easing of the hover and selected transitions and the focus ring animation. Default: `--ui-ease`.
- `--_font-size`: The font size. Set by the size classes on the button or its group. Default: `--ui-font-size-control`.
- `--_icon-size`: Size of a direct child `svg`. Default: `--ui-control-icon-size`, then `--ui-icon-size`.
- `--_motion`: Motion multiplier for the hover and selected transitions and the focus ring animation. `0` turns them off. Default: `--ui-motion`.
- `--_padding-inline`: The inline padding. `--ui-space-2` in a `ToggleGroup`, and `--ui-space-4` with `.ui-large`. Default: `--ui-toggle-button-padding-inline`, then `--ui-space-2`.
- `--_selected-bg-color`: Background of the checked button, from `--ui-toggle-button-selected-bg-color`, or `--ui-selected`. Default: `--ui-toggle-button-selected-bg-color`, then `--ui-selected`, then `--ui-primary`.
- `--_selected-text-color`: Text color and focus ring of the checked button, from `--ui-toggle-button-selected-text-color`, or `--ui-on-selected`. Default: `--ui-toggle-button-selected-text-color`, then `--ui-on-selected`, then `--ui-on-primary`.
- `--_size`: Height and minimum width. Set by the size classes on the button or its group. Default: `--ui-button-size`.

Outputs: `--_bg-color`, `--_border-color`, `--_color-duration`, `--_duration` and `--_shape-duration`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width`, `--ui-button-hover`, `--ui-button-radius`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-radius`, `--ui-duration`, `--ui-duration-shape`, `--ui-ease`, `--ui-ease-move`, `--ui-ease-shape`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-icon-size`, `--ui-motion`, `--ui-on-primary`, `--ui-on-selected`, `--ui-primary`, `--ui-radius`, `--ui-selected`, `--ui-shadow-control`, `--ui-space-2`, `--ui-space-4`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-surface`, `--ui-text-disabled`, `--ui-text-strong`, `--ui-toggle-button-checked`, `--ui-toggle-button-font-weight`, `--ui-toggle-button-gap`, `--ui-toggle-button-hover-bg-color`, `--ui-toggle-button-padding-inline`, `--ui-toggle-button-selected-bg-color`, `--ui-toggle-button-selected-border-color`, `--ui-toggle-button-selected-text-color`, `--ui-toggle-group-button-inline-size`, `--ui-toggle-group-gap`, `--ui-toggle-group-inner-active-radius`, `--ui-toggle-group-inner-radius` and `--ui-toggle-group-inner-selected-radius`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Standalone

```html
<label class="ui-toggle-button">
  <input name="standalone-demo-1" type="checkbox" />
  Show grid
</label>
<label class="ui-toggle-button">
  <input name="standalone-demo-2" type="checkbox" />
  <svg
    data-icon="critical"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M12 21a9 9 0 1 0-9-9 9 9 0 0 0 9 9Z"></path>
    <path d="M12 8v4"></path>
    <path d="M12 16h.01"></path>
  </svg>
  Show warnings
</label>
```

## Astro

`import { ToggleButton, ToggleGroup } from "opui-css/astro"`

### Example: Standalone

```astro
---
import { ToggleButton } from "opui-css/astro"
---

<ToggleButton label="Show grid" name="standalone-demo-1" />
<ToggleButton name="standalone-demo-2">
  <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></svg>
  Show warnings
</ToggleButton>
```

## Nunjucks

`{% from "opui/index.njk" import ToggleButton, ToggleGroup %}`

### Example: Standalone

```njk
{% from "opui/index.njk" import ToggleButton %}

{{ ToggleButton({ label: "Show grid", name: "standalone-demo-1" }) }}
{% call ToggleButton({ name: "standalone-demo-2" }) %}
  <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></svg>
  Show warnings
{% endcall %}
```

## React

`import { ToggleButton, ToggleGroup } from "opui-css/react"`

- Client components (`"use client"`): `ToggleGroup` and `ToggleButton`.

### Example: Standalone

```tsx
import { ToggleButton } from "opui-css/react"

export default function Standalone() {
  return (
    <>
      <ToggleButton label="Show grid" name="standalone-demo-1" />
      <ToggleButton name="standalone-demo-2">
        <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></svg>
        Show warnings
      </ToggleButton>
    </>
  )
}
```

## Solid

`import { ToggleButton, ToggleGroup } from "opui-css/solid"`

### Example: Standalone

```tsx
/** @jsxImportSource @solidjs/web */
import { ToggleButton } from "opui-css/solid"

export default function Standalone() {
  return (
    <>
      <ToggleButton label="Show grid" name="standalone-demo-1" />
      <ToggleButton name="standalone-demo-2">
        <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></svg>
        Show warnings
      </ToggleButton>
    </>
  )
}
```

## Svelte

`import { ToggleButton, ToggleGroup } from "opui-css/svelte"`

- Hydration: `bind:value` on `ToggleGroup` and `bind:checked` on `ToggleButton`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Standalone

```svelte
<script lang="ts">
  import { ToggleButton } from "opui-css/svelte"
</script>

<ToggleButton label="Show grid" name="standalone-demo-1" />
<ToggleButton name="standalone-demo-2">
  <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></svg>
  Show warnings
</ToggleButton>
```

## Vue

`import { ToggleButton, ToggleGroup } from "opui-css/vue"`

- Hydration: `v-model` on `ToggleGroup` and `ToggleButton`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Standalone

```vue
<script setup lang="ts">
import { ToggleButton } from "opui-css/vue"
</script>

<template>
  <ToggleButton label="Show grid" name="standalone-demo-1" />
  <ToggleButton name="standalone-demo-2">
    <svg data-icon="critical" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></svg>
    Show warnings
  </ToggleButton>
</template>
```
