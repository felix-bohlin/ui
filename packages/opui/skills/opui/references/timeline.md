# Timeline

A list of dated events with markers and a connecting line.

- CSS: `opui-css/css/components/timeline.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/timeline.md), [Astro](https://opui.dev/astro/components/timeline.md), [Nunjucks](https://opui.dev/nunjucks/components/timeline.md), [React](https://opui.dev/react/components/timeline.md), [Solid](https://opui.dev/solid/components/timeline.md), [Svelte](https://opui.dev/svelte/components/timeline.md), [Vue](https://opui.dev/vue/components/timeline.md).

## Timeline

### Parts

- `ol.ui-timeline` (root): Container element.
- `<li>` (`TimelineItem`): An event, with its marker and the line to the next one.

### Props and modifiers

- `items`: `TimelineItemData[]`. The items, as `{ color, current, datetime, description, headingLevel, label, time }` objects. `description` renders a paragraph.
- `size`: `"medium"` (default), `"small"` (`.ui-small`). The size of the element.
- `tracked`: `boolean`, `.ui-tracked`. Colors the line and the plain markers before the current item with `--ui-selected-strong`, like a progress tracker.

### Slots

- `default`: The items.

## TimelineItem

### Parts

- `li` (root): An event.
- `<time>` (prop `datetime`, prop `time`): The date, in its own column.
- `.ui-marker` (slot `marker`): Replaces the dot with an icon. It follows the item's color and the current state.
- `<h3>` (prop `headingLevel`, prop `label`, slot `label`): The title of the event.

### Props and modifiers

- `color`: `"critical"` (`.ui-critical`), `"info"` (`.ui-info`), `"neutral"` (`.ui-neutral`), `"success"` (`.ui-success`), `"warning"` (`.ui-warning`). Optional colors.
- `current`: `"date" | "step" | "time" | boolean`, `[aria-current]`. Marks the current item, which fills its marker with `--ui-selected-strong` and a halo. `true` renders `aria-current="true"`, and `step`, `date` or `time` that value.
- `datetime`: `string`, `time[datetime]`. The machine-readable date of `time`.
- `headingLevel`: `2 | 3 | 4 | 5 | 6`, default `3`. The heading level of `label`, so the item fits the page outline.
- `label`: `string`. The title of the event, rendered as a heading.
- `time`: `string`. The date as shown, in the date column.

### Slots

- `default`: The content of the event, after the title.

## Accessibility

- Put the items in reading order: `reversed` changes nothing.
- Put dates in a `<time datetime>`. Hide marker icons with `aria-hidden="true"`.
- A marker's [color](https://opui.dev/html/components/timeline.md#colors) isn't announced: the label carries the status.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### timeline.css

- `--_dot-size`: Size of the plain marker dot. `--ui-space-2` with `.ui-small`. Default: `--ui-space-4`.
- `--_gap`: Space on each side of the marker column. `--ui-space-2` with `.ui-small`. Default: `--ui-space-4`.
- `--_icon-marker-size`: Size of a `.ui-marker` with an icon. `--ui-space-5` with `.ui-small`. Default: `--ui-space-6`.
- `--_item-gap`: Space below each item. `--ui-space-4` with `.ui-small`. Default: `--ui-space-6`.
- `--_line-border-color`: Color of the line between the markers. `.ui-tracked` sets `--ui-timeline-border-color`, else `--ui-selected-strong`, before the current item. Default: `--ui-border-color`.
- `--_line-border-width`: Width of the line and the marker border. Default: `--ui-border-width-large`.

Outputs: `--_marker-accent`, `--_marker-size` and `--_next-marker-size`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width-large`, `--ui-font-size-caption`, `--ui-on-selected-strong`, `--ui-palette-on-strong`, `--ui-palette-strong`, `--ui-radius-round`, `--ui-selected-strong`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-state-selected-alpha-accent`, `--ui-text-subtle`, `--ui-timeline-border-color` and `--ui-timeline-current-shadow`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<ol class="ui-timeline">
  <li>
    <time datetime="2026-08-04">Aug 4, 2026</time>
    <h3 class="ui-h6">Whoops fixes</h3>
    <p>Faster search and fewer double pokes from your drummer.</p>
  </li>
  <li>
    <time datetime="2026-09-12">Sep 12, 2026</time>
    <h3 class="ui-h6">Saved setlists</h3>
    <p>Save your setlists with cute names and share them with the band.</p>
  </li>
  <li>
    <time datetime="2026-10-01">Oct 1, 2026</time>
    <h3 class="ui-h6">Gig planner and a faster wall</h3>
    <p>Reminders for every gig, and a wall that loads three times faster.</p>
  </li>
</ol>
```

## Astro

`import { Timeline, TimelineItem } from "opui-css/astro"`

- `TimelineItem` named slots: `label` and `marker`. Fill one with `slot="label"` on a child.

### Example: Basics

```astro
---
import { Timeline, TimelineItem } from "opui-css/astro"
---

<Timeline>
  <TimelineItem datetime="2026-08-04" label="Whoops fixes" time="Aug 4, 2026">
    <p>Faster search and fewer double pokes from your drummer.</p>
  </TimelineItem>
  <TimelineItem
    datetime="2026-09-12"
    label="Saved setlists"
    time="Sep 12, 2026"
  >
    <p>Save your setlists with cute names and share them with the band.</p>
  </TimelineItem>
  <TimelineItem
    datetime="2026-10-01"
    label="Gig planner and a faster wall"
    time="Oct 1, 2026"
  >
    <p>Reminders for every gig, and a wall that loads three times faster.</p>
  </TimelineItem>
</Timeline>
```

