# Stepper

A list of steps that shows where someone is in a flow, like a checkout.

- CSS: `opui-css/css/components/stepper.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/stepper.md), [Astro](https://opui.dev/astro/components/stepper.md), [Nunjucks](https://opui.dev/nunjucks/components/stepper.md), [React](https://opui.dev/react/components/stepper.md), [Solid](https://opui.dev/solid/components/stepper.md), [Svelte](https://opui.dev/svelte/components/stepper.md), [Vue](https://opui.dev/vue/components/stepper.md).

## Stepper

### Parts

- `ol.ui-stepper` (root): The list of steps.
- `<li>` (`StepperItem`, prop `current`, prop `items`): A step, with its marker and the line to the next one.

### Props and modifiers

- `aria-label`: `string`, `[aria-label]`. Accessible name of the stepper.
- `complete`: `boolean`. Marks every step in `items` complete.
- `completeLabel`: `string`, default `", completed"`. Screen reader text after the label of a complete step in `items`.
- `current`: `number`. The index of the current step in `items`, from 0. The steps before it are complete.
- `errorLabel`: `string`, default `", error"`. Screen reader text after the label of a step with an error in `items`.
- `items`: `StepperItemProps[]`. The steps, as `{ as, completeLabel, current, description, errorLabel, href, label, state }` objects. A step's own `state` wins over the `complete` the stepper and `current` give it.
- `orientation`: `"auto"` (default), `"horizontal"` (`.ui-horizontal`), `"vertical"` (`.ui-vertical`). The orientation of the element. `auto` stacks the steps below `32rem`.
- `size`: `"medium"` (default), `"small"` (`.ui-small`). The size of the element.

### Slots

- `default`: The steps, after `items`.

### Notes

- HTML: The root is an `ol` with an `aria-label`. `aria-current="step"` marks the current step, and the steps before it show as complete.

## StepperItem

### Parts

- `li` (root): A step.
- `<span class="ui-icon-complete">` (slot `icon-complete`): Replaces the check in the marker of a complete step. Hidden from screen readers.
- `<a>` (prop `href`, prop `label`, slot `label`): The label, as a link back to the step.
- `<span class="ui-description">` (prop `description`, slot `description`): A short line under the label.

### Props and modifiers

- `as` (React): `ComponentType<any>`. The link component of your router for the link of a step with `href`, such as Next's `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next's `Link`, are typed. Without it the link is an `<a>`.
- `as` (Solid): `Component<any>`. The link component of your router for the link of a step with `href`, such as Solid Router's `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router's `A`, are typed. Without it the link is an `<a>`.
- `as` (Vue): `Component`. The link component of your router for the link of a step with `href`, such as Nuxt's `NuxtLink`, which gets the `href`. Without it the link is an `<a>`.
- `completeLabel`: `string`, default `", completed"`. Screen reader text after the label of a complete step.
- `current`: `boolean`, `[aria-current="step"]`. Marks the current step. The steps before it show as complete, with or without `.ui-state-complete`.
- `description`: `string`. A short line under the label.
- `errorLabel`: `string`, default `", error"`. Screen reader text after the label of a step with an error.
- `href`: `string`. Renders the label as a link on a step with a `state`, but not on the current one.
- `label`: `string`. The name of the step.
- `state`: `"complete"` (`.ui-state-complete`), `"error"` (`.ui-state-error`). The step's state: `complete` shows a check in the marker and the line to the next step in the accent color, `error` an exclamation mark in the marker and the label in the invalid color. Without it the step is still to come, or the current one.

### Notes

- HTML: Write the screen reader state yourself: `<span class="ui-sr-only">, completed</span>` after the label of a complete step, `, error` after one with an error.

## Accessibility

- Name the list with `aria-label`.
- Hide a custom check with `aria-hidden="true"`.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### stepper.css

- `--_accent`: Fill of a complete marker, border of the current one and color of the line after a complete step. Default: `--ui-selected-strong`.
- `--_description-text-color`: Color of the description. Default: `--ui-text-subtle`.
- `--_ease`: Easing of the marker and line transitions. Default: `--ui-ease`.
- `--_gap`: Space between the steps and between a marker and its label. Default: `--ui-space-2`.
- `--_icon-size`: Size of the check, the exclamation mark and a `.ui-icon-complete`. Default: `calc(var(--_marker-size) * 0.6)`.
- `--_line-border-width`: Width of the line to the next step. Default: `--ui-border-width-large`.
- `--_marker-border-width`: Width of the marker border. Default: `--ui-border-width-large`.
- `--_marker-complete-image`: The check cut out of a complete marker, as an image used as a mask. Default: `--ui-icon-check`.
- `--_marker-error-image`: The exclamation mark cut out of the marker of a step with an error, as an image used as a mask. Default: `--ui-icon-invalid`.
- `--_marker-size`: Size of the marker. `--ui-space-6` with `.ui-small`. Default: `--ui-space-7`.
- `--_motion`: Motion multiplier for the marker and line transitions. Default: `--ui-motion`.
- `--_on-accent`: Color of a `.ui-icon-complete` on the `--_accent` fill. Default: `--ui-on-selected-strong`.

