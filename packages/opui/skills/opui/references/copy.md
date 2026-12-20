# Copy

A button that copies text or a field's value to the clipboard.

- CSS: `opui-css/css/components/copy.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/copy.md), [Astro](https://opui.dev/astro/components/copy.md), [Nunjucks](https://opui.dev/nunjucks/components/copy.md), [React](https://opui.dev/react/components/copy.md), [Solid](https://opui.dev/solid/components/copy.md), [Svelte](https://opui.dev/svelte/components/copy.md), [Vue](https://opui.dev/vue/components/copy.md).

## Copy

### Parts

- `opui-copy.ui-copy` (root): The `<opui-copy>` custom element around the text or field to copy, with `display: contents`.
- `<span popover>` (prop `copiedLabel`, prop `failedLabel`): The label next to the button that shows `copiedLabel` or `failedLabel`.
- `<span role="status">`: The live region that announces the copy, visually hidden with `.ui-sr-only`.

### Props and modifiers

- `copiedLabel`: `string`, `[copied-label]`, default `"Copied"`. The text shown and announced after a copy.
- `failedLabel`: `string`, `[failed-label]`, default `"Copy failed"`. The text shown and announced when the clipboard is blocked.
- `id`: `string`. The id the copy button points at with `commandfor`. Required.

### Slots

- `default`: The text or the field to copy, and the button if it sits inside.

### Element

- `<opui-copy>`, defined by `opui-css/elements/copy.js`:
  - `copy(source)`: Copies `text`, shows `copied-label` or `failed-label` next to `source` and announces it, or selects the text when the clipboard is blocked. Returns a promise of whether it copied.
  - `text`: What a copy writes: the value of the field inside, or else the text without its buttons, popovers, status and `[data-copy-ignore]` elements. Read-only.

### Notes

- HTML: Wrap the text or the field in `<opui-copy class="ui-copy">` with an id, and end it with `<span class="ui-sr-only" role="status">` for the announcement and `<span class="ui-floating" popover aria-hidden="true">` for the label. Point a button at it with `commandfor` and `command="--copy"`, inside the element or right after it, and import `opui-css/elements/copy.js`. Until it loads, the button is hidden.
- Astro: The component loads `opui-css/elements/copy.js`. Attributes that aren't props go to the root `<opui-copy>`, and the button works once the element runs.
- Nunjucks: The macro renders the element without its script, so load `opui-css/elements/copy.js` on the page. Attributes that aren't props go to the root `<opui-copy>`, and the button works once the element runs.
- React: The component loads `opui-css/elements/copy.js` once it mounts, unless the page imports it first. Attributes that aren't props go to the root `<opui-copy>`, and the button works once the element runs.
- Solid, Svelte and Vue: The component imports `opui-css/elements/copy.js`, so the element runs as soon as the component's code loads. Attributes that aren't props go to the root `<opui-copy>`, and the button works once the element runs.

## Accessibility

- Screen readers announce the copied label, or the failed label when the clipboard is blocked.
- A failed copy moves focus to the field, or selects the text.
- Name an icon-only copy button with `aria-label`.

### Keyboard support

| Key | Function |
| --- | --- |
| `Enter`, `Space` | On a button with `command="--copy"`, copies the text and announces it. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### copy.css

- `--_bg-color`: Background of the label. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_motion`: Motion multiplier for the reveal and the fade. `0` turns them off. Default: `--ui-motion`.
- `--_offset`: The gap between the label and the button. Default: `--ui-space-1`.

