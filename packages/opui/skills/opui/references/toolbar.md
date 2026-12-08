# Toolbar

A bar of buttons that floats over the content, like the actions of a photo viewer.

- CSS: `opui-css/css/components/toolbar.css` and `opui-css/css/components/button.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/toolbar.md), [Astro](https://opui.dev/astro/components/toolbar.md), [Nunjucks](https://opui.dev/nunjucks/components/toolbar.md), [React](https://opui.dev/react/components/toolbar.md), [Solid](https://opui.dev/solid/components/toolbar.md), [Svelte](https://opui.dev/svelte/components/toolbar.md), [Vue](https://opui.dev/vue/components/toolbar.md).
- The docs page also documents `Button`, see `button.md`.

## Toolbar

### Parts

- `.ui-toolbar` (root): A bar that floats over the content, on the overlay surface, with the overlay shadow and backdrop filter.
- `& > .ui-field` (`Field`): A `Field`, such as a search field, which takes the free space.

### Props and modifiers

- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element.
- `role`: `string`, default `"group"`. The `role` of the root. Pass `toolbar` once your script moves focus between the controls with the arrow keys.

### Slots

- `default`: The buttons, control groups and fields.

### Notes

- HTML: The root needs `role="group"` and a name.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### toolbar.css

- `--_bg-color`: The background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. None with more contrast. Default: `--ui-surface-image-raised`, then `none`.
- `--_border-color`: The edge color. Default: `--ui-border-color-raised`, then `--ui-border-color`.
- `--_padding`: The space between the edge and the buttons. Default: `--ui-space-1`.
- `--_shadow`: The shadow. Default: `--ui-shadow-overlay`.

Outputs: `--_radius`.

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

Outputs: `--_accent-text`, `--_actions-shift`, `--_bg-color`, `--_border-color`, `--_duration`, `--_filled-active-bg-color`, `--_filled-hover-bg-color`, `--_outlined-active-bg-color`, `--_outlined-active-border-color`, `--_outlined-active-text-color`, `--_outlined-bg-color`, `--_outlined-border-color`, `--_outlined-hover-bg-color`, `--_outlined-hover-border-color`, `--_outlined-hover-text-color`, `--_rest-shadow`, `--_selected-bg-color`, `--_selected-text-color`, `--_selected-tint-bg-color`, `--_shadow`, `--_text-color`, `--_tonal-active-bg-color`, `--_tonal-active-text-color`, `--_tonal-hover-bg-color`, `--_tonal-hover-text-color`, `--_tonal-selected-bg-color`, `--_transparent-active-bg-color` and `--_transparent-hover-bg-color`.

## Theme tokens

The stylesheets read `--ui-backdrop-filter-overlay`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-button-radius`, `--ui-contrast`, `--ui-control-radius`, `--ui-radius`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-surface-image-raised`, `--ui-surface-overlay` and `--ui-surface-raised`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<div class="ui-toolbar" role="group" aria-label="Edit">
  <button class="ui-button" type="button" aria-label="Undo">
    <svg
      data-icon="undo"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
    >
      <path
        fill="currentColor"
        d="M4.75 2c.38 0 .7.28.74.65l.01.1v5.69l4.57-4.56a6.4 6.4 0 0 1 8.88-.18l.19.18a6.4 6.4 0 0 1 0 9.06l-8.85 8.84a.75.75 0 0 1-1.06-1.06l8.85-8.84a4.9 4.9 0 0 0-6.77-7.1l-.18.16L6.56 9.5h5.69c.38 0 .7.28.74.65l.01.1c0 .38-.28.7-.65.74l-.1.01h-7.5a.75.75 0 0 1-.74-.65l-.01-.1v-7.5c0-.41.34-.75.75-.75"
      ></path>
    </svg>
  </button>
  <button class="ui-button" type="button" aria-label="Edit">
    <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </button>
  <button class="ui-button" type="button" aria-label="Share">
    <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </button>
  <button class="ui-button" type="button" aria-label="Delete">
    <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </button>
</div>
```

## Astro

`import { Toolbar } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, Toolbar } from "opui-css/astro"
---

<Toolbar aria-label="Edit">
  <Button aria-label="Undo">
    <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
  </Button>
  <Button aria-label="Edit">
    <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
  <Button aria-label="Share">
    <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
  <Button aria-label="Delete">
    <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
</Toolbar>
```

## Nunjucks

`{% from "opui/index.njk" import Toolbar %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Toolbar %}

{% call Toolbar({ "aria-label": "Edit" }) %}
  {% call Button({ "aria-label": "Undo" }) %}
    <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
  {% endcall %}
  {% call Button({ "aria-label": "Edit" }) %}
    <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
  {% endcall %}
  {% call Button({ "aria-label": "Share" }) %}
    <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
  {% endcall %}
  {% call Button({ "aria-label": "Delete" }) %}
    <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
  {% endcall %}
{% endcall %}
```

## React

`import { Toolbar } from "opui-css/react"`

### Example: Basics

```tsx
import { Button, Toolbar } from "opui-css/react"

export default function Basics() {
  return (
    <Toolbar aria-label="Edit">
      <Button aria-label="Undo">
        <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
      </Button>
      <Button aria-label="Edit">
        <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
      <Button aria-label="Share">
        <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
      <Button aria-label="Delete">
        <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
    </Toolbar>
  )
}
```

## Solid

`import { Toolbar } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Toolbar } from "opui-css/solid"

export default function Basics() {
  return (
    <Toolbar aria-label="Edit">
      <Button aria-label="Undo">
        <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
      </Button>
      <Button aria-label="Edit">
        <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
      <Button aria-label="Share">
        <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
      <Button aria-label="Delete">
        <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
    </Toolbar>
  )
}
```

## Svelte

`import { Toolbar } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Toolbar } from "opui-css/svelte"
</script>

<Toolbar aria-label="Edit">
  <Button aria-label="Undo">
    <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
  </Button>
  <Button aria-label="Edit">
    <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
  <Button aria-label="Share">
    <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
  <Button aria-label="Delete">
    <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Button>
</Toolbar>
```

## Vue

`import { Toolbar } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Toolbar } from "opui-css/vue"
</script>

<template>
  <Toolbar aria-label="Edit">
    <Button aria-label="Undo">
      <svg data-icon="undo" aria-hidden="true" viewBox="0 0 24 24"></svg>
    </Button>
    <Button aria-label="Edit">
      <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
    </Button>
    <Button aria-label="Share">
      <svg data-icon="share" aria-hidden="true" viewBox="0 0 32 32"></svg>
    </Button>
    <Button aria-label="Delete">
      <svg data-icon="delete" aria-hidden="true" viewBox="0 0 32 32"></svg>
    </Button>
  </Toolbar>
</template>
```
