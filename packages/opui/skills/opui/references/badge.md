# Badge

A small count or status dot on the corner of another element.

- CSS: `opui-css/css/components/badge.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/badge.md), [Astro](https://opui.dev/astro/components/badge.md), [Nunjucks](https://opui.dev/nunjucks/components/badge.md), [React](https://opui.dev/react/components/badge.md), [Solid](https://opui.dev/solid/components/badge.md), [Svelte](https://opui.dev/svelte/components/badge.md), [Vue](https://opui.dev/vue/components/badge.md).

## Badge

### Parts

- `.ui-badge` (root): Container element.
- `& > :first-child` (slot `default`): The element the badge is anchored to.
- `.ui-indicator` (prop `label`, slot `indicator`): The indicator, inside `.ui-floating`. Holds `label`, as visible text, or as screen reader text only with `hideLabel` or `dot`.

### Props and modifiers

- `color`: `"accent"` (`.ui-accent`), `"critical"` (`.ui-critical`), `"info"` (`.ui-info`), `"neutral"` (`.ui-neutral`), `"success"` (`.ui-success`), `"warning"` (`.ui-warning`). Optional colors. `accent` fills the badge with the current palette: put the badge or a parent in a `.ui-scope` with `--ui-palette-hue` to pick the color.
- `corner`: `"end-end"` (`.ui-end-end`), `"end-start"` (`.ui-end-start`), `"start-end"` (default), `"start-start"` (`.ui-start-start`). The corner the indicator sits on.
- `dot`: `boolean`, `.ui-dot`. Renders the indicator as a dot. `label` stays as screen reader text, and the `indicator` slot isn't shown.
- `hideLabel`: `boolean`, `.ui-indicator > span.ui-sr-only`. Hides `label` visually, for the whole sentence screen readers read, such as "5 unread messages". The `indicator` slot then holds the visible text and is hidden from screen readers.
- `invisible`: `boolean`, `.ui-invisible`. Hides the indicator.
- `label`: `string`. The indicator text, such as a count. With `hideLabel` or `dot`, only screen readers get it.

## Accessibility

- On a button or link, put the sentence in its name too, like `aria-label="Inbox, 5 unread messages"`.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### badge.css

- `--_border-color`: Border color of the indicator, a ring that sets it off from what it sits on. Set it to the background behind the badge on another surface. Default: `--ui-surface`.
- `--_border-width`: Border width of the indicator. Default: `--ui-badge-border-width`, then `--ui-border-width-large`.
- `--_dot-size`: Width and height of the indicator in `.ui-dot`. Default: `--ui-badge-dot-size`, then `calc(0.5rem * var(--ui-density))`.
- `--_ease`: Easing of the indicator fade. Default: `--ui-ease-enter`.
- `--_indicator-size`: Height and minimum width of the indicator. Default: `--ui-badge-size`, then `calc(1.25rem * var(--ui-density))`.
- `--_inset`: Distance of the indicator from the opposite edges. `100%` places it on the corner, round avatars move it onto the circle. Default: `100%`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.

Outputs: `--_accent`, `--_bg-color`, `--_direction`, `--_duration`, `--_inset-block`, `--_inset-inline`, `--_shift-x`, `--_shift-y`, `--_sign-x`, `--_sign-y` and `--_text-color`.

## Theme tokens

The stylesheets read `--ui-badge-bg-color`, `--ui-badge-border-width`, `--ui-badge-dot-size`, `--ui-badge-font-size`, `--ui-badge-size`, `--ui-badge-text-color`, `--ui-border-width-large`, `--ui-critical`, `--ui-critical-fill`, `--ui-density`, `--ui-duration`, `--ui-ease-enter`, `--ui-font-size-caption`, `--ui-font-weight-emphasis`, `--ui-info`, `--ui-info-fill`, `--ui-motion`, `--ui-neutral`, `--ui-neutral-fill`, `--ui-on-fill`, `--ui-on-primary`, `--ui-on-warning`, `--ui-palette-accent`, `--ui-palette-fill`, `--ui-primary`, `--ui-radius-round`, `--ui-space-1`, `--ui-success`, `--ui-success-fill`, `--ui-surface` and `--ui-warning-fill`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<span class="ui-badge">
  <svg
    data-icon="mail"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 32 32"
  >
    <path
      fill="currentColor"
      d="M2.004 9.303A4.5 4.5 0 0 1 6.5 5h19a4.5 4.5 0 0 1 4.496 4.303l-1.476.82L16 16.864L3.48 10.123zM2 11.588V22.5A4.5 4.5 0 0 0 6.5 27h19a4.5 4.5 0 0 0 4.5-4.5V11.588l-.526.293l-13 7a1 1 0 0 1-.948 0L2.514 11.874z"
    ></path>
  </svg>
  <span class="ui-floating">
    <span class="ui-indicator">
      <span aria-hidden="true">5</span>
      <span class="ui-sr-only">5 unread messages</span>
    </span>
  </span>
</span>

<span class="ui-badge ui-dot">
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
  <span class="ui-floating">
    <span class="ui-indicator">
      <span class="ui-sr-only">New messages</span>
    </span>
  </span>
</span>
```

## Astro

`import { Badge } from "opui-css/astro"`

- `Badge` named slots: `indicator`. Fill one with `slot="indicator"` on a child.

### Example: Basics

```astro
---
import { Badge } from "opui-css/astro"
---

<Badge hideLabel label="5 unread messages">
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
  <Fragment slot="indicator">5</Fragment>
</Badge>

<Badge dot label="New messages">
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
</Badge>
```

## Nunjucks

`{% from "opui/index.njk" import Badge %}`

- `Badge` named slots: `slots.indicator`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Badge %}

{% call Badge({
  hideLabel: true,
  label: "5 unread messages",
  slots: { indicator: "5" }
}) %}
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
{% endcall %}

{% call Badge({ dot: true, label: "New messages" }) %}
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
{% endcall %}
```

## React

`import { Badge } from "opui-css/react"`

- `Badge` slot props (`ReactNode`): `children` and `indicator`.

### Example: Basics

```tsx
import { Badge } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Badge hideLabel indicator="5" label="5 unread messages">
        <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Badge>

      <Badge dot label="New messages">
        <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Badge>
    </>
  )
}
```

## Solid

`import { Badge } from "opui-css/solid"`

- `Badge` slot props (`JSX.Element`): `children` and `indicator`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Badge } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Badge hideLabel indicator="5" label="5 unread messages">
        <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Badge>

      <Badge dot label="New messages">
        <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Badge>
    </>
  )
}
```

## Svelte

`import { Badge } from "opui-css/svelte"`

- `Badge` slot snippets: `children` and `indicator`.

### Example: Basics

```svelte
<script lang="ts">
  import { Badge } from "opui-css/svelte"
</script>

<Badge hideLabel label="5 unread messages">
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
  {#snippet indicator()}5{/snippet}
</Badge>

<Badge dot label="New messages">
  <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
</Badge>
```

## Vue

`import { Badge } from "opui-css/vue"`

- `Badge` named slots: `indicator`. Fill one with `<template #indicator>`.

### Example: Basics

```vue
<script setup lang="ts">
import { Badge } from "opui-css/vue"
</script>

<template>
  <Badge hide-label label="5 unread messages">
    <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
    <template #indicator>5</template>
  </Badge>

  <Badge dot label="New messages">
    <svg data-icon="mail" aria-hidden="true" viewBox="0 0 32 32"></svg>
  </Badge>
</template>
```