Outputs: `--_accent`, `--_border-color`, `--_duration`, `--_ease`, `--_font-size`, `--_hidden-clip-path`, `--_radius`, `--_shadow`, `--_shown-clip-path` and `--_text-color`.

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-edge`, `--ui-button-font-weight`, `--ui-button-padding-inline`, `--ui-button-radius`, `--ui-button-shadow`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-border-color`, `--ui-control-radius`, `--ui-duration`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-font-size-control`, `--ui-font-weight-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-palette-strong`, `--ui-radius`, `--ui-shadow-control`, `--ui-space-1`, `--ui-space-5`, `--ui-surface-overlay` and `--ui-surface-raised`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<opui-copy id="copy-basics-1" class="ui-copy">
  <div class="ui-field">
    <label class="ui-sr-only" for="copy-basics-2">Invite link</label>
    <span class="ui-field-container">
      <input
        id="copy-basics-2"
        readonly
        value="https://example.com/invite/8f3k2"
      />
    </span>
  </div>
  <span class="ui-sr-only" role="status"></span>
  <span aria-hidden="true" class="ui-floating" popover></span>
</opui-copy>
<button
  class="ui-button ui-outlined"
  type="button"
  command="--copy"
  commandfor="copy-basics-1"
>
  Copy
</button>

<script type="module">
  import "opui-css/elements/copy.js"
</script>
```

## Astro

`import { Copy } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, Copy, Field } from "opui-css/astro"
---

<Copy id="copy-basics-1">
  <Field for="copy-basics-2" hideLabel label="Invite link">
    <input
      id="copy-basics-2"
      readonly
      value="https://example.com/invite/8f3k2"
    />
  </Field>
</Copy>
<Button command="--copy" commandfor="copy-basics-1" variant="outlined"
  >Copy</Button
>
```

## Nunjucks

`{% from "opui/index.njk" import Copy %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Copy, Field %}

{% call Copy({ id: "copy-basics-1" }) %}
  {% call Field({ for: "copy-basics-2", hideLabel: true, label: "Invite link" }) %}
    <input
      id="copy-basics-2"
      readonly
      value="https://example.com/invite/8f3k2"
    />
  {% endcall %}
{% endcall %}
{% call Button({
  command: "--copy",
  commandfor: "copy-basics-1",
  variant: "outlined"
}) %}Copy{% endcall %}

<script type="module">
  import "opui-css/elements/copy.js"
</script>
```

## React

`import { Copy } from "opui-css/react"`

- Client components (`"use client"`): `Copy`.

### Example: Basics

```tsx
import { Button, Copy, Field } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Copy id="copy-basics-1">
        <Field hideLabel htmlFor="copy-basics-2" label="Invite link">
          <input
            id="copy-basics-2"
            readOnly
            value="https://example.com/invite/8f3k2"
          />
        </Field>
      </Copy>
      <Button command="--copy" commandfor="copy-basics-1" variant="outlined">
        Copy
      </Button>
    </>
  )
}
```

## Solid

`import { Copy } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Copy, Field } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Copy id="copy-basics-1">
        <Field for="copy-basics-2" hideLabel label="Invite link">
          <input
            id="copy-basics-2"
            readonly
            value="https://example.com/invite/8f3k2"
          />
        </Field>
      </Copy>
      <Button command="--copy" commandfor="copy-basics-1" variant="outlined">
        Copy
      </Button>
    </>
  )
}
```

## Svelte

`import { Copy } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Copy, Field } from "opui-css/svelte"
</script>

<Copy id="copy-basics-1">
  <Field for="copy-basics-2" hideLabel label="Invite link">
    <input
      id="copy-basics-2"
      readonly
      value="https://example.com/invite/8f3k2"
    />
  </Field>
</Copy>
<Button command="--copy" commandfor="copy-basics-1" variant="outlined"
  >Copy</Button
>
```

## Vue

`import { Copy } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Copy, Field } from "opui-css/vue"
</script>

<template>
  <Copy id="copy-basics-1">
    <Field for="copy-basics-2" hide-label label="Invite link">
      <input
        id="copy-basics-2"
        readonly
        value="https://example.com/invite/8f3k2"
      />
    </Field>
  </Copy>
  <Button command="--copy" commandfor="copy-basics-1" variant="outlined"
    >Copy</Button
  >
</template>
```