## Nunjucks

`{% from "opui/index.njk" import Timeline, TimelineItem %}`

- `TimelineItem` named slots: `slots.label` and `slots.marker`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Timeline, TimelineItem %}

{% call Timeline() %}
  {% call TimelineItem({
    datetime: "2026-08-04",
    label: "Whoops fixes",
    time: "Aug 4, 2026"
  }) %}
    <p>Faster search and fewer double pokes from your drummer.</p>
  {% endcall %}
  {% call TimelineItem({
    datetime: "2026-09-12",
    label: "Saved setlists",
    time: "Sep 12, 2026"
  }) %}
    <p>Save your setlists with cute names and share them with the band.</p>
  {% endcall %}
  {% call TimelineItem({
    datetime: "2026-10-01",
    label: "Gig planner and a faster wall",
    time: "Oct 1, 2026"
  }) %}
    <p>Reminders for every gig, and a wall that loads three times faster.</p>
  {% endcall %}
{% endcall %}
```

## React

`import { Timeline, TimelineItem } from "opui-css/react"`

- `TimelineItem` slot props (`ReactNode`): `children`, `label` and `marker`.

### Example: Basics

```tsx
import { Timeline, TimelineItem } from "opui-css/react"

export default function Basics() {
  return (
    <Timeline>
      <TimelineItem
        datetime="2026-08-04"
        label="Whoops fixes"
        time="Aug 4, 2026"
      >
        <p>Faster search and fewer double pokes from your drummer.</p>
      </TimelineItem>
      <TimelineItem
        datetime="2026-09-12"
        label="Saved setlists"
        time="Sep 12, 2026"
      >
        <p>Save your setlists with cute names and share them with the band.</p>
      </TimelineItem>
      <TimelineItem
        datetime="2026-10-01"
        label="Gig planner and a faster wall"
        time="Oct 1, 2026"
      >
        <p>
          Reminders for every gig, and a wall that loads three times faster.
        </p>
      </TimelineItem>
    </Timeline>
  )
}
```

## Solid

`import { Timeline, TimelineItem } from "opui-css/solid"`

- `TimelineItem` slot props (`JSX.Element`): `children`, `label` and `marker`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Timeline, TimelineItem } from "opui-css/solid"

export default function Basics() {
  return (
    <Timeline>
      <TimelineItem
        datetime="2026-08-04"
        label="Whoops fixes"
        time="Aug 4, 2026"
      >
        <p>Faster search and fewer double pokes from your drummer.</p>
      </TimelineItem>
      <TimelineItem
        datetime="2026-09-12"
        label="Saved setlists"
        time="Sep 12, 2026"
      >
        <p>Save your setlists with cute names and share them with the band.</p>
      </TimelineItem>
      <TimelineItem
        datetime="2026-10-01"
        label="Gig planner and a faster wall"
        time="Oct 1, 2026"
      >
        <p>
          Reminders for every gig, and a wall that loads three times faster.
        </p>
      </TimelineItem>
    </Timeline>
  )
}
```

## Svelte

`import { Timeline, TimelineItem } from "opui-css/svelte"`

- `TimelineItem` slot snippets: `children`, `label` and `marker`.

### Example: Basics

```svelte
<script lang="ts">
  import { Timeline, TimelineItem } from "opui-css/svelte"
</script>

<Timeline>
  <TimelineItem datetime="2026-08-04" label="Whoops fixes" time="Aug 4, 2026">
    <p>Faster search and fewer double pokes from your drummer.</p>
  </TimelineItem>
  <TimelineItem
    datetime="2026-09-12"
    label="Saved setlists"
    time="Sep 12, 2026"
  >
    <p>Save your setlists with cute names and share them with the band.</p>
  </TimelineItem>
  <TimelineItem
    datetime="2026-10-01"
    label="Gig planner and a faster wall"
    time="Oct 1, 2026"
  >
    <p>Reminders for every gig, and a wall that loads three times faster.</p>
  </TimelineItem>
</Timeline>
```

## Vue

`import { Timeline, TimelineItem } from "opui-css/vue"`

- `TimelineItem` named slots: `label` and `marker`. Fill one with `<template #label>`.

### Example: Basics

```vue
<script setup lang="ts">
import { Timeline, TimelineItem } from "opui-css/vue"
</script>

<template>
  <Timeline>
    <TimelineItem datetime="2026-08-04" label="Whoops fixes" time="Aug 4, 2026">
      <p>Faster search and fewer double pokes from your drummer.</p>
    </TimelineItem>
    <TimelineItem
      datetime="2026-09-12"
      label="Saved setlists"
      time="Sep 12, 2026"
    >
      <p>Save your setlists with cute names and share them with the band.</p>
    </TimelineItem>
    <TimelineItem
      datetime="2026-10-01"
      label="Gig planner and a faster wall"
      time="Oct 1, 2026"
    >
      <p>Reminders for every gig, and a wall that loads three times faster.</p>
    </TimelineItem>
  </Timeline>
</template>
```
