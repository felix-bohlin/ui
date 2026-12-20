# Anchor

Floating content placed next to an element with CSS anchor positioning.

- CSS: `opui-css/css/components/anchor.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/anchor.md), [Astro](https://opui.dev/astro/components/anchor.md), [Nunjucks](https://opui.dev/nunjucks/components/anchor.md), [React](https://opui.dev/react/components/anchor.md), [Solid](https://opui.dev/solid/components/anchor.md), [Svelte](https://opui.dev/svelte/components/anchor.md), [Vue](https://opui.dev/vue/components/anchor.md).

## Anchor

### Parts

- `.ui-anchor` (root): Container element. Scopes the anchor to its content.
- `& > :first-child`: The content the floating content is anchored to.
- `.ui-floating` (`AnchorContent`): The floating content.

### Props and modifiers

- `as`: `"div" | "span"`, default `"div"`. The element to render. Use `"span"` in a paragraph, a button or a label, which only hold inline content, with an `AnchorContent` that is a `"span"` too.
- `positionArea`: `string`, `--ui-anchor-position-area`, default `"self-start self-end"`. Any valid `position-area` value. Controls where the floating content is placed. The `self-` keywords follow the content's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.

### Slots

- `default`: The content to anchor to, followed by `AnchorContent`.

### Notes

- React: Unsetting `positionArea` after a render leaves an empty `style` attribute on the root, which React never removes. Nothing on screen changes.

## AnchorContent

### Parts

- `.ui-floating` (root): The floating content.

### Props and modifiers

- `as`: `"div" | "span"`, default `"div"`. The element to render. Use `"span"` in an `Anchor` that is a `"span"`, with inline content only: a block such as a `Card` ends the paragraph around it.
- `id`: `string`. The id the trigger's `interestfor` points to. Required with `popover`.
- `popover`: `"hint"` (`[popover="hint"]`). Shows the content on hover and focus of a trigger with `interestfor`. Without it, the content always shows.

### Slots

- `default`: The floating content, such as a card.

## Accessibility

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moving focus to a trigger with `interestfor` shows the floating content after a short delay. The next Tab moves into it when it holds links or buttons, and it hides once focus leaves both. |
| `Esc` | Hides the floating content and returns focus to the trigger. In browsers without interest invokers, it stays until the pointer and focus leave the anchor and its content. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### anchor.css

- `--_shift-x`: Horizontal shift of `.ui-floating`. Default: `0`.
- `--_shift-y`: Vertical shift of `.ui-floating`. Default: `0`.

## HTML

### Example: Always visible

```html
<div class="ui-anchor" style="--ui-anchor-position-area: inline-end">
  <button class="ui-button ui-outlined" type="button">Share setlist</button>
  <div class="ui-floating">
    <div class="ui-card ui-tonal coach-mark">
      <div class="ui-content">
        <strong>New</strong> Send a setlist to the whole band at once.
      </div>
    </div>
  </div>
</div>

<style>
  .coach-mark {
    font-size: var(--ui-font-size-body);
    margin-inline-start: var(--ui-space-2);
    max-inline-size: 220px;
  }
</style>
```

## Astro

`import { Anchor, AnchorContent } from "opui-css/astro"`

### Example: Always visible

```astro
---
import {
  Anchor,
  AnchorContent,
  Button,
  Card,
  CardContent,
} from "opui-css/astro"
---

<Anchor positionArea="inline-end">
  <Button variant="outlined">Share setlist</Button>
  <AnchorContent>
    <Card class="coach-mark" variant="tonal">
      <CardContent>
        <strong>New</strong> Send a setlist to the whole band at once.
      </CardContent>
    </Card>
  </AnchorContent>
</Anchor>

<style is:global>
  .coach-mark {
    font-size: var(--ui-font-size-body);
    margin-inline-start: var(--ui-space-2);
    max-inline-size: 220px;
  }
</style>
```

## Nunjucks

`{% from "opui/index.njk" import Anchor, AnchorContent %}`

### Example: Always visible

```njk
{% from "opui/index.njk" import
  Anchor,
  AnchorContent,
  Button,
  Card,
  CardContent
%}

