# Layout

Classes for the space between components, in columns, rows and grids.

- CSS: `opui-css/css/components/layout.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/layout.md), [Astro](https://opui.dev/astro/components/layout.md), [Nunjucks](https://opui.dev/nunjucks/components/layout.md), [React](https://opui.dev/react/components/layout.md), [Solid](https://opui.dev/solid/components/layout.md), [Svelte](https://opui.dev/svelte/components/layout.md), [Vue](https://opui.dev/vue/components/layout.md).

## Layout (CSS only)

### Parts

- `.ui-layout-column, .ui-layout-row, .ui-layout-grid, .ui-layout-columns, .ui-layout-media, .ui-layout-container, .ui-layout-scroll-edge` (root): Any element. The classes only set its layout.

### Classes

- Alignment: `center` (`.ui-align-center`), `end` (`.ui-align-end`), `start` (default). Where `.ui-layout-row` puts its children along the row, and where `.ui-layout-column` lines up its children and their text.
- Borders: `.ui-bordered`. Draws a line in the middle of each gap of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid` and `.ui-layout-columns`, only between two children, so a wrapped row or the short last row of a grid starts and ends without one. Browsers without gap decorations leave the gap without the line.
- Breakpoint: `large` (`.ui-breakpoint-large`), `medium` (default), `small` (`.ui-breakpoint-small`). The container width at which `.ui-layout-columns` goes from one column to `--_columns`: `40rem`, `56rem` or `72rem`.
- Column: `.ui-layout-column`. A column with even space between its children. On a `ul` or `ol` it also drops the list bullets and margins.
- Columns: `.ui-layout-columns`. One column that becomes the `--_columns` tracks at the breakpoint, measured on the nearest container, such as `.ui-layout-container`.
- Container: `.ui-layout-container`. Centers its content, caps its width and is the container `.ui-layout-columns` measures.
- Gap: `large` (`.ui-gap-large`), `medium` (default), `small` (`.ui-gap-small`), `x-small` (`.ui-gap-x-small`). The space between children of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid`, `.ui-layout-columns` and `.ui-layout-media`.
- Grid: `.ui-layout-grid`. Columns that fill the width and wrap. On a `ul` or `ol` it also drops the list bullets and margins, and a `.ui-card` in each `li` fills its cell.
- Media: `.ui-layout-media`. A media object: a fixed-size start, such as an avatar, next to text that fills the rest and wraps instead of widening the row.
- Placement: `block-end` (`.ui-block-end`), `block-start` (default). Where `.ui-layout-scroll-edge` sticks: to the top of the scroll area, or to the bottom, where its tint fades upward.
- Row: `.ui-layout-row`. A wrapping row with its children centered vertically. On a `ul` or `ol` it also drops the list bullets and margins.
- Scroll edge: `.ui-layout-scroll-edge`. A band that sticks to the top of the scroll area, or to the bottom with `placement`, and centers a floating `Toolbar` or `TabBar`. Content that scrolls under it fades into a tint of `--ui-surface` toward the edge, and blurs with `--ui-backdrop-filter-scroll-edge` when a theme sets it, like the scroll edge effect of Apple's Liquid Glass.
- Spread: `.ui-spread`. Pushes the children of `.ui-layout-row` to its two ends, for a page header with a heading group and its actions.
- Sticky: `.ui-sticky`. On a child of `.ui-layout-columns`, keeps it in view at `--_sticky-inset` from the top while the other column scrolls, once the columns sit side by side.
- Stretch: `.ui-stretch`. Stretches the columns of `.ui-layout-grid` over the row when there are fewer children than fit, instead of leaving the rest empty.

### Notes

- Astro, Nunjucks and Vue: Add the classes to elements in your templates.
- React, Solid and Svelte: Add the classes to elements in your markup.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### layout.css

- `--_bg-color`: Tint of `.ui-layout-scroll-edge` at the edge of the scroll area, which fades out toward the content. `--ui-surface` at 80%. Default: `oklch(from var(--ui-surface) l c h / 80%)`.
- `--_columns`: The `grid-template-columns` of `.ui-layout-columns` from its breakpoint on, such as `3fr 2fr` or `15rem 1fr`. Default: `1fr 1fr`.
- `--_divider-border-color`: Color of the lines `.ui-bordered` draws between the children. Default: `--ui-border-color`.
- `--_extent`: How far the tint and blur of `.ui-layout-scroll-edge` reach past the band toward the content. Default: `--ui-space-6`.
- `--_gap`: Space between the children of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid`, `.ui-layout-columns` and `.ui-layout-media`. Set by the size classes. Default: `--ui-space-4`.
- `--_justify-content`: How `.ui-layout-row` distributes its children along the row, such as `space-evenly`. `.ui-align-center`, `.ui-align-end` and `.ui-spread` set it. Default: `flex-start`.
- `--_max-columns`: Most columns `.ui-layout-grid` makes, such as `3`, or with `infinity` as many as fit at `--_min-inline-size`. Default: `infinity`.
- `--_max-inline-size`: Maximum width of `.ui-layout-container`. Default: `72rem`.
- `--_min-inline-size`: Narrowest column of `.ui-layout-grid`. Columns are added while they fit at this width. Default: `16rem`.
- `--_padding`: Padding of `.ui-layout-scroll-edge` around its bar. Default: `--ui-space-2`.
- `--_padding-inline`: Inline padding of `.ui-layout-container`. Default: `--ui-space-5`.
- `--_sticky-inset`: Distance from the top at which a `.ui-sticky` column of `.ui-layout-columns` sticks. Default: `--ui-space-5`.

