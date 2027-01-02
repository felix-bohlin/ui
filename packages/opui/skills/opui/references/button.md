# Button

A button for actions, like saving a form, with variants, colors, sizes and icons.

- CSS: `opui-css/css/components/button.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/button.md), [Astro](https://opui.dev/astro/components/button.md), [Nunjucks](https://opui.dev/nunjucks/components/button.md), [React](https://opui.dev/react/components/button.md), [Solid](https://opui.dev/solid/components/button.md), [Svelte](https://opui.dev/svelte/components/button.md), [Vue](https://opui.dev/vue/components/button.md).

## Button

### Parts

- `.ui-button` (root): Container element.
- `<svg>`: An optional icon.
- `<span aria-hidden="true">`: A single character, such as `✕`, or the glyph of an icon font. As the only child of a button with `aria-label`, it takes the size of an icon and the button turns square. A screen reader reads the label instead of the character.
- `<span class="ui-text">`: The label next to an icon. The CSS styles the `span`, and `.ui-text` is a hook for your own styles. Bare text beside an `svg` that is the only element takes the icon-only shape, without padding, and `npx opui-css check` flags it.
- `<kbd>`: An optional keyboard hint.

### Props and modifiers

- `aria-label` (Astro, HTML, Nunjucks and Vue): `string`. The accessible name, for a button without visible text.
- `aria-label` (React, Solid and Svelte): `string`. The accessible name, for a button without visible text. The types require it, or `aria-labelledby`, when there are no `children`.
- `aria-labelledby`: `string`. The id of the element that names a button without visible text, instead of `aria-label`.
- `as` (Astro, Nunjucks and Svelte): `"a" | "button"`, default `"button"`. The element to render. Defaults to `"a"` with `href`.
- `as` (React): `"a" | "button" | ComponentType<any>`, default `"button"`. The element to render, or the link component of your router with `href`, such as Next's `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next's `Link`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Solid): `"a" | "button" | Component<any>`, default `"button"`. The element to render, or the link component of your router with `href`, such as Solid Router's `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router's `A`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Vue): `"a" | "button" | Component`, default `"button"`. The element to render, or the link component of your router with `href`, such as Nuxt's `NuxtLink`, which gets the `href`. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `color`: `"critical"` (`.ui-critical`), `"primary"` (`.ui-primary`). Optional colors.
- `disabled`: `boolean`. Disables the button. A link button drops its `href` and gets `role="link"` and `aria-disabled="true"`.
- `href`: `string`. The link to use. Renders an `<a>`, and a `<button>` when it's `undefined`.
- `round`: `boolean`, `.ui-round`. Fully rounded corners, a circle when icon-only.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- State (HTML): `current` (`[aria-current="page"]`), `disabled` (`[disabled]`), `disabledLink` (`a[aria-disabled="true"]`). Marks the link to the current page in navigation with the selected tint and strong text (a filled button drops its fill), or dims a disabled one. A link button, which can't take `disabled`, drops its `href` and takes `role="link"` and `aria-disabled="true"` instead.
- `type`: `"button" | "reset" | "submit"`, default `"button"`. The button type. Use `"submit"` to submit a form, which a native `<button>` does by default.
- `variant`: `"filled"` (`.ui-filled`), `"outlined"` (`.ui-outlined`), `"tonal"` (`.ui-tonal`), `"transparent"` (default). The variant to use.

### Slots

- `default`: The label and an optional icon.

## Accessibility

- A [`<kbd>`](https://opui.dev/html/components/button.md#keyboard) hint is part of the name. Handle the shortcut in your own script, and name it in `aria-keyshortcuts`.
- A link button with `aria-current="page"` gets the current page style, and screen readers announce it as the current page.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the button. A disabled button is skipped, and so is a disabled link button, which has no `href`. |
| `Enter` | Activates the button, or follows the link of a button with `href`. |
| `Space` | Activates the button. A button with `href` is a link, which ignores it. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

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

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-accent-filled`, `--ui-button-active-shadow`, `--ui-button-active-translate`, `--ui-button-edge`, `--ui-button-focus`, `--ui-button-font-weight`, `--ui-button-hover`, `--ui-button-hover-shadow`, `--ui-button-hover-translate`, `--ui-button-icon-padding-inline`, `--ui-button-on-accent`, `--ui-button-on-accent-filled`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline`, `--ui-button-padding-inline-large`, `--ui-button-padding-inline-small`, `--ui-button-padding-inline-x-small`, `--ui-button-radius`, `--ui-button-selected-bg-color`, `--ui-button-selected-text-color`, `--ui-button-shadow`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-button-text-padding-inline`, `--ui-card-padding`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-on-accent`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-critical`, `--ui-critical-fill`, `--ui-critical-text`, `--ui-duration`, `--ui-duration-fast`, `--ui-duration-shape`, `--ui-ease`, `--ui-ease-move`, `--ui-ease-shape`, `--ui-focus-border-color`, `--ui-focus-highlight`, `--ui-focus-ring-offset`, `--ui-focus-ring-width`, `--ui-font-family-code`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-focus-highlight`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-palette-on-strong`, `--ui-palette-on-tonal`, `--ui-palette-strong`, `--ui-palette-tonal`, `--ui-primary`, `--ui-primary-text`, `--ui-primary-tonal`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-shadow-control`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-state-active-alpha-accent`, `--ui-state-active-alpha-dark`, `--ui-state-active-alpha-light`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-state-selected-alpha-accent`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Variants

```html
<div class="example-row">
  <button class="ui-button" type="button">Transparent</button>
  <button class="ui-button" disabled type="button">Disabled</button>
  <a class="ui-button" href="#">Link</a>
  <a class="ui-button" href="#" aria-current="page">Current</a>