{% call Anchor({ positionArea: "inline-end" }) %}
  {% call Button({ variant: "outlined" }) %}Share setlist{% endcall %}
  {% call AnchorContent() %}
    {% call Card({ class: "coach-mark", variant: "tonal" }) %}
      {% call CardContent() %}
        <strong>New</strong> Send a setlist to the whole band at once.
      {% endcall %}
    {% endcall %}
  {% endcall %}
{% endcall %}

<style>
  .coach-mark {
    font-size: var(--ui-font-size-body);
    margin-inline-start: var(--ui-space-2);
    max-inline-size: 220px;
  }
</style>
```

## React

`import { Anchor, AnchorContent } from "opui-css/react"`

### Example: Always visible

```tsx
import {
  Anchor,
  AnchorContent,
  Button,
  Card,
  CardContent,
} from "opui-css/react"

export default function AlwaysVisible() {
  return (
    <>
      <Anchor positionArea="inline-end">
        <Button variant="outlined">Share setlist</Button>
        <AnchorContent>
          <Card className="coach-mark" variant="tonal">
            <CardContent>
              <strong>New</strong> Send a setlist to the whole band at once.
            </CardContent>
          </Card>
        </AnchorContent>
      </Anchor>
      <style>{`
        .coach-mark {
          font-size: var(--ui-font-size-body);
          margin-inline-start: var(--ui-space-2);
          max-inline-size: 220px;
        }
      `}</style>
    </>
  )
}
```

## Solid

`import { Anchor, AnchorContent } from "opui-css/solid"`

### Example: Always visible

```tsx
/** @jsxImportSource @solidjs/web */
import {
  Anchor,
  AnchorContent,
  Button,
  Card,
  CardContent,
} from "opui-css/solid"

export default function AlwaysVisible() {
  return (
    <>
      <Anchor positionArea="inline-end">
        <Button variant="outlined">Share setlist</Button>
        <AnchorContent>
          <Card class="coach-mark" variant="tonal">
            <CardContent>
              <strong>New</strong> Send a setlist to the whole band at once.
            </CardContent>
          </Card>
        </AnchorContent>
      </Anchor>
      <style>{`
        .coach-mark {
          font-size: var(--ui-font-size-body);
          margin-inline-start: var(--ui-space-2);
          max-inline-size: 220px;
        }
      `}</style>
    </>
  )
}
```

## Svelte

`import { Anchor, AnchorContent } from "opui-css/svelte"`

### Example: Always visible

```svelte
<script lang="ts">
  import {
    Anchor,
    AnchorContent,
    Button,
    Card,
    CardContent,
  } from "opui-css/svelte"
</script>

<Anchor positionArea="inline-end">
  <Button variant="outlined">Share setlist</Button>
  <AnchorContent>
    <Card class="coach-mark" variant="tonal">
      <CardContent>
        <strong>New</strong> Send a setlist to the whole band at once.
      </CardContent>
    </Card>
  </AnchorContent>
</Anchor>

<style>
  :global {
    .coach-mark {
      font-size: var(--ui-font-size-body);
      margin-inline-start: var(--ui-space-2);
      max-inline-size: 220px;
    }
  }
</style>
```

## Vue

`import { Anchor, AnchorContent } from "opui-css/vue"`

### Example: Always visible

```vue
<script setup lang="ts">
import { Anchor, AnchorContent, Button, Card, CardContent } from "opui-css/vue"
</script>

<template>
  <Anchor position-area="inline-end">
    <Button variant="outlined">Share setlist</Button>
    <AnchorContent>
      <Card class="coach-mark" variant="tonal">
        <CardContent>
          <strong>New</strong> Send a setlist to the whole band at once.
        </CardContent>
      </Card>
    </AnchorContent>
  </Anchor>
</template>

<style>
.coach-mark {
  font-size: var(--ui-font-size-body);
  margin-inline-start: var(--ui-space-2);
  max-inline-size: 220px;
}
</style>
```
