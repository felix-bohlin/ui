# Meter

A bar on the native meter element, for a value in a known range, like disk usage or a poll option's share.

- CSS: `opui-css/css/components/meter.css` and `opui-css/css/components/progress.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/meter.md), [Astro](https://opui.dev/astro/components/meter.md), [Nunjucks](https://opui.dev/nunjucks/components/meter.md), [React](https://opui.dev/react/components/meter.md), [Solid](https://opui.dev/solid/components/meter.md), [Svelte](https://opui.dev/svelte/components/meter.md), [Vue](https://opui.dev/vue/components/meter.md).

## Meter

### Parts

- `<meter>` (root): The meter. The browser draws the fill inside it.

### Props and modifiers

- `variant`: `"filled"` (`.ui-filled`), `"tonal"` (default). The variant to use.

### Slots

- `default`: Fallback content inside the `<meter>`.

### Notes

- HTML: Add `.ui-meter` to a `<meter>`. `value`, `min`, `max`, `low`, `high` and `optimum` are its native attributes.
- Astro, Nunjucks, React, Solid, Svelte and Vue: `value`, `min`, `max`, `low`, `high` and `optimum` are the native attributes of the `<meter>`, which gets every extra attribute.

## Accessibility

- Name the meter with `aria-label` or `aria-labelledby`.
- Screen readers may read the value as a percentage of the range: put the reading in the label, as the [poll](https://opui.dev/html/components/meter.md#poll) does with a label that is hidden from them as text.
- The [range colors](https://opui.dev/html/components/meter.md#ranges) say nothing on their own: put the state in the label too.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### progress.css

- `--_accent`: Color of the bar, and of a `Meter` fill in its optimum range, like the done part of the `Stepper` and `Timeline` tracks. Default: `--ui-selected-strong`.
- `--_bg-color`: Color of the track. `.ui-filled` sets it to `--ui-surface-filled`. Default: `--ui-track-bg-color`, then `--ui-surface-tonal`.
- `--_block-size`: Height of the track of a `Progress` or a `Meter`. `.ui-round` reads `--_ring-size` instead. Default: `--ui-progress-block-size`, then `calc(0.25rem * var(--ui-density))`.
- `--_ease`: Easing of the value transition. Default: `--ui-ease-enter`.
- `--_loop-duration`: Length of one cycle of the indeterminate animation, and of the pulse that replaces it when `--_motion` is `0`, multiplied by `--_motion`. Default: `2s`.
- `--_motion`: Motion multiplier for the value transition and the indeterminate animation. Default: `--ui-motion`.
- `--_ring-border-width`: Thickness of the ring of `.ui-round`. Default: `--ui-border-width-large`.
- `--_ring-size`: Width and height of `.ui-round`. Default: `--ui-icon-size-large`.

Outputs: `--_duration` and `--_ring-fraction`.

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-border-width-large`, `--ui-critical`, `--ui-density`, `--ui-duration`, `--ui-ease-enter`, `--ui-field-border-color`, `--ui-icon-size-large`, `--ui-motion`, `--ui-progress-block-size`, `--ui-progress-value-border-color`, `--ui-radius`, `--ui-radius-round`, `--ui-selected-strong`, `--ui-surface-filled`, `--ui-surface-tonal`, `--ui-track-bg-color` and `--ui-warning`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<meter class="ui-meter" aria-label="Storage used" max="128" value="96">
  96 of 128 GB
</meter>
```

## Astro

`import { Meter } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Meter } from "opui-css/astro"
---

<Meter aria-label="Storage used" max="128" value="96">96 of 128 GB</Meter>
```

## Nunjucks

`{% from "opui/index.njk" import Meter %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Meter %}

{% call Meter({ "aria-label": "Storage used", max: "128", value: "96" }) %}96 of 128 GB{% endcall %}
```

## React

`import { Meter } from "opui-css/react"`

### Example: Basics

```tsx
import { Meter } from "opui-css/react"

export default function Basics() {
  return (
    <Meter aria-label="Storage used" max="128" value="96">
      96 of 128 GB
    </Meter>
  )
}
```

## Solid

`import { Meter } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Meter } from "opui-css/solid"

export default function Basics() {
  return (
    <Meter aria-label="Storage used" max="128" value="96">
      96 of 128 GB
    </Meter>
  )
}
```

## Svelte

`import { Meter } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Meter } from "opui-css/svelte"
</script>

<Meter aria-label="Storage used" max="128" value="96">96 of 128 GB</Meter>
```

## Vue

`import { Meter } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Meter } from "opui-css/vue"
</script>

<template>
  <Meter aria-label="Storage used" max="128" value="96">96 of 128 GB</Meter>
</template>
```
