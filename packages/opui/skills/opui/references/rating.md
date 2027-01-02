# Rating

A star rating: a meter that shows a score, or radios that collect one.

- CSS: `opui-css/css/components/rating.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/rating.md), [Astro](https://opui.dev/astro/components/rating.md), [Nunjucks](https://opui.dev/nunjucks/components/rating.md), [React](https://opui.dev/react/components/rating.md), [Solid](https://opui.dev/solid/components/rating.md), [Svelte](https://opui.dev/svelte/components/rating.md), [Vue](https://opui.dev/vue/components/rating.md).

## Rating

### Parts

- `.ui-rating` (root): A `<meter>` for a read-only score, or a `<fieldset>` of radios for input.
- `<legend>` (prop `label`): The label of the input.
- `input[value="0"]` (prop `clearLabel`): Clears the rating. Drawn as a muted icon, left out with `required`.
- `input[type="radio"]` (prop `starLabel`, model): A star, one per value from `1` to `max`.
- `::after`: The checked and total count, such as `3/5`. Hidden from screen readers.

### Props and modifiers

- `clearLabel`: `string`, default `"No rating"`. The accessible name of the radio that clears the rating. Not rendered with `required`.
- `defaultValue` (React and Solid): `number | string`. The starting score of the meter or the star checked at the start, when `value` is omitted.
- `disabled`: `boolean`, `fieldset[disabled]`. Disables the input.
- `error`: `boolean`, `input[aria-invalid="true"]`. Marks the radios invalid and tints the empty stars.
- `label`: `string`. The `<legend>` of the input, or the `aria-label` of the meter. Include the score in a meter label.
- `lang`: `string`. The language of the `<fieldset>` or the `<meter>`, which picks the plural form of `starLabel` with `Intl.PluralRules`. Without it, the rating picks the English form.
- `max`: `number | string`, `[max]`, `--_max`, default `5`. Number of stars.
- `name`: `string`. Renders the input: a `<fieldset>` of radios with this name. Without it, a read-only `<meter>`.
- `onValueChange` (React and Solid): `(value: number) => void`. Called with the `value` of the star when one is picked, or `0` for the clear radio.
- `required`: `boolean`, `input[required]`. Adds a required mark after the legend, requires a star and drops the clear radio.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`). The size of the element.
- `starLabel`: `{ few?: string | undefined; many?: string | undefined; one?: string | undefined; other: string; two?: string | undefined; zero?: string | undefined; }`, default `{ one: "{count} star", other: "{count} stars" }`. The accessible name of each star radio: a template per plural category of `lang` (`zero`, `one`, `two`, `few`, `many` and `other`), with `{count}` where the number goes. A category without a template takes `other`. Use it to translate.

Model: `value` (`number | string`), the score of the meter, fractions included, or the checked star of the input. Astro, Nunjucks, React and Solid `value`, Svelte `bind:value`, Vue `v-model`.

### Notes

- HTML: Add `.ui-rating` to a `<meter>` with `max` and `value`, or to a `<fieldset>` with a `<legend>` and one radio per star.
- Astro and Nunjucks: Extra attributes go to the `<fieldset>` or the `<meter>`, except `aria-describedby` and `aria-invalid`, which go to every radio.
- React: Use `value` with `onValueChange`, or `defaultValue`. Without them the radios keep their own state, and `onValueChange` still reports changes. Unsetting `max` after a render leaves an empty `style` attribute on the root, which React never removes. Nothing on screen changes.
- Solid: Use `value` with `onValueChange`, or `defaultValue`. Without them the radios keep their own state, and `onValueChange` still reports changes.
- Svelte: Bind the input with `bind:value`.
- Vue: Bind the input with `v-model`.

## Accessibility

- Screen readers may read a meter as a percentage: put the score in the label.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus into the input, to the checked radio, or to the first one when none is checked. The next Tab leaves it. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | Moves to the previous or next star and checks it. Left and Right follow the reading direction. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### rating.css

