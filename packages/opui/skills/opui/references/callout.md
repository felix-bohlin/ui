# Callout

A message in the flow of the page, without interrupting the task.

- CSS: `opui-css/css/components/callout.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/callout.md), [Astro](https://opui.dev/astro/components/callout.md), [Nunjucks](https://opui.dev/nunjucks/components/callout.md), [React](https://opui.dev/react/components/callout.md), [Solid](https://opui.dev/solid/components/callout.md), [Svelte](https://opui.dev/svelte/components/callout.md), [Vue](https://opui.dev/vue/components/callout.md).

## Callout

### Parts

- `.ui-callout` (root): Container element, a `<div>`. With `closeButton`, the `<opui-callout>` custom element, which a button with `commandfor` and `command="--dismiss"` dismisses.
- `<svg>` (`CalloutIcon`): An optional icon before the content. `CalloutIcon` renders the default one for critical, info, success and warning.
- `.ui-content` (`CalloutContent`): The content, with an optional heading first.
- `<button>` (prop `closeButton`, prop `closeLabel`, slot `close-icon`): A close button at the end of the first row. With `closeButton`, the component renders it with `command="--dismiss"` and `commandfor` naming the callout, hidden until `<opui-callout>` is defined. Renders a close icon by default, or the `svg` in `close-icon`.
- `.ui-actions` (`CalloutActions`): A row of buttons under the content.

### Props and modifiers

- `@dismiss` (Vue): `(event: Event) => void`. Called before the callout hides, with its cancelable `dismiss` event. `preventDefault()` keeps the callout, for example to ask first.
- `closeButton`: `boolean`. Adds a close button at the end of the first row that hides the callout. The root becomes `<opui-callout>`, and the component loads `opui-css/elements/callout.js`, which runs the button. While the root has `data-hydrating`, which the React, Solid, Svelte and Vue components render until they hydrate, the button does nothing.
- `closeLabel`: `string`, default `"Close"`. The accessible name of the close button. The types take it only with `closeButton`.
- `color`: `"accent"` (`.ui-accent`). Paints the callout in the current palette, with no meaning and no icon. Put the callout or a parent in a `.ui-scope` with `--ui-palette-hue` to pick the color. A `severity` wins over it.
- `id`: `string`. The id of the callout. With `closeButton`, the close button points at it with `commandfor`, so the component generates one when it's left out.
- `ondismiss` (Svelte): `(event: Event) => void`. Called before the callout hides, with its cancelable `dismiss` event. `preventDefault()` keeps the callout, for example to ask first.
- `onDismiss` (React and Solid): `(event: Event) => void`. Called before the callout hides, with its cancelable `dismiss` event. `preventDefault()` keeps the callout, for example to ask first.
- `severity`: `"critical"` (`.ui-critical`), `"info"` (`.ui-info`), `"neutral"` (`.ui-neutral`), `"success"` (`.ui-success`), `"warning"` (`.ui-warning`). The severity. Sets the color, and outside HTML the icon `CalloutIcon` renders.
- `variant`: `"filled"` (`.ui-filled`), `"outlined"` (`.ui-outlined`), `"tonal"` (default). The variant to use.

### Slots

- `default`: The callout parts, and any other content.

### Element

- `<opui-callout>`, defined by `opui-css/elements/callout.js`:
  - `dismiss` event: Fires on the callout before it hides. It bubbles, and `preventDefault()` keeps the callout.
  - `dismiss()`: Fires `dismiss` and, unless a listener cancels it, sets `hidden` on the callout and moves focus that was inside it to the next focusable element after it, or else the one before. Returns whether the callout hid.

### Notes

- HTML: For a close button that hides the callout, use `<opui-callout class="ui-callout">` with an id, end it with a `.ui-button` with `commandfor` naming it and `command="--dismiss"`, and import `opui-css/elements/callout.js`. Until it loads, the button is hidden.
- Astro: For a custom icon, put your own `<svg aria-hidden="true">` in the Callout instead of `CalloutIcon`, before `CalloutContent`. The component loads `opui-css/elements/callout.js`. With `closeButton`, the root is `<opui-callout>`, and the close button shows and works once the element runs. Listen for `dismiss` in a client script.
- Nunjucks: For a custom icon, put your own `<svg aria-hidden="true">` in the Callout instead of `CalloutIcon`, before `CalloutContent`. The macro renders the element without its script, so load `opui-css/elements/callout.js` on the page. With `closeButton`, the root is `<opui-callout>`, and the close button shows and works once the element runs. Listen for `dismiss` in a client script.
- React: For a custom icon, put your own `<svg aria-hidden="true">` in the Callout instead of `CalloutIcon`, before `CalloutContent`. The component loads `opui-css/elements/callout.js` once it mounts, unless the page imports it first. With `closeButton`, the root is `<opui-callout>`, and the close button shows and works once the element runs.
- Solid, Svelte and Vue: For a custom icon, put your own `<svg aria-hidden="true">` in the Callout instead of `CalloutIcon`, before `CalloutContent`. The component imports `opui-css/elements/callout.js`, so the element runs as soon as the component's code loads. With `closeButton`, the root is `<opui-callout>`, and the close button shows and works once the element runs.

## Accessibility

- The root is a `<div>` with no role, so a screen reader reads the callout as part of the content around it. Pass a `role` to mark it, like `role="note"`.
- A callout that appears after an action needs a `role="status"` container already on the page.
- The icon and color aren't announced: say the severity in the text, like "Payment failed".
- When a [dismissible](https://opui.dev/html/components/callout.md#dismissible) callout hides with focus in it, focus moves to the next focusable element after it, or else the one before.
- HTML, Astro and Nunjucks: The callout fires a cancelable `dismiss` event first. Listen for it to remember the choice, and call `preventDefault()` to keep the callout, for example to ask first.
- React and Solid: `onDismiss` runs first, with the cancelable `dismiss` event. Use it to remember the choice, and call `preventDefault()` to keep the callout, for example to ask first.
- Svelte: `ondismiss` runs first, with the cancelable `dismiss` event. Use it to remember the choice, and call `preventDefault()` to keep the callout, for example to ask first.
- Vue: `@dismiss` runs first, with the cancelable `dismiss` event. Use it to remember the choice, and call `preventDefault()` to keep the callout, for example to ask first.

### Keyboard support

| Key | Function |
| --- | --- |
| `Enter`, `Space` | On the close button, hides the callout and moves focus to the next focusable element after it, or else the one before. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### callout.css

- `--_border-width`: The border width. Default: `--ui-callout-border-width`, then `--ui-border-width`.
- `--_content-gap`: Space between the children of `.ui-content`. Default: `--ui-callout-content-gap`, then `--ui-space-2`.
- `--_font-size`: Font size of `.ui-content`. A toast reads `--ui-toast-font-size` first. Default: `--ui-callout-font-size`, then `--ui-font-size-small`.
- `--_gap`: Gap between a direct child `svg` and `.ui-content`. Default: `--ui-callout-gap`, then `--ui-space-4`.
- `--_icon-size`: Width of the icon column when there's a direct child `svg`. Default: `--ui-callout-icon-size`, then `--ui-icon-size`.
- `--_link-ease`: Easing of the link color transition. Default: `--ui-ease`.
- `--_link-hover-text-color`: Link color on hover and focus, not used in `.ui-outlined`. Default: `--ui-primary-text`.
- `--_motion`: Motion multiplier for the link color transition. `0` turns it off. Default: `--ui-motion`.
- `--_outlined-bg-color`: Background of `.ui-outlined`. Default: `--ui-surface`.
- `--_outlined-border-color`: Border color of `.ui-outlined`. Set by the severity classes. Default: `--ui-border-color`.
- `--_outlined-icon-text-color`: Icon color of `.ui-outlined`. Set by the severity classes. Default: `currentColor`.
- `--_outlined-text-color`: Text color of `.ui-outlined`. Set by the severity classes. Default: `--ui-text-strong`.
- `--_padding`: The padding, block then inline. A toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` first. Default: `var(--ui-callout-padding-block, var(--ui-callout-padding, var(--ui-space-4))) var(--ui-callout-padding-inline, var(--ui-callout-padding, var(--ui-space-4)))`.
- `--_radius`: The corner radius. A toast reads `--ui-toast-radius` first. Default: `--ui-callout-radius`, then `--ui-radius`.
- `--_shadow`: The shadow. Default: `--ui-shadow-surface`.
- `--_surface-bg-color`: The opaque background under the tint. Default: `--ui-surface`.
- `--_title-font-size`: Font size of headings in `.ui-content`. Default: `--ui-callout-title-font-size`, then `--ui-font-size-body`.