Outputs: `--_duration`, `--_label-text-color`, `--_line-border-color`, `--_marker-bg-color`, `--_marker-border-color`, `--_marker-image`, `--_marker-text-color` and `--_orientation`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width-large`, `--ui-duration`, `--ui-ease`, `--ui-field-border-color`, `--ui-font-size-caption`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-label`, `--ui-icon-check`, `--ui-icon-invalid`, `--ui-invalid`, `--ui-invalid-text`, `--ui-line-height-compact`, `--ui-motion`, `--ui-on-selected-strong`, `--ui-radius-round`, `--ui-selected-strong`, `--ui-space-1`, `--ui-space-2`, `--ui-space-5`, `--ui-space-6`, `--ui-space-7`, `--ui-stepper-border-color`, `--ui-stepper-current-bg-color`, `--ui-text`, `--ui-text-subtle` and `--ui-underline-offset`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<ol class="ui-stepper" aria-label="Checkout steps">
  <li class="ui-state-complete">
    <a href="#"> Cart<span class="ui-sr-only">, completed</span> </a>
  </li>
  <li class="ui-state-complete">
    <a href="#"> Shipping<span class="ui-sr-only">, completed</span> </a>
  </li>
  <li aria-current="step">Payment</li>
  <li>Review</li>
</ol>
```

## Astro

`import { Stepper, StepperItem } from "opui-css/astro"`

- `StepperItem` named slots: `description`, `icon-complete` and `label`. Fill one with `slot="description"` on a child.

### Example: Basics

```astro
---
import { Stepper } from "opui-css/astro"

const items = [
  { href: "#", label: "Cart" },
  { href: "#", label: "Shipping" },
  { href: "#", label: "Payment" },
  { href: "#", label: "Review" },
]
---

<Stepper aria-label="Checkout steps" current={2} items={items} />
```

## Nunjucks

`{% from "opui/index.njk" import Stepper, StepperItem %}`

- `StepperItem` named slots: `slots.description`, `slots.iconComplete` and `slots.label`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Stepper %}
{% set items = [
  { href: "#", label: "Cart" },
  { href: "#", label: "Shipping" },
  { href: "#", label: "Payment" },
  { href: "#", label: "Review" }
] %}

{{ Stepper({ "aria-label": "Checkout steps", current: 2, items: items }) }}
```

## React

`import { Stepper, StepperItem } from "opui-css/react"`

- `StepperItem` slot props (`ReactNode`): `description`, `iconComplete` and `label`.

### Example: Basics

```tsx
import { Stepper } from "opui-css/react"

const items = [
  { href: "#", label: "Cart" },
  { href: "#", label: "Shipping" },
  { href: "#", label: "Payment" },
  { href: "#", label: "Review" },
]

export default function Basics() {
  return <Stepper aria-label="Checkout steps" current={2} items={items} />
}
```

## Solid

`import { Stepper, StepperItem } from "opui-css/solid"`

- `StepperItem` slot props (`JSX.Element`): `description`, `iconComplete` and `label`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Stepper } from "opui-css/solid"

const items = [
  { href: "#", label: "Cart" },
  { href: "#", label: "Shipping" },
  { href: "#", label: "Payment" },
  { href: "#", label: "Review" },
]

export default function Basics() {
  return <Stepper aria-label="Checkout steps" current={2} items={items} />
}
```

## Svelte

`import { Stepper, StepperItem } from "opui-css/svelte"`

- `StepperItem` slot snippets: `description`, `iconComplete` and `label`.

### Example: Basics

```svelte
<script lang="ts">
  import { Stepper } from "opui-css/svelte"

  const items = [
    { href: "#", label: "Cart" },
    { href: "#", label: "Shipping" },
    { href: "#", label: "Payment" },
    { href: "#", label: "Review" },
  ]
</script>

<Stepper aria-label="Checkout steps" current={2} {items} />
```

## Vue

`import { Stepper, StepperItem } from "opui-css/vue"`

- `StepperItem` named slots: `description`, `icon-complete` and `label`. Fill one with `<template #description>`.

### Example: Basics

```vue
<script setup lang="ts">
import { Stepper } from "opui-css/vue"

const items = [
  { href: "#", label: "Cart" },
  { href: "#", label: "Shipping" },
  { href: "#", label: "Payment" },
  { href: "#", label: "Review" },
]
</script>

<template>
  <Stepper aria-label="Checkout steps" :current="2" :items="items" />
</template>
```
