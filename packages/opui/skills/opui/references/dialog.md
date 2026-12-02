# Dialog

A window over the page for a question or a short task, modal or not.

- CSS: `opui-css/css/components/dialog.css` and `opui-css/css/components/card.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/dialog.md), [Astro](https://opui.dev/astro/components/dialog.md), [Nunjucks](https://opui.dev/nunjucks/components/dialog.md), [React](https://opui.dev/react/components/dialog.md), [Solid](https://opui.dev/solid/components/dialog.md), [Svelte](https://opui.dev/svelte/components/dialog.md), [Vue](https://opui.dev/vue/components/dialog.md).

## Dialog

### Parts

- `dialog.ui-dialog` (root): Container element.
- `.ui-header` (`DialogHeader`): The header, a row for the title and anything next to it, with an optional close button.
- `<h2>` (`DialogTitle`): The title. Names the dialog through `aria-labelledby`.
- `.ui-content` (`DialogContent`): The scrollable content.
- `.ui-footer` (`DialogFooter`): The footer, a row at the end.

### Props and modifiers

- `closedby`: `"any" | "closerequest" | "none"`, `[closedby]`. How the dialog can be closed. Without it, a modal dialog acts like `closerequest` and a non-modal one like `none`. `any` also closes it on a click outside.

### Slots

- `default`: The dialog parts, and any other content.

### Notes

- HTML: Add `.ui-elevated` to the root for the raised surface.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Attributes that aren't props go to the `<dialog>`, like `id`, which also starts the generated title id: `x-title` for `id="x"`. Without `aria-label` or `aria-labelledby`, the `DialogTitle` names the dialog. A dialog without a `DialogTitle` needs an `aria-label`. An `id` on `DialogTitle` only applies when the dialog has `aria-label` or `aria-labelledby`.

## DialogHeader

### Parts

- `.ui-header` (root): Container element.
- `<button>` (prop `closeButton`, prop `closeLabel`, slot `close-icon`): Closes the dialog, with `closeButton`. Renders a close icon by default, or the `svg` in `close-icon`.

### Props and modifiers

- `closeButton`: `boolean`. Adds a close button at the end of the title row, which closes its `Dialog` through the dialog's `id`, or the `<dialog>` that `commandfor` names.
- `closeLabel`: `string`, default `"Close"`. The accessible name of the close button. The types take it only with `closeButton`.
- `commandfor`: `string`. The id of the dialog the close button closes with the `close` command. Without it, the button closes its `Dialog`. Outside a `Dialog`, set it to the id of the `<dialog>` to close, or a dev warning says it is missing.

### Slots

- `default`: The `DialogTitle`, and any other content before the close button.

## DialogFooter

### Parts

- `.ui-footer` (root): A row at the end, for buttons, text or anything else.
- `.ui-footer > .ui-actions`: Groups buttons. Moves to the end when other content comes first.

### Props and modifiers

- `align`: `"end"` (default), `"start"` (`.ui-align-start`). Alignment for the footer content.

### Slots

- `default`: The footer content, such as buttons.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### dialog.css

- `--_elevated-bg-color`: Background of an elevated dialog. `card.css` declares it as `--ui-surface-raised`, and the dialog sets it to `--ui-dialog-bg-color`, which falls back to `--ui-surface-overlay`, then to it, like `Drawer` and `Menu`.
- `--_elevated-bg-image`: Image over the background of an elevated dialog: `--ui-surface-overlay-image`, which falls back to `--ui-surface-raised-image`.
- `--_elevated-shadow`: Shadow of the dialog. `card.css` declares it for `.ui-elevated` surfaces, and the dialog sets it to `--ui-dialog-shadow`, which falls back to `--ui-shadow-overlay`, like `Drawer` and `Menu`.
- `--_gap`: Gap between the header, content and footer. `card.css` declares it, and the dialog sets it to `--ui-dialog-gap`, which falls back to `--ui-card-gap`, then `--ui-space-4`.
- `--_max-inline-size`: Maximum width, capped to fit the viewport. `--ui-dialog-max-inline-size`, or `60ch` when a theme leaves it unset.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off.
- `--_padding`: Padding of the header, content and footer. `card.css` declares it, and the dialog sets it to `--ui-dialog-padding`, which falls back to `--ui-card-padding`, then `--ui-space-4`.

Outputs: `--_duration` and `--_ease`.

### card.css

- `--_actions-padding-inline`: Inline padding of `.ui-actions`. Defaults to `--_padding`. The actions pass it on as `--ui-card-padding`, so a text button at either end keeps its focus ring inside the card.
- `--_backdrop-bg-color`: Backdrop color of a dialog or drawer. Defaults to `--ui-backdrop-bg-color`.
- `--_backdrop-blur`: Backdrop filter of a dialog or drawer. Defaults to a `--ui-backdrop-blur` blur.
- `--_ease`: Easing of the card link border transition, the focus ring animation and the accordion transitions. Defaults to `--ui-ease`.
- `--_elevated-bg-color`: Background of `.ui-elevated`. Defaults to `--ui-surface-raised`.
- `--_elevated-bg-image`: Image over the background of `.ui-elevated`. Defaults to `--ui-surface-raised-image`, or none.
- `--_elevated-shadow`: Shadow of `.ui-elevated`. Defaults to `--ui-shadow-elevated`.
- `--_footer-gap`: Gap between the items in a dialog's or drawer's `.ui-footer` and between the buttons in its `.ui-actions`. `--ui-dialog-footer-gap`, or `--ui-space-2` when a theme leaves it unset.
- `--_gap`: Gap between the parts. `--ui-card-gap`, or `--ui-space-4` when a theme leaves it unset, and `--ui-space-2` in `.ui-dense`. The part after an image subtracts it from its padding.
- `--_media-inline-size`: Width of the image when it sits at the start of the card, and the start margin of the parts next to it. Defaults to `40%` of the card.
- `--_motion`: Motion multiplier for the card link border transition, the focus ring animation and the accordion transitions. `0` turns them off.
- `--_outlined-border-color`: Border color of `.ui-outlined`. Defaults to `--ui-border-color`, and on a card to `--ui-card-border-color` when a theme sets it.
- `--_padding`: Padding of the header, content and actions. `--ui-card-padding`, or `--ui-space-4` when a theme leaves it unset. In an accordion it sets `--_padding-inline`, `--_summary-padding-block` and the block end of `--_content-padding-block`.
- `--_scroll-shadow`: Shadow at the edges of a dialog's or drawer's `.ui-content` when it scrolls. Defaults to `--ui-shadow-scroll`.
- `--_surface-bg-color`: Background of default and `.ui-outlined` cards, and border color of `.ui-tonal` and `.ui-elevated` unless a theme sets `--ui-border-color-raised`. Defaults to `--ui-surface`.
- `--_title-font-size`: Font size of a dialog's or drawer's title, a heading in `.ui-header`. `--ui-dialog-title-font-size` (a drawer reads `--ui-drawer-title-font-size` first), or `--ui-font-size-h4` when a theme leaves it unset.
- `--_tonal-bg-color`: Background of `.ui-tonal`. Defaults to `--ui-surface-tonal`.

Outputs: `--_bg-color`, `--_bg-image`, `--_border-color`, `--_border-width`, `--_content-anchor`, `--_duration`, `--_orientation` and `--_shadow`.

## Theme tokens

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-description-text-color`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-dialog-bg-color`, `--ui-dialog-content-font-size`, `--ui-dialog-content-text-color`, `--ui-dialog-divider-border-width`, `--ui-dialog-footer-gap`, `--ui-dialog-footer-padding-block`, `--ui-dialog-gap`, `--ui-dialog-margin-block-start`, `--ui-dialog-max-inline-size`, `--ui-dialog-padding`, `--ui-dialog-radius`, `--ui-dialog-shadow`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-duration-slow`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-letter-spacing-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-overlay`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-space-7`, `--ui-surface`, `--ui-surface-overlay`, `--ui-surface-overlay-image`, `--ui-surface-raised`, `--ui-surface-raised-image`, `--ui-surface-tonal`, `--ui-text` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<button
  class="ui-button ui-outlined"
  type="button"
  command="show-modal"
  commandfor="dialog-basics-1"
