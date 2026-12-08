# Tab bar

Links to the top sections of an app, each an icon over its label, on a bar that floats over the content.

- CSS: `opui-css/css/components/tab-bar.css` and `opui-css/css/components/button.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/tab-bar.md), [Astro](https://opui.dev/astro/components/tab-bar.md), [Nunjucks](https://opui.dev/nunjucks/components/tab-bar.md), [React](https://opui.dev/react/components/tab-bar.md), [Solid](https://opui.dev/solid/components/tab-bar.md), [Svelte](https://opui.dev/svelte/components/tab-bar.md), [Vue](https://opui.dev/vue/components/tab-bar.md).
- The docs page also documents `Button`, see `button.md`.

## TabBar

### Parts

- `nav.ui-tab-bar` (root): A `nav` that floats over the content, on the overlay surface, with the overlay shadow and backdrop filter.
- `& > .ui-button` (`Button`): A button link with an icon over its label. The current page's link takes the selected colors.

### Slots

- `default`: The button links.

### Notes

- Name the bar with `aria-label`, and mark the link of the current page with `aria-current="page"`.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### tab-bar.css

- `--_bg-color`: The background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. None with more contrast. Default: `--ui-surface-image-raised`, then `none`.
- `--_border-color`: The edge color. Default: `--ui-border-color-raised`, then `--ui-border-color`.
- `--_padding`: The space between the edge and the buttons. Default: `--ui-space-1`.
- `--_shadow`: The shadow. Default: `--ui-shadow-overlay`.

Outputs: `--_icon-size`, `--_radius`, `--_selected-bg-color` and `--_selected-text-color`.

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

The stylesheets read `--ui-backdrop-filter-overlay`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-button-radius`, `--ui-contrast`, `--ui-control-radius`, `--ui-font-size-caption`, `--ui-icon-size-large`, `--ui-radius`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-space-2`, `--ui-surface-image-raised`, `--ui-surface-overlay` and `--ui-surface-raised`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<nav class="ui-tab-bar" aria-label="Sections">
  <a class="ui-button" href="#" aria-current="page">
    <svg
      data-icon="home"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
    >
      <path
        fill="currentColor"
        d="M10.55 2.53c.84-.7 2.06-.7 2.9 0l6.75 5.7c.5.42.8 1.05.8 1.71v9.31c0 .97-.78 1.75-1.75 1.75h-3.5c-.97 0-1.75-.78-1.75-1.75v-5a.25.25 0 0 0-.25-.25h-3.5a.25.25 0 0 0-.25.25v5c0 .97-.78 1.75-1.75 1.75h-3.5C3.78 21 3 20.22 3 19.25v-9.3c0-.67.3-1.3.8-1.73zm1.93 1.15a.75.75 0 0 0-.96 0l-6.75 5.7a.8.8 0 0 0-.27.56v9.31c0 .14.11.25.25.25h3.5q.23-.01.25-.25v-5c0-.97.78-1.75 1.75-1.75h3.5c.97 0 1.75.78 1.75 1.75v5q.02.23.25.25h3.5q.23-.01.25-.25v-9.3q0-.36-.27-.58z"
      ></path>
    </svg>
    <span class="ui-text">Home</span>
  </a>
  <a class="ui-button" href="#">
    <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Search</span>
  </a>
  <a class="ui-button" href="#">
    <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Favorites</span>
  </a>
  <a class="ui-button" href="#">
    <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
    <span class="ui-text">Profile</span>
  </a>
</nav>
```

## Astro

`import { TabBar } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, TabBar } from "opui-css/astro"
---

<TabBar aria-label="Sections">
  <Button aria-current="page" href="#">
    <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Home</span>
  </Button>
  <Button href="#">
    <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Search</span>
  </Button>
  <Button href="#">
    <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Favorites</span>
  </Button>
  <Button href="#">
    <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
    <span class="ui-text">Profile</span>
  </Button>
</TabBar>
```

## Nunjucks

`{% from "opui/index.njk" import TabBar %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, TabBar %}

{% call TabBar({ "aria-label": "Sections" }) %}
  {% call Button({ "aria-current": "page", href: "#" }) %}
    <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Home</span>
  {% endcall %}
  {% call Button({ href: "#" }) %}
    <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Search</span>
  {% endcall %}
  {% call Button({ href: "#" }) %}
    <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Favorites</span>
  {% endcall %}
  {% call Button({ href: "#" }) %}
    <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
    <span class="ui-text">Profile</span>
  {% endcall %}
{% endcall %}
```

## React

`import { TabBar } from "opui-css/react"`

### Example: Basics

```tsx
import { Button, TabBar } from "opui-css/react"

export default function Basics() {
  return (
    <TabBar aria-label="Sections">
      <Button aria-current="page" href="#">
        <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span className="ui-text">Home</span>
      </Button>
      <Button href="#">
        <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span className="ui-text">Search</span>
      </Button>
      <Button href="#">
        <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span className="ui-text">Favorites</span>
      </Button>
      <Button href="#">
        <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
        <span className="ui-text">Profile</span>
      </Button>
    </TabBar>
  )
}
```

## Solid

`import { TabBar } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, TabBar } from "opui-css/solid"

export default function Basics() {
  return (
    <TabBar aria-label="Sections">
      <Button aria-current="page" href="#">
        <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span class="ui-text">Home</span>
      </Button>
      <Button href="#">
        <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span class="ui-text">Search</span>
      </Button>
      <Button href="#">
        <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
        <span class="ui-text">Favorites</span>
      </Button>
      <Button href="#">
        <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
        <span class="ui-text">Profile</span>
      </Button>
    </TabBar>
  )
}
```

## Svelte

`import { TabBar } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, TabBar } from "opui-css/svelte"
</script>

<TabBar aria-label="Sections">
  <Button aria-current="page" href="#">
    <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Home</span>
  </Button>
  <Button href="#">
    <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Search</span>
  </Button>
  <Button href="#">
    <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
    <span class="ui-text">Favorites</span>
  </Button>
  <Button href="#">
    <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
    <span class="ui-text">Profile</span>
  </Button>
</TabBar>
```

## Vue

`import { TabBar } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, TabBar } from "opui-css/vue"
</script>

<template>
  <TabBar aria-label="Sections">
    <Button aria-current="page" href="#">
      <svg data-icon="home" aria-hidden="true" viewBox="0 0 24 24"></svg>
      <span class="ui-text">Home</span>
    </Button>
    <Button href="#">
      <svg data-icon="search" aria-hidden="true" viewBox="0 0 24 24"></svg>
      <span class="ui-text">Search</span>
    </Button>
    <Button href="#">
      <svg data-icon="star" aria-hidden="true" viewBox="0 0 24 24"></svg>
      <span class="ui-text">Favorites</span>
    </Button>
    <Button href="#">
      <svg data-icon="person" aria-hidden="true" viewBox="0 0 32 32"></svg>
      <span class="ui-text">Profile</span>
    </Button>
  </TabBar>
</template>
```
