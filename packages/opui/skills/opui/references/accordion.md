# Accordion

A summary that opens to show more content, on its own or in a group.

- CSS: `opui-css/css/components/accordion.css` and `opui-css/css/components/card.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/accordion.md), [Astro](https://opui.dev/astro/components/accordion.md), [Nunjucks](https://opui.dev/nunjucks/components/accordion.md), [React](https://opui.dev/react/components/accordion.md), [Solid](https://opui.dev/solid/components/accordion.md), [Svelte](https://opui.dev/svelte/components/accordion.md), [Vue](https://opui.dev/vue/components/accordion.md).

## Accordion

### Parts

- `details.ui-accordion` (root): Container element.
- `<summary>` (`AccordionSummary`): The always visible header.
- `<svg class="ui-marker">`: The marker. Outside HTML, `AccordionSummary` renders a chevron by default. Only `.ui-marker` animates.
- `.ui-content` (`AccordionContent`): The collapsible content.
- `.ui-actions` (`AccordionActions`): A group of actions, such as buttons.

### Props and modifiers

- `markerAnimation`: `"flip"` (`.ui-marker-animation-flip`), `"rotate"` (default), `"turn"` (`.ui-marker-animation-turn`). How the marker animates when the accordion opens. `rotate` turns it upside down, `flip` mirrors it, and `turn` turns it a quarter turn, for a marker that points to the inline end and then points down when open. The default chevron points down, so `turn` needs a custom marker.
- `name`: `string`, `[name]`. Groups accordions so only one of them can be open at a time.
- `open`: `boolean`, `[open]`. Whether the accordion is open.
- `variant`: `"elevated"` (`.ui-elevated`), `"outlined"` (`.ui-outlined`), `"plain"` (default), `"tonal"` (`.ui-tonal`), `"transparent"` (`.ui-transparent`). The variant to use. The default `plain` accordion has the page surface and no border, like a Card. `transparent` has no surface or border, and no inline padding.

### Slots

- `default`: The accordion parts.

Model: `open` (`boolean`), whether the accordion is open. Astro, Nunjucks, React and Solid `open`, Svelte `bind:open`.

### Notes

- HTML: To group accordions, wrap them in a `.ui-card[role="group"]` with an `aria-label`. A variant on the group styles every accordion in it.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Build it from `AccordionSummary`, `AccordionContent` and `AccordionActions`. To group accordions, wrap them in a `<Card role="group">` with an `aria-label`. Its `variant` styles every accordion in it.

## AccordionSummary

### Parts

- `<summary>` (root): The always visible header.
- `<svg class="ui-marker">` (slot `marker`): The marker. Renders a chevron by default. Only `.ui-marker` animates.

### Slots

- `default`: The summary text.

## AccordionActions

### Parts

- `.ui-actions` (root): A group of actions, such as buttons.

### Props and modifiers

- `align`: `"end"` (default), `"start"` (`.ui-align-start`). Alignment for the actions.

### Slots

- `default`: The actions, such as buttons.

## Accessibility

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the next summary, or into the content of an open accordion. The content of a closed accordion is skipped. |
| `Enter`, `Space` | Opens or closes the accordion. In accordions that share a `name`, opening one closes the others. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### accordion.css

- `--_actions-gap`: Space between the buttons in `.ui-actions`. Default: `--ui-space-1`.
- `--_actions-margin-block-start`: Space above `.ui-actions`. Default: `0`.
- `--_actions-padding-block-end`: Bottom padding of `.ui-actions`. Default: `--_summary-padding-block`.
- `--_actions-padding-inline`: Inline padding of `.ui-actions`, at least the focus ring's space. Default: `max(var(--_content-padding-inline), var(--ui-focus-ring-offset) + var(--ui-focus-ring-width))`.
- `--_content-padding-block`: Block padding of `.ui-content`. Default: `var(--ui-space-2) var(--_padding)`.
- `--_content-padding-inline`: Inline padding of `.ui-content`. Default: `--_padding-inline`.
- `--_divider-border-color`: Color of the border between items in a group. Default: `--ui-border-color`.
- `--_focus-ring-offset`: Offset of the `summary` focus ring. Inside the summary, except in `.ui-transparent`.
- `--_group-radius`: Corner radius of the first and last item in a group. Default: `--ui-radius`.
- `--_item-padding-inline`: Inline padding of the items in a group. `0` when the card is `.ui-transparent`. Default: `--_padding`.
- `--_item-summary-bg-color`: Background of the item `summary` in a group. `transparent` when the card is `.ui-transparent`. Default: `--ui-accordion-summary-bg-color`, then `transparent`.
- `--_item-summary-padding-inline`: Inline padding of the item `summary` in a group. Default: `--_item-padding-inline`.
- `--_item-summary-text-color`: Text color of the item `summary` in a group. `currentColor` when the card is `.ui-transparent`. Default: `--ui-accordion-summary-text-color`, then `currentColor`.
- `--_margin-inline`: The inline margin. `0`, except in `.ui-transparent` outside a group.
- `--_padding`: Padding of `summary`, `.ui-content` and `.ui-actions`. Default: `--ui-accordion-padding`, then `--ui-card-padding`, then `--ui-space-4`.
- `--_padding-inline`: Inline padding of `summary`, `.ui-content` and `.ui-actions`. `0` in `.ui-transparent`.
- `--_radius`: The corner radius, also of the `summary` focus ring. Default: `--ui-radius`.
- `--_summary-bg-color`: Background of `summary`. `--ui-accordion-summary-bg-color`, else `transparent`, except in `.ui-transparent`.
- `--_summary-padding-block`: Block padding of `summary`. Default: `--ui-accordion-summary-padding-block`, then `--_padding`.
- `--_summary-padding-inline`: Inline padding of `summary`. Default: `--_padding-inline`.
- `--_summary-text-color`: Text color of `summary`. `--ui-accordion-summary-text-color`, else `currentColor`, except in `.ui-transparent`.

Outputs: `--_bg-color`, `--_border-color`, `--_border-width`, `--_overflow` and `--_shadow`.

### card.css

- `--_actions-padding-inline`: Inline padding of `.ui-actions`. The actions pass it on as `--ui-card-padding`, so a text button at either end keeps its focus ring inside the card. Default: `--_padding`.
- `--_backdrop-bg-color`: Backdrop color of a dialog or drawer. Default: `--ui-backdrop-bg-color`.
- `--_backdrop-blur`: Backdrop filter of a dialog or drawer. Default: `blur(var(--ui-backdrop-blur))`.
- `--_ease`: Easing of the card link border transition, the focus ring animation and the accordion transitions. Default: `--ui-ease`.
- `--_elevated-bg-color`: Background of `.ui-elevated`. Default: `--ui-surface-raised`.
- `--_elevated-bg-image`: Image over the background of `.ui-elevated`. Default: `--ui-surface-image-raised`, then `none`.
- `--_elevated-shadow`: Shadow of `.ui-elevated`. Default: `--ui-shadow-elevated`.
- `--_footer-gap`: Gap between the items in a dialog's or drawer's `.ui-footer` and between the buttons in its `.ui-actions`. Default: `--ui-dialog-footer-gap`, then `--ui-space-2`.
- `--_gap`: Gap between the parts. `--ui-space-2` in `.ui-dense`. The part after an image subtracts it from its padding. Default: `--ui-card-gap`, then `--ui-space-4`.
- `--_media-inline-size`: Width of the image when it sits at the start of the card, as a share of the card, and the start margin of the parts next to it. Default: `40%`.
- `--_motion`: Motion multiplier for the card link border transition, the focus ring animation and the accordion transitions. `0` turns them off. Default: `--ui-motion`.
- `--_outlined-border-color`: Border color of `.ui-outlined`. A card reads `--ui-card-border-color` first when a theme sets it. Default: `--ui-border-color`.
- `--_padding`: Padding of the header, content and actions. In an accordion it sets `--_padding-inline`, `--_summary-padding-block` and the block end of `--_content-padding-block`. Default: `--ui-card-padding`, then `--ui-space-4`.
- `--_scroll-shadow`: Shadow at the edges of a dialog's or drawer's `.ui-content` when it scrolls. Default: `--ui-shadow-scroll`.
- `--_surface-bg-color`: Background of default and `.ui-outlined` cards, and border color of `.ui-tonal` and `.ui-elevated` unless a theme sets `--ui-border-color-raised`. Default: `--ui-surface`.
- `--_title-font-size`: Font size of a dialog's or drawer's title, a heading in `.ui-header`. A drawer reads `--ui-drawer-title-font-size` first. Default: `--ui-dialog-title-font-size`, then `--ui-font-size-h4`.
- `--_tonal-bg-color`: Background of `.ui-tonal`. Default: `--ui-surface-tonal`.

Outputs: `--_bg-color`, `--_bg-image`, `--_border-color`, `--_border-width`, `--_content-anchor`, `--_duration`, `--_orientation`, `--_ring-reach` and `--_shadow`.

## Theme tokens

The stylesheets read `--ui-accordion-bg-color`, `--ui-accordion-border-color`, `--ui-accordion-content-font-size`, `--ui-accordion-icon-size`, `--ui-accordion-padding`, `--ui-accordion-padding-inline`, `--ui-accordion-summary-bg-color`, `--ui-accordion-summary-border-color`, `--ui-accordion-summary-font-size`, `--ui-accordion-summary-font-weight`, `--ui-accordion-summary-open-bg-color`, `--ui-accordion-summary-open-text-color`, `--ui-accordion-summary-padding-block`, `--ui-accordion-summary-text-color`, `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-contrast`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-description-text-color`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-icon-expand`, `--ui-letter-spacing-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-text`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<details class="ui-accordion">
  <summary>
    What is included in free Bassbook?
    <svg
      aria-hidden="true"
      class="ui-marker"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
    ></svg>
  </summary>
  <div class="ui-content">
    <p>
      Three setlists, 2 GB of slap videos and email support. Upgrade to Bassbook
      Gold at any time to add more setlists and invite your band.
    </p>
  </div>
</details>
```

