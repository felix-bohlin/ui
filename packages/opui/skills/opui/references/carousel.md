# Carousel

A scrolling list with snap points, buttons and markers.

- CSS: `opui-css/css/components/carousel.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/carousel.md), [Astro](https://opui.dev/astro/components/carousel.md), [Nunjucks](https://opui.dev/nunjucks/components/carousel.md), [React](https://opui.dev/react/components/carousel.md), [Solid](https://opui.dev/solid/components/carousel.md), [Svelte](https://opui.dev/svelte/components/carousel.md), [Vue](https://opui.dev/vue/components/carousel.md).

## Carousel

### Parts

- `ul.ui-carousel` (root): The scroller.
- `::scroll-button(inline-start)` (prop `buttons`, prop `previousLabel`): The previous button. `::scroll-button(block-start)` when vertical.
- `<li>` (slot `default`): An item.
- `::scroll-button(inline-end)` (prop `buttons`, prop `nextLabel`): The next button. `::scroll-button(block-end)` when vertical.
- `li::scroll-marker` (prop `markerLabel`, prop `markers`): A marker, one per item.

### Props and modifiers

- `align`: `"center"` (`.ui-align-center`), `"start"` (default). Where items snap.
- `aria-label` (HTML, Nunjucks and Vue): `string`, `[aria-label]`. The accessible name of the carousel. Give it one, or `aria-labelledby`.
- `aria-label` (Astro, React, Solid and Svelte): `string`. The accessible name of the carousel. The types require it, or `aria-labelledby`.
- `aria-labelledby`: `string`. The id of the element that names the carousel, instead of `aria-label`.
- `aspectRatio`: `number | string`, `--_media-aspect-ratio`, default `"16 / 9"`. Aspect ratio that images, videos and iframes are cropped to.
- `buttons`: `"inside"` (default), `"none"` (`.ui-buttons-none`), `"outside"` (`.ui-buttons-outside`). Previous and next buttons. `outside` places them beside the items, and `none` leaves them out.
- `itemsPerView`: `number`, `--_items-per-view`, default `1`. Number of visible items. For a number per width, leave it out and set `--_items-per-view` in a media or container query.
- `markerLabel`: `string`, `--_marker-label`, default `"Slide {number}"`. Accessible name of each marker, with `{number}` where the item number goes. The Astro, React, Solid and Svelte types take it only with `markers`.
- `markers`: `boolean`, `.ui-markers`. One marker per item, after the list.
- `nextLabel`: `string`, `--_button-next-label`, default `"Next"`. Accessible name of the next button.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the element. A vertical carousel is `--_block-size` tall, `24rem` by default.
- `peek`: `boolean`, `.ui-peek`. Shows part of the neighboring items.
- `persistentButtons`: `boolean`, `.ui-persistent-buttons`. Keeps the buttons visible at the ends. A disabled button has a muted border.
- `previousLabel`: `string`, `--_button-previous-label`, default `"Previous"`. Accessible name of the previous button.
- `role`: `string`, default `"list"`. The `role` of the `<ul>`. `list` keeps Safari announcing a list.
- `stretch`: `boolean`, `.ui-stretch`. Makes each item a grid, so its content (a card, a link) fills the item's height. Media with an aspect ratio keeps it.

### Notes

- HTML: The root is a `<ul>` with an `aria-label`. CSS adds the buttons, and `.ui-markers` the markers. Smooth scrolling follows `--ui-motion`: `.ui-motion-off` on the carousel or a parent turns it off.
- Astro, Nunjucks, Solid, Svelte and Vue: Smooth scrolling follows `--ui-motion`: `.ui-motion-off` on the carousel or a parent turns it off.
- React: Smooth scrolling follows `--ui-motion`: `.ui-motion-off` on the carousel or a parent turns it off. Unsetting the last of `aspectRatio`, `itemsPerView` and the labels after a render leaves an empty `style` attribute on the root, which React never removes. Nothing on screen changes.

## Accessibility

### Work in progress

The buttons and markers are CSS-generated, and browsers still differ in how they're announced. Test with your users' screen readers.

- Name the carousel with `aria-label` or `aria-labelledby`.
- Keep `role="list"` for Safari.

### Keyboard support

Chromium's keys. Other browsers may differ.

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the current marker, then the previous and next buttons, then the scroll box. A disabled button is skipped, and the scroll box only takes focus when its items hold nothing focusable. |
| `Enter`, `Space` | On the previous or next button, scrolls about one view, to an item boundary (one item less than the view when several are visible). The button that reaches the start or end gets disabled, and focus moves to the page. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | On a marker, moves to the previous or next marker and scrolls to its item, wrapping around at the ends. In the scroll box, scrolls to the previous or next item along the carousel's axis. Left and Right follow the reading direction. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### carousel.css

- `--_block-size`: The height of `.ui-vertical`. Default: `24rem`.
- `--_button-bg-color`: Background of the scroll buttons. The icon is drawn in its inverse, so keep it very dark or very light. Default: `--ui-surface-inverse`.
- `--_button-disabled-opacity`: Opacity of disabled scroll buttons. `0` hides them, `.ui-persistent-buttons` sets `1`. Default: `0`.
- `--_button-image`: Icon of the scroll buttons, pointing forward. Draw it in black, as icon sets do: the button shows it in the inverse of `--_button-bg-color`. The previous button mirrors it. Default: `--ui-icon-next`.
- `--_button-image-size`: The icon size in the scroll buttons. Default: `--ui-carousel-button-icon-size`, then `60%`.
- `--_button-inset`: Space between the scroll buttons and the carousel edge. Default: `--ui-space-2`.
- `--_button-next-label`: Accessible name of the next button, a CSS string. `nextLabel` sets it. Default: `"Next"`.
- `--_button-previous-label`: Accessible name of the previous button, a CSS string. `previousLabel` sets it. Default: `"Previous"`.
- `--_button-shadow`: Shadow of the scroll buttons. Default: `--ui-shadow-overlay`.
- `--_button-size`: Size of the scroll buttons. Default: `--ui-carousel-button-size`, then `--ui-button-size-small`.
- `--_ease`: Easing of the transitions. Default: `--ui-ease`.
- `--_gap`: Space between items. Default: `--ui-space-4`.
- `--_items-per-view`: Number of items per view. Set it in a media or container query to change it with the width. Default: `1`.
- `--_marker-bg-color`: Fill of the other markers. Default: `transparent`.
- `--_marker-border-color`: Ring of the other markers. Default: `--ui-text`.
- `--_marker-gap`: Space between markers. Default: `0px`.
- `--_marker-group-offset`: Distance from the items to the markers in either orientation: the `margin-block-start` of `::scroll-marker-group`, and in `.ui-vertical` the room at the inline end of the items and the group's `inset-inline-start`. Default: `--ui-space-4`.
- `--_marker-label`: Accessible name of each marker, CSS strings with `counter(ui-carousel-item)` where the item number goes. `markerLabel` sets it. Default: `"Slide " counter(ui-carousel-item)`.
- `--_marker-selected-bg-color`: Fill and ring of the current marker. Default: `--ui-selected-strong`.
- `--_marker-selected-padding`: Inset of the current marker's dot, smaller than the `--ui-space-2` of the other markers, so the current dot is larger. Default: `--ui-space-1`.
- `--_marker-size`: Size of the markers, at least `--ui-target-min-size`, so they stay pointer targets in a theme with a smaller spacing scale. The dot sits inside, inset by `--ui-space-2`. Default: `max(var(--ui-target-min-size), var(--ui-space-6))`.
- `--_media-aspect-ratio`: Aspect ratio of `img`, `video` and `iframe` in items. Default: `16 / 9`.
- `--_media-fit`: How `img`, `video` and `iframe` in items fill their aspect ratio: `cover` crops them, `contain` shows them whole, like photos of mixed orientation in a viewer. Default: `cover`.
- `--_media-radius`: Corner radius of `img`, `video` and `iframe` in items. Default: `--ui-carousel-media-radius`, then `--ui-radius`.
- `--_motion`: Motion multiplier for the button and marker transitions. `0` turns them off. Default: `--ui-motion`.
- `--_padding-block`: Block padding of `.ui-vertical`, showing the neighboring items. Set by `.ui-peek`. Default: `0px`.
- `--_padding-inline`: The inline padding, showing the neighboring items. Set by `.ui-peek`. Default: `0px`.
- `--_shadow-room`: Room around the items for their box shadows, so the scroll container doesn't clip them: padding that a negative margin cancels, so the layout stays the same. On the scroll axis it is capped by `--_block-room` and `--_inline-room`. Default: `--ui-space-4`.
- `--_snap-align`: Snap alignment of items. `.ui-align-center` sets `center`. Default: `start`.

Outputs: `--_block-room`, `--_button-border-color`, `--_button-disabled-border-color`, `--_button-end-flip`, `--_button-flip`, `--_button-scale`, `--_button-start-flip`, `--_duration`, `--_inline-room`, `--_item-size` and `--_scale-duration`.

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-button-size-small`, `--ui-carousel-button-icon-size`, `--ui-carousel-button-radius`, `--ui-carousel-button-size`, `--ui-carousel-media-radius`, `--ui-control-border-color-filled`, `--ui-duration`, `--ui-duration-fast`, `--ui-ease`, `--ui-focus-ring-color`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-icon-next`, `--ui-motion`, `--ui-radius`, `--ui-radius-round`, `--ui-selected-strong`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-space-12`, `--ui-space-2`, `--ui-space-4`, `--ui-space-6`, `--ui-surface-inverse`, `--ui-target-min-size` and `--ui-text`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<ul
  class="ui-carousel ui-markers ui-buttons-outside"
  role="list"
  aria-label="Destinations"