Outputs: `--_bg-color`, `--_border-color`, `--_icon-image`, `--_icon-text-color`, `--_link-duration` and `--_text-color`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-callout-bg-color`, `--ui-callout-border-width`, `--ui-callout-content-gap`, `--ui-callout-font-size`, `--ui-callout-gap`, `--ui-callout-icon-size`, `--ui-callout-padding`, `--ui-callout-padding-block`, `--ui-callout-padding-inline`, `--ui-callout-radius`, `--ui-callout-title-font-size`, `--ui-callout-title-font-weight`, `--ui-description-text-color`, `--ui-duration`, `--ui-ease`, `--ui-font-size-body`, `--ui-font-size-small`, `--ui-font-weight-label`, `--ui-icon-close`, `--ui-icon-critical`, `--ui-icon-info`, `--ui-icon-size`, `--ui-icon-success`, `--ui-icon-warning`, `--ui-motion`, `--ui-on-fill`, `--ui-palette-accent`, `--ui-palette-border`, `--ui-palette-fill`, `--ui-palette-strong`, `--ui-palette-tonal-subtle`, `--ui-primary-text`, `--ui-radius`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-surface`, `--ui-surface-tonal` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Variants

```html
<div class="ui-callout">
  <div class="ui-content">
    <h3>Scheduled maintenance</h3>
    <p>
      Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we restring
      the servers.
    </p>
  </div>
</div>
<div class="ui-callout ui-outlined">
  <div class="ui-content">
    <h3>Bassbook Gold has moved</h3>
    <p>
      Receipts and payment methods now live in the Gold tab of your profile
      settings, right next to your gear list.
    </p>
  </div>
</div>
```