## Astro

`import { Accordion, AccordionActions, AccordionContent, AccordionSummary } from "opui-css/astro"`

- `AccordionSummary` named slots: `marker`. Fill one with `slot="marker"` on a child.

### Example: Basics

```astro
---
import { Accordion, AccordionContent, AccordionSummary } from "opui-css/astro"
---

<Accordion>
  <AccordionSummary>What is included in free Bassbook?</AccordionSummary>
  <AccordionContent>
    <p>
      Three setlists, 2 GB of slap videos and email support. Upgrade to Bassbook
      Gold at any time to add more setlists and invite your band.
    </p>
  </AccordionContent>
</Accordion>
```

## Nunjucks

`{% from "opui/index.njk" import Accordion, AccordionActions, AccordionContent, AccordionSummary %}`

- `AccordionSummary` named slots: `slots.marker`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Accordion, AccordionContent, AccordionSummary %}

{% call Accordion() %}
  {% call AccordionSummary() %}What is included in free Bassbook?{% endcall %}
  {% call AccordionContent() %}
    <p>
      Three setlists, 2 GB of slap videos and email support. Upgrade to Bassbook
      Gold at any time to add more setlists and invite your band.
    </p>
  {% endcall %}
{% endcall %}
```

## React

`import { Accordion, AccordionActions, AccordionContent, AccordionSummary } from "opui-css/react"`

- `AccordionSummary` slot props (`ReactNode`): `children` and `marker`.

### Example: Basics

```tsx
import { Accordion, AccordionContent, AccordionSummary } from "opui-css/react"

