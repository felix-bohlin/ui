# Card

A surface for related content and actions.

- CSS: `opui-css/css/components/card.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/card.md), [Astro](https://opui.dev/astro/components/card.md), [Nunjucks](https://opui.dev/nunjucks/components/card.md), [React](https://opui.dev/react/components/card.md), [Solid](https://opui.dev/solid/components/card.md), [Svelte](https://opui.dev/svelte/components/card.md), [Vue](https://opui.dev/vue/components/card.md).

## Card

### Parts

- `.ui-card` (root): Container element.
- `<img>`: An image or video that runs to the edges of the card. `img`, `picture` and `video` children fill the width and crop to the height you give them.
- `hgroup.ui-header` (`CardHeader`): The card header.
- `.ui-content` (`CardContent`): The card content.
- `.ui-actions` (`CardActions`): A group of actions, such as buttons.

### Props and modifiers

- `as`: `"article" | "div" | "section"`, default `"div"`. The element to render. Use `article` for a self-contained piece, like a blog post, a product or a comment, and `section` for a titled part of the page, like the settings of one feature.
- `color`: `"primary"` (`.ui-primary`). Paints a thick `--ui-primary` outline around the card, for the one card in a row that stands out, like a recommended plan.
- `density`: `"dense"` (`.ui-dense`), `"normal"` (default), `"spacious"` (`.ui-spacious`). How much room the parts get. `spacious` pads them with `--ui-space-6` for a card that stands alone, such as a sign-in form, `dense` with `--ui-space-2` for a small stat.
- `orientation`: `"auto"` (default), `"horizontal"` (`.ui-horizontal`), `"vertical"` (`.ui-vertical`). The orientation of the element. With `auto`, a card whose first child is an image, picture or video puts it at the start, over the full height, with the other parts next to it, once the card is `40rem` wide, and on top below that. `horizontal` always puts it at the start and `vertical` always on top. The image takes `--_media-inline-size`, `40%` of the card.
- `variant`: `"elevated"` (`.ui-elevated`), `"outlined"` (`.ui-outlined`), `"plain"` (default), `"tonal"` (`.ui-tonal`), `"transparent"` (`.ui-transparent`). The variant to use. The default `plain` card has the page surface color and no border.

### Slots

- `default`: The card parts, and any other content.

### Notes

- To make the whole card clickable, add `.ui-card-link` to one link or button in it. Other links and buttons stay clickable.

## CardHeader

### Parts

- `.ui-header` (root): The card header.

### Props and modifiers

- `as`: `"div" | "header" | "hgroup"`, default `"hgroup"`. The element to render. Use `div` for a header row with an avatar or a button next to the heading, and put the heading in an `hgroup` inside it. Use `header` for the same row in an `article` card.

### Slots

- `default`: The heading and its paragraphs, or an `hgroup` with anything next to it.

## CardActions

### Parts

- `.ui-actions` (root): A group of actions, such as buttons.

### Props and modifiers

- `align`: `"end"` (default), `"start"` (`.ui-align-start`). Alignment for the actions.

### Slots

- `default`: The actions, such as buttons.

## Accessibility

- A card is a `div` with no role, so screen readers read its content in place. Make cards in a feed `article`s (see [Semantics](https://opui.dev/html/components/card.md#semantics)).
- A `section` card is a region only when it has a name, such as `aria-labelledby` pointing at its heading.
- In a clickable card, the name of the link or button is the heading, so put what tells the cards apart there. Buttons and links in the card stay their own tab stops.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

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

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-contrast`, `--ui-control-disabled`, `--ui-description-text-color`, `--ui-dialog-footer-gap`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-ease`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-letter-spacing-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-rhythm-step`, `--ui-shadow-elevated`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-text`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Variants

```html
<div class="ui-card">
  <div class="ui-content">Plain</div>
</div>

<div class="ui-card ui-elevated">
  <div class="ui-content">Elevated</div>
</div>

<div class="ui-card ui-outlined">
  <div class="ui-content">Outlined</div>
</div>

<div class="ui-card ui-tonal">
  <div class="ui-content">Tonal</div>
</div>