## Astro

`import { Callout, CalloutActions, CalloutContent, CalloutIcon } from "opui-css/astro"`

- `Callout` named slots: `close-icon`. Fill one with `slot="close-icon"` on a child.

### Example: Variants

```astro
---
import { Callout, CalloutContent } from "opui-css/astro"
---

<Callout>
  <CalloutContent>
    <h3>Scheduled maintenance</h3>
    <p>
      Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we restring
      the servers.
    </p>
  </CalloutContent>
</Callout>
<Callout variant="outlined">
  <CalloutContent>
    <h3>Bassbook Gold has moved</h3>
    <p>
      Receipts and payment methods now live in the Gold tab of your profile
      settings, right next to your gear list.
    </p>
  </CalloutContent>
</Callout>
```

## Nunjucks

`{% from "opui/index.njk" import Callout, CalloutActions, CalloutContent, CalloutIcon %}`

- `Callout` named slots: `slots.closeIcon`. Pass a string, or markup captured with `{% set %}`.

### Example: Variants

```njk
{% from "opui/index.njk" import Callout, CalloutContent %}

{% call Callout() %}
  {% call CalloutContent() %}
    <h3>Scheduled maintenance</h3>
    <p>
      Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we restring
      the servers.
    </p>
  {% endcall %}
{% endcall %}
{% call Callout({ variant: "outlined" }) %}
  {% call CalloutContent() %}
    <h3>Bassbook Gold has moved</h3>
    <p>
      Receipts and payment methods now live in the Gold tab of your profile
      settings, right next to your gear list.
    </p>
  {% endcall %}
{% endcall %}
```

## React

`import { Callout, CalloutActions, CalloutContent, CalloutIcon } from "opui-css/react"`

- `Callout` slot props (`ReactNode`): `children` and `closeIcon`.
- Client components (`"use client"`): `Callout`.

### Example: Variants

```tsx
import { Callout, CalloutContent } from "opui-css/react"

export default function Variants() {
  return (
    <>
      <Callout>
        <CalloutContent>
          <h3>Scheduled maintenance</h3>
          <p>
            Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we
            restring the servers.
          </p>
        </CalloutContent>
      </Callout>
      <Callout variant="outlined">
        <CalloutContent>
          <h3>Bassbook Gold has moved</h3>
          <p>
            Receipts and payment methods now live in the Gold tab of your
            profile settings, right next to your gear list.
          </p>
        </CalloutContent>
      </Callout>
    </>
  )
}
```

## Solid

`import { Callout, CalloutActions, CalloutContent, CalloutIcon } from "opui-css/solid"`

- `Callout` slot props (`JSX.Element`): `children` and `closeIcon`.

### Example: Variants

```tsx
/** @jsxImportSource @solidjs/web */
import { Callout, CalloutContent } from "opui-css/solid"

export default function Variants() {
  return (
    <>
      <Callout>
        <CalloutContent>
          <h3>Scheduled maintenance</h3>
          <p>
            Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we
            restring the servers.
          </p>
        </CalloutContent>
      </Callout>
      <Callout variant="outlined">
        <CalloutContent>
          <h3>Bassbook Gold has moved</h3>
          <p>
            Receipts and payment methods now live in the Gold tab of your
            profile settings, right next to your gear list.
          </p>
        </CalloutContent>
      </Callout>
    </>
  )
}
```

## Svelte

`import { Callout, CalloutActions, CalloutContent, CalloutIcon } from "opui-css/svelte"`

- `Callout` slot snippets: `children` and `closeIcon`.

### Example: Variants

```svelte
<script lang="ts">
  import { Callout, CalloutContent } from "opui-css/svelte"
</script>

<Callout>
  <CalloutContent>
    <h3>Scheduled maintenance</h3>
    <p>
      Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we restring
      the servers.
    </p>
  </CalloutContent>
</Callout>
<Callout variant="outlined">
  <CalloutContent>
    <h3>Bassbook Gold has moved</h3>
    <p>
      Receipts and payment methods now live in the Gold tab of your profile
      settings, right next to your gear list.
    </p>
  </CalloutContent>
</Callout>
```

## Vue

`import { Callout, CalloutActions, CalloutContent, CalloutIcon } from "opui-css/vue"`

- `Callout` named slots: `close-icon`. Fill one with `<template #close-icon>`.

### Example: Variants

```vue
<script setup lang="ts">
import { Callout, CalloutContent } from "opui-css/vue"
</script>

<template>
  <Callout>
    <CalloutContent>
      <h3>Scheduled maintenance</h3>
      <p>
        Bassbook is read-only on Sunday from 02:00 to 04:00 UTC while we
        restring the servers.
      </p>
    </CalloutContent>
  </Callout>
  <Callout variant="outlined">
    <CalloutContent>
      <h3>Bassbook Gold has moved</h3>
      <p>
        Receipts and payment methods now live in the Gold tab of your profile
        settings, right next to your gear list.
      </p>
    </CalloutContent>
  </Callout>
</template>
```