</div>
<div class="example-row">
  <button class="ui-button ui-outlined" type="button">Outlined</button>
  <button class="ui-button ui-outlined" disabled type="button">Disabled</button>
  <a class="ui-button ui-outlined" href="#">Link</a>
</div>
<div class="example-row">
  <button class="ui-button ui-tonal" type="button">Tonal</button>
  <button class="ui-button ui-tonal" disabled type="button">Disabled</button>
  <a class="ui-button ui-tonal" href="#">Link</a>
</div>
<div class="example-row">
  <button class="ui-button ui-filled" type="button">Filled</button>
  <button class="ui-button ui-filled" disabled type="button">Disabled</button>
  <a class="ui-button ui-filled" href="#">Link</a>
</div>
```

## Astro

`import { Button } from "opui-css/astro"`

### Example: Variants

```astro
---
import { Button } from "opui-css/astro"
---

<div class="example-row">
  <Button>Transparent</Button>
  <Button disabled>Disabled</Button>
  <Button href="#">Link</Button>
  <Button aria-current="page" href="#">Current</Button>
</div>
<div class="example-row">
  <Button variant="outlined">Outlined</Button>
  <Button disabled variant="outlined">Disabled</Button>
  <Button href="#" variant="outlined">Link</Button>
</div>
<div class="example-row">
  <Button variant="tonal">Tonal</Button>
  <Button disabled variant="tonal">Disabled</Button>
  <Button href="#" variant="tonal">Link</Button>
</div>
<div class="example-row">
  <Button variant="filled">Filled</Button>
  <Button disabled variant="filled">Disabled</Button>
  <Button href="#" variant="filled">Link</Button>
</div>
```

## Nunjucks

`{% from "opui/index.njk" import Button %}`

### Example: Variants

```njk
{% from "opui/index.njk" import Button %}

<div class="example-row">
  {% call Button() %}Transparent{% endcall %}
  {% call Button({ disabled: true }) %}Disabled{% endcall %}
  {% call Button({ href: "#" }) %}Link{% endcall %}
  {% call Button({ "aria-current": "page", href: "#" }) %}Current{% endcall %}
</div>
<div class="example-row">
  {% call Button({ variant: "outlined" }) %}Outlined{% endcall %}
  {% call Button({ disabled: true, variant: "outlined" }) %}Disabled{% endcall %}
  {% call Button({ href: "#", variant: "outlined" }) %}Link{% endcall %}
</div>
<div class="example-row">
  {% call Button({ variant: "tonal" }) %}Tonal{% endcall %}
  {% call Button({ disabled: true, variant: "tonal" }) %}Disabled{% endcall %}
  {% call Button({ href: "#", variant: "tonal" }) %}Link{% endcall %}
