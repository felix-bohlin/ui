# Toast

Short messages that confirm an action and dismiss themselves.

- CSS: `opui-css/css/components/toaster.css`, `opui-css/css/components/button.css` and `opui-css/css/components/callout.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/toast.md), [Astro](https://opui.dev/astro/components/toast.md), [Nunjucks](https://opui.dev/nunjucks/components/toast.md), [React](https://opui.dev/react/components/toast.md), [Solid](https://opui.dev/solid/components/toast.md), [Svelte](https://opui.dev/svelte/components/toast.md), [Vue](https://opui.dev/vue/components/toast.md).

## Toaster

### Parts

- `opui-toaster.ui-toaster` (root): The `<opui-toaster>` custom element, a `role="region"` landmark with `display: contents`. A button with `commandfor` and `command="--toast"` shows a toast with its `data-toast` text and `data-toast-severity`, and `toast(message, { action, duration, severity })` or `toast.success(message)` does it from a script, where `action` takes a `label` and an `onClick`, and `toaster` takes the id or the element of the toaster to show it in. While it has `data-hydrating`, which the React, Solid, Svelte and Vue components render until they hydrate, `--toast` buttons, Close and Esc do nothing.
- `<ol popover="manual">`: The stack of toasts, a manual popover at the block end and the inline end of the viewport unless `side` and `align` move it. It opens with the first toast and closes after the last.
- `<li>`: A toast, a `Callout` with the severity class, its icon (an empty `svg` that `--_icon-image` masks), the message in `.ui-content`, an action `Button` when it has an `action`, and a close `Button`. The element adds it, and on dismiss makes it `inert`, fades it out and closes its gap before it removes it.
- `<div role="status">`: The polite live region that announces each toast but a critical one, visually hidden with `.ui-sr-only` and outside the popover, so it's always in the page.
- `<div role="alert">`: The assertive live region that announces a critical toast at once, visually hidden like the status region. Without it, critical toasts go to the status region.

### Props and modifiers

- `@dismiss` (Vue): `(event: Event) => void`. Called as each toast goes: when its time runs out, on Close or Esc, when the limit dismisses it, or on `dismiss()`. `event.target` is the toast's `<li>`.
- `align`: `"center"` (`.ui-align-center`), `"end"` (default), `"start"` (`.ui-align-start`). Where the toasts sit along their side of the viewport.
- `aria-label` (HTML, Nunjucks and Vue): `string`, `[aria-label]`. The accessible name of the toaster's region. Give it one, or `aria-labelledby`.
- `aria-label` (Astro, React, Solid and Svelte): `string`. The accessible name of the toaster's region. The types require it, or `aria-labelledby`.
- `aria-labelledby`: `string`. The id of the element that names the toaster's region, instead of `aria-label`.
- `clickThrough`: `boolean`, `.ui-click-through`. Lets clicks and taps through the toasts to what's under them, except on their buttons. The pointer then pauses the toasts only over a button.
- `closeLabel`: `string`, `[close-label]`, default `"Close"`. The accessible name of the close button of each toast.
- `duration`: `number`, `[duration]`, default `5000`. How long a toast stays, in milliseconds, while the pointer and focus are elsewhere. A toast with an action stays twice as long, and `Infinity` keeps a toast until it's closed.
- `id`: `string`. The id the buttons point at with `commandfor`. Required.
- `limit`: `number`, `[limit]`, default `3`. The most toasts shown at once. Past it, the oldest is dismissed, unless it holds focus.
- `ondismiss` (Svelte): `(event: Event) => void`. Called as each toast goes: when its time runs out, on Close or Esc, when the limit dismisses it, or on `dismiss()`. `event.target` is the toast's `<li>`.
- `onDismiss` (React and Solid): `(event: Event) => void`. Called as each toast goes: when its time runs out, on Close or Esc, when the limit dismisses it, or on `dismiss()`. `event.target` is the toast's `<li>`.
- `side`: `"block-end"` (default), `"block-start"` (`.ui-block-start`). The side of the viewport the toasts sit on.

### Element

- `<opui-toaster>`, defined by `opui-css/elements/toaster.js`:
  - `alert`: The `<div role="alert">` that announces critical toasts, or `null`. Read-only.
  - `dismiss` event: Fires on a toast's `<li>` as it goes: when its time runs out, on Close or Esc, when the limit dismisses it, or on `dismiss()`. It bubbles to the toaster that holds the toast then, the page's once its dialog has closed.
  - `dismiss(toast)`: Dismisses a toast: makes it `inert`, moves focus that was in it to the next toast, fires `dismiss` on it, fades it out and removes it. Returns a promise that resolves once it's gone.
  - `list`: The `<ol>` that holds the toasts, or `null`. Read-only.
  - `show(message, options)`: Shows a toast and announces it, with the `action`, `duration` and `severity` options of `toast()`. Returns the toast's `<li>`, or `null` without a list.
  - `status`: The `<div role="status">` that announces the other toasts, or `null`. Read-only.

### Notes

- HTML: Put an `<ol popover="manual">`, a `<div class="ui-sr-only" role="status">` and a `<div class="ui-sr-only" role="alert">` in `<opui-toaster class="ui-toaster" role="region">` with an id and an `aria-label`, and import `opui-css/elements/toaster.js`.
- Astro: Attributes that aren't props go to the root `<opui-toaster>`. The component loads `opui-css/elements/toaster.js`, which exports `toast()` for a client script. Listen for `dismiss` in a client script.
- Nunjucks: Attributes that aren't props go to the root `<opui-toaster>`. Load `opui-css/elements/toaster.js` on the page: it shows the toasts and exports `toast()` for a client script. Listen for `dismiss` in a client script.
- React: Attributes that aren't props go to the root `<opui-toaster>`. Toasts show once `opui-css/elements/toaster.js` runs, which the component loads once it mounts and `toast()` brings with your code. `opui-css/react` exports `toast()` next to `Toaster`.
- Solid: Attributes that aren't props go to the root `<opui-toaster>`. Toasts show as soon as the component's code loads, which imports `opui-css/elements/toaster.js`. `opui-css/solid` exports `toast()` next to `Toaster`.
- Svelte: Attributes that aren't props go to the root `<opui-toaster>`. Toasts show as soon as the component's code loads, which imports `opui-css/elements/toaster.js`. `opui-css/svelte` exports `toast()` next to `Toaster`.
- Vue: Attributes that aren't props go to the root `<opui-toaster>`. Toasts show as soon as the component's code loads, which imports `opui-css/elements/toaster.js`. `opui-css/vue` exports `toast()` next to `Toaster`.

## Accessibility

- Put the toaster near the content it confirms, or at the end of the page.
- Give a modal [Dialog](https://opui.dev/html/components/dialog.md) or [Drawer](https://opui.dev/html/components/drawer.md) that shows toasts a [toaster of its own](https://opui.dev/html/components/toast.md#in-a-dialog), since the page behind it is inert. `toast()` uses it while the dialog is open.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the action and close buttons of the toasts, where the toaster sits in the page. While focus is in a toast, the toasts stay. |
| `Enter`, `Space` | On a button with `command="--toast"`, shows its toast. On an action button, runs the action and dismisses the toast. On a close button, dismisses the toast and moves focus like Esc. |
| `Esc` | Dismisses the toast that has focus. Focus moves to the next toast, or back to where it was before the toasts once the last one is gone. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### toaster.css

- `--_ease`: Easing of a toast fading and sliding in. Default: `--ui-ease-enter`.
- `--_gap`: Space between stacked toasts. Default: `--ui-space-2`.
- `--_inset`: Distance of the stack from the edges of the viewport. Default: `--ui-space-5`.
- `--_inset-block`: Distance of the stack from the top or bottom edge. Raise it to clear a bottom navigation bar. Default: `--_inset`.
- `--_inset-inline`: Distance of the stack from the side edges. The stack's width leaves it on both sides. Default: `--_inset`.
- `--_max-inline-size`: Maximum width of a toast. Default: `--ui-toast-max-inline-size`, then `24rem`.
- `--_motion`: Motion multiplier, `0` with reduced motion. Default: `--ui-motion`.

Outputs: `--_accent`, `--_accent-text`, `--_bg-color`, `--_border-color`, `--_duration`, `--_font-size`, `--_icon-text-color`, `--_padding`, `--_radius`, `--_shadow` and `--_text-color`.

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

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-accent-filled`, `--ui-button-active-shadow`, `--ui-button-active-translate`, `--ui-button-edge`, `--ui-button-focus`, `--ui-button-font-weight`, `--ui-button-hover`, `--ui-button-hover-shadow`, `--ui-button-hover-translate`, `--ui-button-icon-padding-inline`, `--ui-button-on-accent`, `--ui-button-on-accent-filled`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline`, `--ui-button-padding-inline-large`, `--ui-button-padding-inline-small`, `--ui-button-padding-inline-x-small`, `--ui-button-radius`, `--ui-button-selected-bg-color`, `--ui-button-selected-text-color`, `--ui-button-shadow`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-button-text-padding-inline`, `--ui-callout-bg-color`, `--ui-callout-border-width`, `--ui-callout-content-gap`, `--ui-callout-font-size`, `--ui-callout-gap`, `--ui-callout-icon-size`, `--ui-callout-padding`, `--ui-callout-padding-block`, `--ui-callout-padding-inline`, `--ui-callout-radius`, `--ui-callout-title-font-size`, `--ui-callout-title-font-weight`, `--ui-card-padding`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-on-accent`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-critical`, `--ui-critical-fill`, `--ui-critical-text`, `--ui-description-text-color`, `--ui-duration`, `--ui-duration-fast`, `--ui-duration-shape`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-ease-shape`, `--ui-field-border-color`, `--ui-focus-border-color`, `--ui-focus-highlight`, `--ui-focus-ring-offset`, `--ui-focus-ring-width`, `--ui-font-family-code`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-font-weight-label`, `--ui-icon-close`, `--ui-icon-critical`, `--ui-icon-info`, `--ui-icon-size`, `--ui-icon-success`, `--ui-icon-warning`, `--ui-line-height-tight`, `--ui-motion`, `--ui-on-fill`, `--ui-on-focus-highlight`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-palette-accent`, `--ui-palette-border`, `--ui-palette-fill`, `--ui-palette-on-strong`, `--ui-palette-on-tonal`, `--ui-palette-strong`, `--ui-palette-tonal`, `--ui-palette-tonal-subtle`, `--ui-primary`, `--ui-primary-text`, `--ui-primary-tonal`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-safe-area-inset-block-end`, `--ui-safe-area-inset-block-start`, `--ui-safe-area-inset-inline-end`, `--ui-safe-area-inset-inline-start`, `--ui-shadow-control`, `--ui-shadow-overlay`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-state-active-alpha-accent`, `--ui-state-active-alpha-dark`, `--ui-state-active-alpha-light`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-text-disabled`, `--ui-text-strong`, `--ui-toast-bg-color`, `--ui-toast-font-size`, `--ui-toast-gap`, `--ui-toast-max-inline-size`, `--ui-toast-padding-block`, `--ui-toast-padding-inline`, `--ui-toast-radius`, `--ui-toast-shadow` and `--ui-toast-text-color`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<button
  class="ui-button ui-filled"
  type="button"
  command="--toast"
  commandfor="toast-basics-1"
  data-toast="Changes saved"
  data-toast-severity="success"