Outputs: `--_auto-repeat`.

## Theme tokens

The stylesheets read `--ui-backdrop-filter-scroll-edge`, `--ui-border-color`, `--ui-border-width`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6` and `--ui-surface`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Column

```html
<div class="ui-layout-column">
  <div class="ui-card ui-outlined">
    <div class="ui-content">Restring the 5-string</div>
  </div>
  <div class="ui-card ui-outlined">
    <div class="ui-content">Learn the new bassline before the drummer does</div>
  </div>
  <div class="ui-card ui-outlined">
    <div class="ui-content">Post the gig photos (bassist in focus)</div>
  </div>
</div>
```

## Astro

There is no Astro component. Use the classes in your markup.

### Example: Column

```astro
---
import { Card, CardContent } from "opui-css/astro"
---

<div class="ui-layout-column">
  <Card variant="outlined">
    <CardContent>Restring the 5-string</CardContent>
  </Card>
  <Card variant="outlined">
    <CardContent>Learn the new bassline before the drummer does</CardContent>
  </Card>
  <Card variant="outlined">
    <CardContent>Post the gig photos (bassist in focus)</CardContent>
  </Card>
</div>
```

## Nunjucks

There is no Nunjucks component. Use the classes in your markup.

### Example: Column

```njk
{% from "opui/index.njk" import Card, CardContent %}

<div class="ui-layout-column">
  {% call Card({ variant: "outlined" }) %}
    {% call CardContent() %}Restring the 5-string{% endcall %}
  {% endcall %}
  {% call Card({ variant: "outlined" }) %}
    {% call CardContent() %}Learn the new bassline before the drummer does{% endcall %}
  {% endcall %}
  {% call Card({ variant: "outlined" }) %}
    {% call CardContent() %}Post the gig photos (bassist in focus){% endcall %}
  {% endcall %}
</div>
```

## React

There is no React component. Use the classes in your markup.

### Example: Column

```tsx
import { Card, CardContent } from "opui-css/react"

export default function Column() {
  return (
    <div className="ui-layout-column">
      <Card variant="outlined">
        <CardContent>Restring the 5-string</CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>
          Learn the new bassline before the drummer does
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>Post the gig photos (bassist in focus)</CardContent>
      </Card>
    </div>
  )
}
```

## Solid

There is no Solid component. Use the classes in your markup.

### Example: Column

```tsx
/** @jsxImportSource @solidjs/web */
import { Card, CardContent } from "opui-css/solid"

export default function Column() {
  return (
    <div class="ui-layout-column">
      <Card variant="outlined">
        <CardContent>Restring the 5-string</CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>
          Learn the new bassline before the drummer does
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>Post the gig photos (bassist in focus)</CardContent>
      </Card>
    </div>
  )
}
```

## Svelte

There is no Svelte component. Use the classes in your markup.

### Example: Column

```svelte
<script lang="ts">
  import { Card, CardContent } from "opui-css/svelte"
</script>

<div class="ui-layout-column">
  <Card variant="outlined">
    <CardContent>Restring the 5-string</CardContent>
  </Card>
  <Card variant="outlined">
    <CardContent>Learn the new bassline before the drummer does</CardContent>
  </Card>
  <Card variant="outlined">
    <CardContent>Post the gig photos (bassist in focus)</CardContent>
  </Card>
</div>
```

## Vue

There is no Vue component. Use the classes in your markup.

### Example: Column

```vue
<script setup lang="ts">
import { Card, CardContent } from "opui-css/vue"
</script>

<template>
  <div class="ui-layout-column">
    <Card variant="outlined">
      <CardContent>Restring the 5-string</CardContent>
    </Card>
    <Card variant="outlined">
      <CardContent>Learn the new bassline before the drummer does</CardContent>
    </Card>
    <Card variant="outlined">
      <CardContent>Post the gig photos (bassist in focus)</CardContent>
    </Card>
  </div>
</template>
```