>
  <li>
    <div class="ui-card ui-tonal">
      <hgroup class="ui-header">
        <p>Destination</p>
        <h3>Kyoto</h3>
        <p>Temples, gardens and quiet lanes.</p>
      </hgroup>
    </div>
  </li>
  <li>
    <div class="ui-card ui-tonal">
      <hgroup class="ui-header">
        <p>Destination</p>
        <h3>Lima</h3>
        <p>Ceviche by the Pacific.</p>
      </hgroup>
    </div>
  </li>
  <li>
    <div class="ui-card ui-tonal">
      <hgroup class="ui-header">
        <p>Destination</p>
        <h3>Lisbon</h3>
        <p>Tiles, trams and custard tarts.</p>
      </hgroup>
    </div>
  </li>
  <li>
    <div class="ui-card ui-tonal">
      <hgroup class="ui-header">
        <p>Destination</p>
        <h3>Oslo</h3>
        <p>Fjords, saunas and modern architecture.</p>
      </hgroup>
    </div>
  </li>
  <li>
    <div class="ui-card ui-tonal">
      <hgroup class="ui-header">
        <p>Destination</p>
        <h3>Tunis</h3>
        <p>Medina markets and Mediterranean light.</p>
      </hgroup>
    </div>
  </li>
</ul>
```

## Astro

`import { Carousel } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Card, CardHeader, Carousel } from "opui-css/astro"

