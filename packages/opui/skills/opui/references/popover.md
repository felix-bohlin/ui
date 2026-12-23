# Popover

A panel that opens on a click and sits next to the button that opened it.

- CSS: `opui-css/css/components/popover.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/popover.md), [Astro](https://opui.dev/astro/components/popover.md), [Nunjucks](https://opui.dev/nunjucks/components/popover.md), [React](https://opui.dev/react/components/popover.md), [Solid](https://opui.dev/solid/components/popover.md), [Svelte](https://opui.dev/svelte/components/popover.md), [Vue](https://opui.dev/vue/components/popover.md).

## Popover

### Parts

- `div.ui-popover[popover]` (root): The popover surface, anchored to its trigger.

### Props and modifiers

- `align`: `"center"` (`.ui-align-center`), `"end"` (`.ui-align-end`), `"start"` (default). Which edge of the trigger the popover lines up with. `center` centers it on the trigger.
- Anchor position area (HTML): `--ui-anchor-position-area`, default `"self-block-end span-self-inline-end"`. Any valid `position-area` value. Overrides the side and alignment classes. The `self-` keywords follow the popover's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.
- `id`: `string`. The id of the popover, which the trigger's `commandfor` points at. Required.
- `matchWidth`: `boolean`, `.ui-match-width`. Makes the popover as wide as its trigger, for a popover above or below it.
- `popover`: `"auto"` (default), `"manual"` (`[popover="manual"]`). The popover type. With `manual`, Esc and a click outside don't close the popover, and opening another popover doesn't either.
- `side`: `"block-end"` (default), `"block-start"` (`.ui-block-start`), `"inline-end"` (`.ui-inline-end`), `"inline-start"` (`.ui-inline-start`). The side of the trigger the popover opens on.
- Trigger (HTML): `button[commandfor][command="toggle-popover"]`. Opens the popover. `commandfor` is the popover id.

### Slots

- `default`: The content, such as text, a form or a list.

### Notes

- HTML: Open the popover with a button that has `commandfor` set to the popover id and `command="toggle-popover"`.

## Accessibility

### Role & attributes

A popover has no role of its own: its content brings its roles. The browser gives the trigger `aria-expanded` and links it to the popover, and puts the popover right after the trigger in the focus order.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | From the trigger, moves into the open popover, because the browser puts a popover opened with `commandfor` right after its trigger in the focus order. After its last focusable element, moves on to the element after the trigger. The popover stays open. |
| `Shift` + `Tab` | Moves back through the popover to the trigger. The popover stays open. |
| `Enter` | On the trigger, opens or closes the popover, and focus stays on the trigger. |
| `Space` | Works like Enter on the trigger. |
| `Esc` | Closes the popover, and returns focus to the trigger when it was in the popover. A popover with `popover="manual"` stays open. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### popover.css

- `--_bg-color`: The background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. Default: `--ui-surface-image-raised`, then `none`.
- `--_border-color`: The edge color. Default: `--ui-border-color-raised`, then `--ui-border-color`.
- `--_border-width`: The border width. Default: `--ui-border-width`.
- `--_max-block-size`: Maximum height. Default: `60dvb`.
- `--_max-inline-size`: Maximum width, capped to the viewport minus `--_offset` at both ends. Default: `24rem`.
- `--_min-block-size`: Height it keeps when space is tight, unless its content is shorter. Without `calc-size()`, it applies only below or above the trigger, once neither side fits. Default: `min(12rem, 40dvb)`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_offset`: Gap between the popover and its trigger. Default: `--ui-space-1`.
- `--_padding`: Padding around the content. Default: `--ui-space-3`.
- `--_radius`: The corner radius. Default: `--ui-radius`.
- `--_shadow`: The shadow. Default: `--ui-shadow-overlay`.

Outputs: `--_duration`, `--_ease`, `--_ease-move`, `--_fit-max-block-size`, `--_margin-block`, `--_margin-inline`, `--_position-area`, `--_side` and `--_span`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-contrast`, `--ui-duration-slow`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-motion`, `--ui-radius`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-space-3`, `--ui-surface-image-raised`, `--ui-surface-overlay`, `--ui-surface-raised` and `--ui-text`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<button
  class="ui-button ui-outlined"
  type="button"
  command="toggle-popover"
  commandfor="popover-basics-1"
>
  Shipping
</button>
<div class="ui-popover" id="popover-basics-1" popover>
  <p>Basses ship within two business days, in a hard case.</p>
</div>
```

## Astro

`import { Popover } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, Popover } from "opui-css/astro"
---

<Button
  command="toggle-popover"
  commandfor="popover-basics-1"
  variant="outlined"
>
  Shipping
</Button>
<Popover id="popover-basics-1">
  <p>Basses ship within two business days, in a hard case.</p>
</Popover>
```

## Nunjucks

`{% from "opui/index.njk" import Popover %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Popover %}

{% call Button({
  command: "toggle-popover",
  commandfor: "popover-basics-1",
  variant: "outlined"
}) %}
  Shipping
{% endcall %}
{% call Popover({ id: "popover-basics-1" }) %}
  <p>Basses ship within two business days, in a hard case.</p>
{% endcall %}
```

## React

`import { Popover } from "opui-css/react"`

### Example: Basics

```tsx
import { Button, Popover } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-basics-1"
        variant="outlined"
      >
        Shipping
      </Button>
      <Popover id="popover-basics-1">
        <p>Basses ship within two business days, in a hard case.</p>
      </Popover>
    </>
  )
}
```

## Solid

`import { Popover } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Popover } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="popover-basics-1"
        variant="outlined"
      >
        Shipping
      </Button>
      <Popover id="popover-basics-1">
        <p>Basses ship within two business days, in a hard case.</p>
      </Popover>
    </>
  )
}
```

## Svelte

`import { Popover } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Popover } from "opui-css/svelte"
</script>

<Button
  command="toggle-popover"
  commandfor="popover-basics-1"
  variant="outlined"
>
  Shipping
</Button>
<Popover id="popover-basics-1">
  <p>Basses ship within two business days, in a hard case.</p>
</Popover>
```

## Vue

`import { Popover } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Popover } from "opui-css/vue"
</script>

<template>
  <Button
    command="toggle-popover"
    commandfor="popover-basics-1"
    variant="outlined"
  >
    Shipping
  </Button>
  <Popover id="popover-basics-1">
    <p>Basses ship within two business days, in a hard case.</p>
  </Popover>
</template>
```