>
  Open dialog
</button>

<dialog
  aria-labelledby="dialog-basics-1-title"
  class="ui-dialog ui-elevated"
  id="dialog-basics-1"
>
  <div class="ui-header">
    <h2 id="dialog-basics-1-title">Newsletter</h2>
    <p>Sent by the product team.</p>
    <button
      class="ui-button ui-round ui-small"
      type="button"
      aria-label="Close"
      command="close"
      commandfor="dialog-basics-1"
    >
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="32"
        height="32"
        viewBox="0 0 32 32"
      ></svg>
    </button>
  </div>
  <div class="ui-content">
    <p>
      Get a short email when we ship something new. No more than once a month.
    </p>
  </div>
  <div class="ui-footer">
    <button
      class="ui-button"
      type="button"
      command="close"
      commandfor="dialog-basics-1"
    >
      Not now
    </button>
    <button
      class="ui-button ui-filled"
      type="button"
      command="close"
      commandfor="dialog-basics-1"
    >
      Subscribe
    </button>
  </div>
</dialog>
```

## Astro

`import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "opui-css/astro"`

- `DialogHeader` named slots: `close-icon`. Fill one with `slot="close-icon"` on a child.

### Example: Basics

```astro
---
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "opui-css/astro"
---

<Button command="show-modal" commandfor="dialog-basics-1" variant="outlined">
  Open dialog
</Button>

<Dialog id="dialog-basics-1">
  <DialogHeader closeButton closeLabel="Close">
    <DialogTitle>Newsletter</DialogTitle>
    <p>Sent by the product team.</p>
  </DialogHeader>
  <DialogContent>
    <p>
      Get a short email when we ship something new. No more than once a month.
    </p>
  </DialogContent>
  <DialogFooter>
    <Button command="close" commandfor="dialog-basics-1"> Not now </Button>
    <Button command="close" commandfor="dialog-basics-1" variant="filled">
      Subscribe
    </Button>
  </DialogFooter>