export default function Basics() {
  return (
    <Accordion>
      <AccordionSummary>What is included in free Bassbook?</AccordionSummary>
      <AccordionContent>
        <p>
          Three setlists, 2 GB of slap videos and email support. Upgrade to
          Bassbook Gold at any time to add more setlists and invite your band.
        </p>
      </AccordionContent>
    </Accordion>
  )
}
```

## Solid

`import { Accordion, AccordionActions, AccordionContent, AccordionSummary } from "opui-css/solid"`

- `AccordionSummary` slot props (`JSX.Element`): `children` and `marker`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Accordion, AccordionContent, AccordionSummary } from "opui-css/solid"

export default function Basics() {
  return (
    <Accordion>
      <AccordionSummary>What is included in free Bassbook?</AccordionSummary>
      <AccordionContent>
        <p>
          Three setlists, 2 GB of slap videos and email support. Upgrade to
          Bassbook Gold at any time to add more setlists and invite your band.
        </p>
      </AccordionContent>
    </Accordion>
  )
}
```

## Svelte

`import { Accordion, AccordionActions, AccordionContent, AccordionSummary } from "opui-css/svelte"`

- `AccordionSummary` slot snippets: `children` and `marker`.
- Hydration: `bind:open` on `Accordion`. The bound value only updates on the client. The accordion still opens and closes, and one opened before the page hydrates hands `true` to the binding.

### Example: Basics

```svelte
<script lang="ts">
  import {
    Accordion,
    AccordionContent,
    AccordionSummary,
  } from "opui-css/svelte"
</script>

<Accordion>
  <AccordionSummary>What is included in free Bassbook?</AccordionSummary>
  <AccordionContent>
    <p>
      Three setlists, 2 GB of slap videos and email support. Upgrade to Bassbook
      Gold at any time to add more setlists and invite your band.
    </p>
  </AccordionContent>
</Accordion>
```

## Vue

`import { Accordion, AccordionActions, AccordionContent, AccordionSummary } from "opui-css/vue"`

- `AccordionSummary` named slots: `marker`. Fill one with `<template #marker>`.

### Example: Basics

```vue
<script setup lang="ts">
import { Accordion, AccordionContent, AccordionSummary } from "opui-css/vue"
</script>

<template>
  <Accordion>
    <AccordionSummary>What is included in free Bassbook?</AccordionSummary>
    <AccordionContent>
      <p>
        Three setlists, 2 GB of slap videos and email support. Upgrade to
        Bassbook Gold at any time to add more setlists and invite your band.
      </p>
    </AccordionContent>
  </Accordion>
</template>
```