>
  Save changes
</button>
<opui-toaster
  id="toast-basics-1"
  role="region"
  aria-label="Notifications"
  class="ui-toaster"
>
  <ol popover="manual"></ol>
  <div class="ui-sr-only" role="status"></div>
  <div class="ui-sr-only" role="alert"></div>
</opui-toaster>

<script type="module">
  import "opui-css/elements/toaster.js"
</script>
```

## Astro

`import { Toaster } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Button, Toaster } from "opui-css/astro"
---

<Button
  command="--toast"
  commandfor="toast-basics-1"
  data-toast="Changes saved"
  data-toast-severity="success"
  variant="filled"
  >Save changes</Button
>
<Toaster aria-label="Notifications" id="toast-basics-1" />
```

## Nunjucks

`{% from "opui/index.njk" import Toaster %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Toaster %}

{% call Button({
  command: "--toast",
  commandfor: "toast-basics-1",
  "data-toast": "Changes saved",
  "data-toast-severity": "success",
  variant: "filled"
}) %}Save changes{% endcall %}
{{ Toaster({ "aria-label": "Notifications", id: "toast-basics-1" }) }}

<script type="module">
  import "opui-css/elements/toaster.js"
</script>
```

## React

`import { Toaster } from "opui-css/react"`

- Client components (`"use client"`): `Toaster`.

### Example: Basics

```tsx
import { Button, Toaster } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Button
        command="--toast"
        commandfor="toast-basics-1"
        data-toast="Changes saved"
        data-toast-severity="success"
        variant="filled"
      >
        Save changes
      </Button>
      <Toaster aria-label="Notifications" id="toast-basics-1" />
    </>
  )
}
```

## Solid

`import { Toaster } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Toaster } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Button
        command="--toast"
        commandfor="toast-basics-1"
        data-toast="Changes saved"
        data-toast-severity="success"
        variant="filled"
      >
        Save changes
      </Button>
      <Toaster aria-label="Notifications" id="toast-basics-1" />
    </>
  )
}
```

## Svelte

`import { Toaster } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Toaster } from "opui-css/svelte"
</script>

<Button
  command="--toast"
  commandfor="toast-basics-1"
  data-toast="Changes saved"
  data-toast-severity="success"
  variant="filled">Save changes</Button
>
<Toaster aria-label="Notifications" id="toast-basics-1" />
```

## Vue

`import { Toaster } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Toaster } from "opui-css/vue"
</script>

<template>
  <Button
    command="--toast"
    commandfor="toast-basics-1"
    data-toast="Changes saved"
    data-toast-severity="success"
    variant="filled"
    >Save changes</Button
  >
  <Toaster aria-label="Notifications" id="toast-basics-1" />
</template>
```