</Dialog>
```

## Nunjucks

`{% from "opui/index.njk" import Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle %}`

- `DialogHeader` named slots: `slots.closeIcon`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
%}

{% call Button({
  command: "show-modal",
  commandfor: "dialog-basics-1",
  variant: "outlined"
}) %}
  Open dialog
{% endcall %}

{% call Dialog({ id: "dialog-basics-1" }) %}
  {% call DialogHeader({ closeButton: true, closeLabel: "Close" }) %}
    {% call DialogTitle() %}Newsletter{% endcall %}
    <p>Sent by the product team.</p>
  {% endcall %}
  {% call DialogContent() %}
    <p>
      Get a short email when we ship something new. No more than once a month.
    </p>
  {% endcall %}
  {% call DialogFooter() %}
    {% call Button({ command: "close", commandfor: "dialog-basics-1" }) %} Not now {% endcall %}
    {% call Button({
      command: "close",
      commandfor: "dialog-basics-1",
      variant: "filled"
    }) %}
      Subscribe
    {% endcall %}
  {% endcall %}
{% endcall %}
```

## React

`import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "opui-css/react"`

- `DialogHeader` slot props (`ReactNode`): `children` and `closeIcon`.
- Client components (`"use client"`): `Dialog` and `DialogHeader`.

### Example: Basics

```tsx
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Button
        command="show-modal"
        commandfor="dialog-basics-1"
        variant="outlined"
      >
        Open dialog
      </Button>

      <Dialog id="dialog-basics-1">
        <DialogHeader closeButton closeLabel="Close">
          <DialogTitle>Newsletter</DialogTitle>
          <p>Sent by the product team.</p>
        </DialogHeader>
        <DialogContent>
          <p>
            Get a short email when we ship something new. No more than once a
            month.
          </p>
        </DialogContent>
        <DialogFooter>
          <Button command="close" commandfor="dialog-basics-1">
            Not now
          </Button>
          <Button command="close" commandfor="dialog-basics-1" variant="filled">
            Subscribe
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  )
}
```

## Solid

`import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "opui-css/solid"`

- `DialogHeader` slot props (`JSX.Element`): `children` and `closeIcon`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Button
        command="show-modal"
        commandfor="dialog-basics-1"
        variant="outlined"
      >
        Open dialog
      </Button>

      <Dialog id="dialog-basics-1">
        <DialogHeader closeButton closeLabel="Close">
          <DialogTitle>Newsletter</DialogTitle>
          <p>Sent by the product team.</p>
        </DialogHeader>
        <DialogContent>
          <p>
            Get a short email when we ship something new. No more than once a
            month.
          </p>
        </DialogContent>
        <DialogFooter>
          <Button command="close" commandfor="dialog-basics-1">
            Not now
          </Button>
          <Button command="close" commandfor="dialog-basics-1" variant="filled">
            Subscribe
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  )
}
```

## Svelte

`import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "opui-css/svelte"`

- `DialogHeader` slot snippets: `children` and `closeIcon`.

### Example: Basics

```svelte
<script lang="ts">
  import {
    Button,
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
  } from "opui-css/svelte"
</script>

<Button command="show-modal" commandfor="dialog-basics-1" variant="outlined">
  Open dialog
</Button>

<Dialog id="dialog-basics-1">
  <DialogHeader closeButton closeLabel="Close">
    <DialogTitle>Newsletter</DialogTitle>
    <p>Sent by the product team.</p>
  </DialogHeader>
  <DialogContent>
    <p>
      Get a short email when we ship something new. No more than once a month.
    </p>
  </DialogContent>
  <DialogFooter>
    <Button command="close" commandfor="dialog-basics-1">Not now</Button>
    <Button command="close" commandfor="dialog-basics-1" variant="filled">
      Subscribe
    </Button>
  </DialogFooter>
</Dialog>
```

## Vue

`import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "opui-css/vue"`

- `DialogHeader` named slots: `close-icon`. Fill one with `<template #close-icon>`.

### Example: Basics

```vue
<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "opui-css/vue"
</script>

<template>
  <Button command="show-modal" commandfor="dialog-basics-1" variant="outlined">
    Open dialog
  </Button>

  <Dialog id="dialog-basics-1">
    <DialogHeader closeButton closeLabel="Close">
      <DialogTitle>Newsletter</DialogTitle>
      <p>Sent by the product team.</p>
    </DialogHeader>
    <DialogContent>
      <p>
        Get a short email when we ship something new. No more than once a month.
      </p>
    </DialogContent>
    <DialogFooter>
      <Button command="close" commandfor="dialog-basics-1"> Not now </Button>
      <Button command="close" commandfor="dialog-basics-1" variant="filled">
        Subscribe
      </Button>
    </DialogFooter>
  </Dialog>
</template>
```
