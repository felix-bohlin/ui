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

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### accordion.css

- `--_actions-gap`: Space between the buttons in `.ui-actions`.
- `--_actions-margin-block-start`: Space above `.ui-actions`.
- `--_actions-padding-block-end`: Bottom padding of `.ui-actions`. Defaults to `--_summary-padding-block`.
- `--_actions-padding-inline`: Inline padding of `.ui-actions`. Defaults to `--_content-padding-inline`, and at least the focus ring's space.
- `--_content-padding-block`: Block padding of `.ui-content`.
- `--_content-padding-inline`: Inline padding of `.ui-content`. Defaults to `--_padding-inline`.
- `--_divider-border-color`: Color of the border between items in a group. Defaults to `--ui-border-color`.
- `--_focus-ring-offset`: Offset of the `summary` focus ring. Inside the summary, except in `.ui-transparent`.
- `--_group-radius`: Corner radius of the first and last item in a group. Defaults to `--ui-radius`.
- `--_item-padding-inline`: Inline padding of the items in a group. `0` when the card is `.ui-transparent`.
- `--_item-summary-bg-color`: Background of the item `summary` in a group. Defaults to `--ui-accordion-summary-bg-color`, else `transparent`, and `transparent` when the card is `.ui-transparent`.
- `--_item-summary-padding-inline`: Inline padding of the item `summary` in a group. Defaults to `--_item-padding-inline`.
- `--_item-summary-text-color`: Text color of the item `summary` in a group. Defaults to `--ui-accordion-summary-text-color`, else `currentColor`, and `currentColor` when the card is `.ui-transparent`.
- `--_margin-inline`: The inline margin. `0`, except in `.ui-transparent` outside a group.
- `--_padding`: Padding of `summary`, `.ui-content` and `.ui-actions`. Defaults to `--ui-accordion-padding`, else `--ui-card-padding`, else `--ui-space-4`.
- `--_padding-inline`: Inline padding of `summary`, `.ui-content` and `.ui-actions`. `0` in `.ui-transparent`.
- `--_radius`: The corner radius, also of the `summary` focus ring. Defaults to `--ui-radius`.
- `--_summary-bg-color`: Background of `summary`. `--ui-accordion-summary-bg-color`, else `transparent`, except in `.ui-transparent`.
- `--_summary-padding-block`: Block padding of `summary`.
- `--_summary-padding-inline`: Inline padding of `summary`. Defaults to `--_padding-inline`.
- `--_summary-text-color`: Text color of `summary`. `--ui-accordion-summary-text-color`, else `currentColor`, except in `.ui-transparent`.

Outputs: `--_bg-color`, `--_border-color`, `--_border-width`, `--_overflow` and `--_shadow`.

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

The stylesheets read `--ui-accordion-bg-color`, `--ui-accordion-border-color`, `--ui-accordion-content-font-size`, `--ui-accordion-icon-size`, `--ui-accordion-padding`, `--ui-accordion-padding-inline`, `--ui-accordion-summary-bg-color`, `--ui-accordion-summary-border-color`, `--ui-accordion-summary-font-size`, `--ui-accordion-summary-font-weight`, `--ui-accordion-summary-open-bg-color`, `--ui-accordion-summary-open-text-color`, `--ui-accordion-summary-padding-block`, `--ui-accordion-summary-text-color`, `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-description-text-color`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-control-icon-size`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-icon-expand`, `--ui-letter-spacing-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-6`, `--ui-space-7`, `--ui-surface`, `--ui-surface-raised`, `--ui-surface-raised-image`, `--ui-surface-tonal`, `--ui-text` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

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
