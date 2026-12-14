# Tooltip

A short label or hint for a control, shown on hover and focus.

- CSS: `opui-css/css/components/tooltip.css` and `opui-css/css/components/anchor.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/tooltip.md), [Astro](https://opui.dev/astro/components/tooltip.md), [Nunjucks](https://opui.dev/nunjucks/components/tooltip.md), [React](https://opui.dev/react/components/tooltip.md), [Solid](https://opui.dev/solid/components/tooltip.md), [Svelte](https://opui.dev/svelte/components/tooltip.md), [Vue](https://opui.dev/vue/components/tooltip.md).

## Tooltip

### Parts

- `.ui-tooltip` (root): Container element.
- `.ui-floating` (`TooltipContent`): The tooltip, a `popover="hint"` with `role="tooltip"`.
- `& > :first-child`: The trigger that shows the tooltip on hover and focus.

### Props and modifiers

- `arrow`: `boolean`, `.ui-arrow`. Adds an arrow that points to the trigger.
- `positionArea`: `string`, `--ui-anchor-position-area`, default `"self-block-start"`. Any valid `position-area` value. Controls where the tooltip is placed. The `self-` keywords follow the tooltip's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.

### Slots

- `default`: The trigger, followed by `TooltipContent`.

### Notes

- HTML: Give `.ui-floating` `popover="hint"`, `role="tooltip"` and an id, and add `interestfor` with that id to the trigger. A toggletip trigger also takes `commandfor` and `command="toggle-popover"`.
- React: Unsetting `positionArea` after a render leaves an empty `style` attribute on the anchor, which React never removes. Nothing on screen changes.

## TooltipContent

### Parts

- `.ui-floating` (root): The tooltip, a `popover="hint"` with `role="tooltip"`.

### Props and modifiers

- `id`: `string`. The id of the tooltip. Add `interestfor` with the same id to the trigger, and on a toggletip `commandfor` and `command="toggle-popover"` too. Required.
- `role`: `string`, default `"tooltip"`. The `role` of the tooltip. A passed role replaces `tooltip`.

### Slots

- `default`: The tooltip text, or richer content.

## Accessibility

- Point a trigger with visible text at the tooltip with `aria-describedby`.
- Give an [icon-only trigger](https://opui.dev/html/components/tooltip.md#icon-button) an `aria-label` with the tooltip text and no `aria-describedby`, so its name isn't read twice.
- Put what the user must know in the trigger's own name.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moving focus to the trigger shows the tooltip after a short delay, and moving focus away hides it. |
| `Enter`, `Space` | Runs the trigger's own action. On a toggletip, a trigger with `commandfor` and `command="toggle-popover"`, toggles the tooltip. |
| `Esc` | Hides the tooltip. Focus stays on the trigger. In browsers without interest invokers, the tooltip stays until the pointer and focus leave the trigger. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### tooltip.css

- `--_arrow-size`: Size of the arrow in `.ui-arrow`.
- `--_bg-color`: Background of the tooltip and its arrow. Default: `--ui-tooltip-bg-color`, then `--ui-surface-inverse`.
- `--_max-inline-size`: The maximum width. Longer content wraps. Default: `15rem`.
- `--_min-inline-size`: The minimum width, unless the content is narrower. Default: `10rem`.
- `--_motion`: Motion multiplier for the fade and the scale. `0` turns them off. Default: `--ui-motion`.
- `--_offset`: Distance from the trigger. `.ui-arrow` adds half of `--_arrow-size`. Default: `--ui-tooltip-offset`, then `--ui-space-2`.
- `--_shift`: How far a shifted tooltip reaches past the center of the trigger. Default: `--ui-space-5`.
- `--_text-color`: The text color. Default: `--ui-tooltip-text-color`, then `--ui-on-inverse`.

Outputs: `--_duration`, `--_ease` and `--_ease-move`.

### anchor.css

- `--_shift-x`: Horizontal shift of `.ui-floating`. Default: `0`.
- `--_shift-y`: Vertical shift of `.ui-floating`. Default: `0`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width`, `--ui-duration`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-font-size-small`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-inverse`, `--ui-radius-small`, `--ui-space-1`, `--ui-space-2`, `--ui-space-5`, `--ui-surface-inverse`, `--ui-tooltip-bg-color`, `--ui-tooltip-border-width`, `--ui-tooltip-font-size`, `--ui-tooltip-offset`, `--ui-tooltip-padding-block`, `--ui-tooltip-padding-inline` and `--ui-tooltip-text-color`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<span class="ui-tooltip">
  <button
    class="ui-button"
    type="button"
    aria-describedby="tooltip-basics-1"
    interestfor="tooltip-basics-1"
  >
    Save
  </button>
  <span class="ui-floating" id="tooltip-basics-1" popover="hint" role="tooltip"
    >Save your changes</span
  >
</span>
```

## Astro

`import { Tooltip, TooltipContent } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, Tooltip, TooltipContent } from "opui-css/astro"
---

<Tooltip>
  <Button aria-describedby="tooltip-basics-1" interestfor="tooltip-basics-1"
    >Save</Button
  >
  <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
</Tooltip>
```

## Nunjucks

`{% from "opui/index.njk" import Tooltip, TooltipContent %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Tooltip, TooltipContent %}

{% call Tooltip() %}
  {% call Button({
    "aria-describedby": "tooltip-basics-1",
    interestfor: "tooltip-basics-1"
  }) %}Save{% endcall %}
  {% call TooltipContent({ id: "tooltip-basics-1" }) %}Save your changes{% endcall %}
{% endcall %}
```

## React

`import { Tooltip, TooltipContent } from "opui-css/react"`

### Example: Basics

```tsx
import { Button, Tooltip, TooltipContent } from "opui-css/react"

export default function Basics() {
  return (
    <Tooltip>
      <Button
        aria-describedby="tooltip-basics-1"
        interestfor="tooltip-basics-1"
      >
        Save
      </Button>
      <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
    </Tooltip>
  )
}
```

## Solid

`import { Tooltip, TooltipContent } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Tooltip, TooltipContent } from "opui-css/solid"

export default function Basics() {
  return (
    <Tooltip>
      <Button
        aria-describedby="tooltip-basics-1"
        interestfor="tooltip-basics-1"
      >
        Save
      </Button>
      <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
    </Tooltip>
  )
}
```

## Svelte

`import { Tooltip, TooltipContent } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Tooltip, TooltipContent } from "opui-css/svelte"
</script>

<Tooltip>
  <Button aria-describedby="tooltip-basics-1" interestfor="tooltip-basics-1"
    >Save</Button
  >
  <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
</Tooltip>
```

## Vue

`import { Tooltip, TooltipContent } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Tooltip, TooltipContent } from "opui-css/vue"
</script>

<template>
  <Tooltip>
    <Button aria-describedby="tooltip-basics-1" interestfor="tooltip-basics-1"
      >Save</Button
    >
    <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
  </Tooltip>
</template>
```