<div class="ui-card ui-transparent">
  <div class="ui-content">Transparent</div>
</div>
```

## Astro

`import { Card, CardActions, CardContent, CardHeader } from "opui-css/astro"`

### Example: Variants

```astro
---
import { Card, CardContent } from "opui-css/astro"
---

<Card>
  <CardContent>Plain</CardContent>
</Card>

<Card variant="elevated">
  <CardContent>Elevated</CardContent>
</Card>

<Card variant="outlined">
  <CardContent>Outlined</CardContent>
</Card>

<Card variant="tonal">
  <CardContent>Tonal</CardContent>
</Card>

<Card variant="transparent">
  <CardContent>Transparent</CardContent>
</Card>
```

## Nunjucks

`{% from "opui/index.njk" import Card, CardActions, CardContent, CardHeader %}`

### Example: Variants

```njk
{% from "opui/index.njk" import Card, CardContent %}

{% call Card() %}
  {% call CardContent() %}Plain{% endcall %}
{% endcall %}

{% call Card({ variant: "elevated" }) %}
  {% call CardContent() %}Elevated{% endcall %}
{% endcall %}

{% call Card({ variant: "outlined" }) %}
  {% call CardContent() %}Outlined{% endcall %}
{% endcall %}

{% call Card({ variant: "tonal" }) %}
  {% call CardContent() %}Tonal{% endcall %}
{% endcall %}

{% call Card({ variant: "transparent" }) %}
  {% call CardContent() %}Transparent{% endcall %}
{% endcall %}
```

## React

`import { Card, CardActions, CardContent, CardHeader } from "opui-css/react"`

### Example: Variants

```tsx
import { Card, CardContent } from "opui-css/react"

export default function Variants() {
  return (
    <>
      <Card>
        <CardContent>Plain</CardContent>
      </Card>

      <Card variant="elevated">
        <CardContent>Elevated</CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>Outlined</CardContent>
      </Card>

      <Card variant="tonal">
        <CardContent>Tonal</CardContent>
      </Card>

      <Card variant="transparent">
        <CardContent>Transparent</CardContent>
      </Card>
    </>
  )
}
```

## Solid

`import { Card, CardActions, CardContent, CardHeader } from "opui-css/solid"`

### Example: Variants

```tsx
/** @jsxImportSource @solidjs/web */
import { Card, CardContent } from "opui-css/solid"

export default function Variants() {
  return (
    <>
      <Card>
        <CardContent>Plain</CardContent>
      </Card>

      <Card variant="elevated">
        <CardContent>Elevated</CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>Outlined</CardContent>
      </Card>

      <Card variant="tonal">
        <CardContent>Tonal</CardContent>
      </Card>

      <Card variant="transparent">
        <CardContent>Transparent</CardContent>
      </Card>
    </>
  )
}
```

## Svelte

`import { Card, CardActions, CardContent, CardHeader } from "opui-css/svelte"`

### Example: Variants

```svelte
<script lang="ts">
  import { Card, CardContent } from "opui-css/svelte"
</script>

<Card>
  <CardContent>Plain</CardContent>
</Card>

<Card variant="elevated">
  <CardContent>Elevated</CardContent>
</Card>

<Card variant="outlined">
  <CardContent>Outlined</CardContent>
</Card>

<Card variant="tonal">
  <CardContent>Tonal</CardContent>
</Card>

<Card variant="transparent">
  <CardContent>Transparent</CardContent>
</Card>
```

## Vue

`import { Card, CardActions, CardContent, CardHeader } from "opui-css/vue"`

### Example: Variants

```vue
<script setup lang="ts">
import { Card, CardContent } from "opui-css/vue"
</script>

<template>
  <Card>
    <CardContent>Plain</CardContent>
  </Card>

  <Card variant="elevated">
    <CardContent>Elevated</CardContent>
  </Card>

  <Card variant="outlined">
    <CardContent>Outlined</CardContent>
  </Card>

  <Card variant="tonal">
    <CardContent>Tonal</CardContent>
  </Card>

  <Card variant="transparent">
    <CardContent>Transparent</CardContent>
  </Card>
</template>
```