</div>
<div class="example-row">
  {% call Button({ variant: "filled" }) %}Filled{% endcall %}
  {% call Button({ disabled: true, variant: "filled" }) %}Disabled{% endcall %}
  {% call Button({ href: "#", variant: "filled" }) %}Link{% endcall %}
</div>
```

## React

`import { Button } from "opui-css/react"`

### Example: Variants

```tsx
import { Button } from "opui-css/react"

export default function Variants() {
  return (
    <>
      <div className="example-row">
        <Button>Transparent</Button>
        <Button disabled>Disabled</Button>
        <Button href="#">Link</Button>
        <Button aria-current="page" href="#">
          Current
        </Button>
      </div>
      <div className="example-row">
        <Button variant="outlined">Outlined</Button>
        <Button disabled variant="outlined">
          Disabled
        </Button>
        <Button href="#" variant="outlined">
          Link
        </Button>
      </div>
      <div className="example-row">
        <Button variant="tonal">Tonal</Button>
        <Button disabled variant="tonal">
          Disabled
        </Button>
        <Button href="#" variant="tonal">
          Link
        </Button>
      </div>
      <div className="example-row">
        <Button variant="filled">Filled</Button>
        <Button disabled variant="filled">
          Disabled
        </Button>
        <Button href="#" variant="filled">
          Link
        </Button>
      </div>
    </>
  )
}
```

## Solid

`import { Button } from "opui-css/solid"`

### Example: Variants

```tsx
/** @jsxImportSource @solidjs/web */
import { Button } from "opui-css/solid"

export default function Variants() {
  return (
    <>
      <div class="example-row">
        <Button>Transparent</Button>
        <Button disabled>Disabled</Button>
        <Button href="#">Link</Button>
        <Button aria-current="page" href="#">
          Current
        </Button>
      </div>
      <div class="example-row">
        <Button variant="outlined">Outlined</Button>
        <Button disabled variant="outlined">
          Disabled
        </Button>
        <Button href="#" variant="outlined">
          Link
        </Button>
      </div>
      <div class="example-row">
        <Button variant="tonal">Tonal</Button>
        <Button disabled variant="tonal">
          Disabled
        </Button>
        <Button href="#" variant="tonal">
          Link
        </Button>
      </div>
      <div class="example-row">
        <Button variant="filled">Filled</Button>
        <Button disabled variant="filled">
          Disabled
        </Button>
        <Button href="#" variant="filled">
          Link
        </Button>
      </div>
    </>
  )
}
```

## Svelte

`import { Button } from "opui-css/svelte"`

### Example: Variants

```svelte
<script lang="ts">
  import { Button } from "opui-css/svelte"
</script>

<div class="example-row">
  <Button>Transparent</Button>
  <Button disabled>Disabled</Button>
  <Button href="#">Link</Button>
  <Button aria-current="page" href="#">Current</Button>
</div>
<div class="example-row">
  <Button variant="outlined">Outlined</Button>
  <Button disabled variant="outlined">Disabled</Button>
  <Button href="#" variant="outlined">Link</Button>
</div>
<div class="example-row">
  <Button variant="tonal">Tonal</Button>
  <Button disabled variant="tonal">Disabled</Button>
  <Button href="#" variant="tonal">Link</Button>
</div>
<div class="example-row">
  <Button variant="filled">Filled</Button>
  <Button disabled variant="filled">Disabled</Button>
  <Button href="#" variant="filled">Link</Button>
</div>
```

## Vue

`import { Button } from "opui-css/vue"`

### Example: Variants

```vue
<script setup lang="ts">
import { Button } from "opui-css/vue"
</script>

<template>
  <div class="example-row">
    <Button>Transparent</Button>
    <Button disabled>Disabled</Button>
    <Button href="#">Link</Button>
    <Button aria-current="page" href="#">Current</Button>
  </div>
  <div class="example-row">
    <Button variant="outlined">Outlined</Button>
    <Button disabled variant="outlined">Disabled</Button>
    <Button href="#" variant="outlined">Link</Button>
  </div>
  <div class="example-row">
    <Button variant="tonal">Tonal</Button>
    <Button disabled variant="tonal">Disabled</Button>
    <Button href="#" variant="tonal">Link</Button>
  </div>
  <div class="example-row">
    <Button variant="filled">Filled</Button>
    <Button disabled variant="filled">Disabled</Button>
    <Button href="#" variant="filled">Link</Button>
  </div>
</template>
```