const places = [
  { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
  { description: "Ceviche by the Pacific.", title: "Lima" },
  { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
  { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
  { description: "Medina markets and Mediterranean light.", title: "Tunis" },
]
---

<Carousel aria-label="Destinations" buttons="outside" markers>
  {places.map(({ description, title }) => <li>
    <Card variant="tonal">
      <CardHeader>
        <p>Destination</p>
        <h3>{title}</h3>
        <p>{description}</p>
      </CardHeader>
    </Card>
  </li>)}
</Carousel>
```

## Nunjucks

`{% from "opui/index.njk" import Carousel %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Card, CardHeader, Carousel %}
{% set places = [
  { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
  { description: "Ceviche by the Pacific.", title: "Lima" },
  { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
  { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
  { description: "Medina markets and Mediterranean light.", title: "Tunis" }
] %}

{% call Carousel({
  "aria-label": "Destinations",
  buttons: "outside",
  markers: true
}) %}
  {% for place in places -%}
    <li>
      {% call Card({ variant: "tonal" }) %}
        {% call CardHeader() %}
          <p>Destination</p>
          <h3>{{ place.title }}</h3>
          <p>{{ place.description }}</p>
        {% endcall %}
      {% endcall %}
    </li>
  {%- endfor %}
{% endcall %}
```

## React

`import { Carousel } from "opui-css/react"`

### Example: Basics

```tsx
import { Card, CardHeader, Carousel } from "opui-css/react"

const places = [
  { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
  { description: "Ceviche by the Pacific.", title: "Lima" },
  { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
  { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
  { description: "Medina markets and Mediterranean light.", title: "Tunis" },
]

export default function Basics() {
  return (
    <Carousel aria-label="Destinations" buttons="outside" markers>
      {places.map(({ description, title }) => (
        <li key={title}>
          <Card variant="tonal">
            <CardHeader>
              <p>Destination</p>
              <h3>{title}</h3>
              <p>{description}</p>
            </CardHeader>
          </Card>
        </li>
      ))}
    </Carousel>
  )
}
```

## Solid

`import { Carousel } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Card, CardHeader, Carousel } from "opui-css/solid"

const places = [
  { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
  { description: "Ceviche by the Pacific.", title: "Lima" },
  { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
  { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
  { description: "Medina markets and Mediterranean light.", title: "Tunis" },
]

export default function Basics() {
  return (
    <Carousel aria-label="Destinations" buttons="outside" markers>
      {places.map(({ description, title }) => (
        <li>
          <Card variant="tonal">
            <CardHeader>
              <p>Destination</p>
              <h3>{title}</h3>
              <p>{description}</p>
            </CardHeader>
          </Card>
        </li>
      ))}
    </Carousel>
  )
}
```

## Svelte

`import { Carousel } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { Card, CardHeader, Carousel } from "opui-css/svelte"

  const places = [
    { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
    { description: "Ceviche by the Pacific.", title: "Lima" },
    { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
    { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
    { description: "Medina markets and Mediterranean light.", title: "Tunis" },
  ]
</script>

<Carousel aria-label="Destinations" buttons="outside" markers>
  {#each places as { description, title } (title)}
    <li>
      <Card variant="tonal">
        <CardHeader>
          <p>Destination</p>
          <h3>{title}</h3>
          <p>{description}</p>
        </CardHeader>
      </Card>
    </li>
  {/each}
</Carousel>
```

## Vue

`import { Carousel } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { Card, CardHeader, Carousel } from "opui-css/vue"

const places = [
  { description: "Temples, gardens and quiet lanes.", title: "Kyoto" },
  { description: "Ceviche by the Pacific.", title: "Lima" },
  { description: "Tiles, trams and custard tarts.", title: "Lisbon" },
  { description: "Fjords, saunas and modern architecture.", title: "Oslo" },
  { description: "Medina markets and Mediterranean light.", title: "Tunis" },
]
</script>

<template>
  <Carousel aria-label="Destinations" buttons="outside" markers>
    <li v-for="{ description, title } in places" :key="title">
      <Card variant="tonal">
        <CardHeader>
          <p>Destination</p>
          <h3>{{ title }}</h3>
          <p>{{ description }}</p>
        </CardHeader>
      </Card>
    </li>
  </Carousel>
</template>
```