- `--_accent`: Color of the filled stars. Default: `--ui-rating-accent`, then `--ui-warning`.
- `--_clear-bg-color`: Color of the clear icon before the input stars. Default: `--ui-text-subtle`.
- `--_clear-hover-bg-color`: Color of the hovered clear icon. Default: `--ui-text`.
- `--_clear-image`: The icon of the clear radio before the input stars, as an image used as a mask. Default: `--ui-icon-clear`.
- `--_ease`: Easing of the fill transition. Default: `--ui-ease`.
- `--_empty-bg-color`: Color of the empty star outlines. An invalid input tints it with `--ui-invalid`. Default: `--ui-field-border-color`.
- `--_max`: Number of stars a meter is wide, for browsers without typed `attr()`. The compat layer sets it for a `max` from 1 to 10, and the components set it when `max` isn't `5`. Default: `5`.
- `--_motion`: Motion multiplier for the fill transition. Default: `--ui-motion`.
- `--_size`: Size of one star. `--ui-control-size-x-small` on an input, and on an input at least `--ui-target-min-size`, so every radio is a large enough target at any density; `.ui-small` and `.ui-large` set the next size down and up. Default: `--ui-icon-size`.
- `--_star-empty-image`: The outline mask an empty star is drawn with, so empty stars differ from filled ones by shape as well as color. A meter needs typed `attr()` for it, and draws its empty stars with `--_star-image` without it. Default: `--ui-icon-rating-empty`.
- `--_star-image`: The mask a filled star is drawn with. Default: `--ui-icon-rating`.

Outputs: `--_duration`, `--_fill-bg-color` and `--_fill-image`.

## Theme tokens

The stylesheets read `--ui-border-width`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-duration`, `--ui-ease`, `--ui-field-border-color`, `--ui-field-label-font-size`, `--ui-field-label-font-weight`, `--ui-field-label-line-height`, `--ui-field-label-text-color`, `--ui-field-required-text-color`, `--ui-font-size-caption`, `--ui-icon-clear`, `--ui-icon-rating`, `--ui-icon-rating-empty`, `--ui-icon-size`, `--ui-icon-size-large`, `--ui-icon-size-small`, `--ui-invalid`, `--ui-motion`, `--ui-radius-small`, `--ui-rating-accent`, `--ui-space-1`, `--ui-space-2`, `--ui-state-disabled-opacity`, `--ui-target-min-size`, `--ui-text`, `--ui-text-subtle` and `--ui-warning`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<meter
  aria-label="Rated 4.5 out of 5"
  class="ui-rating"
  max="5"
  value="4.5"
></meter>
```

## Astro

`import { Rating } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Rating } from "opui-css/astro"
---

<Rating label="Rated 4.5 out of 5" value={4.5} />
```

## Nunjucks

`{% from "opui/index.njk" import Rating %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Rating %}

{{ Rating({ label: "Rated 4.5 out of 5", value: 4.5 }) }}
```

## React

`import { Rating } from "opui-css/react"`

- Client components (`"use client"`): `Rating`.

### Example: Basics

```tsx
import { Rating } from "opui-css/react"

export default function Basics() {
  return <Rating defaultValue={4.5} label="Rated 4.5 out of 5" />
}
```

## Solid

`import { Rating } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Rating } from "opui-css/solid"

export default function Basics() {
  return <Rating defaultValue={4.5} label="Rated 4.5 out of 5" />
}
```

## Svelte

`import { Rating } from "opui-css/svelte"`

- Hydration: `bind:value` on `Rating`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```svelte
<script lang="ts">
  import { Rating } from "opui-css/svelte"
</script>

<Rating label="Rated 4.5 out of 5" value={4.5} />
```

## Vue

`import { Rating } from "opui-css/vue"`

- Hydration: `v-model` on `Rating`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```vue
<script setup lang="ts">
import { Rating } from "opui-css/vue"
</script>

<template>
  <Rating label="Rated 4.5 out of 5" :value="4.5" />
</template>
```
