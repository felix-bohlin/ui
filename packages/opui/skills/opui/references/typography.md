# Typography

Text styles: classes on single elements, or .ui-rich-text around content.

- CSS: `opui-css/css/components/typography.css` and `opui-css/css/components/link.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/typography.md), [Astro](https://opui.dev/astro/components/typography.md), [Nunjucks](https://opui.dev/nunjucks/components/typography.md), [React](https://opui.dev/react/components/typography.md), [Solid](https://opui.dev/solid/components/typography.md), [Svelte](https://opui.dev/svelte/components/typography.md), [Vue](https://opui.dev/vue/components/typography.md).

## Typography (CSS only)

### Parts

- `.ui-rich-text` (root): Classless typography for uncontrolled child markup.

### Classes

- Blockquote: `.ui-blockquote`. Quoted block with a start border.
- Caption: `.ui-caption`. Muted supporting text.
- Code block: `pre.ui-code-block`. Monospace preformatted block.
- Colors: `critical` (`.ui-critical`), `info` (`.ui-info`), `neutral` (`.ui-neutral`), `success` (`.ui-success`), `warning` (`.ui-warning`). Tone of `.ui-swatch`, and the text color of `.ui-p`, `.ui-caption` and `.ui-overline`. Without it, the swatch takes the palette accent of the scope it sits in.
- Heading: `h1` (`.ui-h1`), `h2` (`.ui-h2`), `h3` (`.ui-h3`), `h4` (`.ui-h4`), `h5` (`.ui-h5`), `h6` (`.ui-h6`). Heading styles for any element.
- Heading group: `.ui-hgroup`. Groups an overline, heading, and optional body copy.
- Icon: `.ui-icon`. Sizes an inline `svg` to `--ui-icon-size` and keeps it from shrinking in a flex row.
- Inline: `abbr` (`.ui-abbr`), `cite` (`.ui-cite`), `del` (`.ui-del`), `dfn` (`.ui-dfn`), `ins` (`.ui-ins`), `kbd` (`.ui-kbd`), `mark` (`.ui-mark`), `s` (`.ui-s`), `samp` (`.ui-samp`), `small` (`.ui-small`), `sub` (`.ui-sub`), `sup` (`.ui-sup`), `u` (`.ui-u`), `var` (`.ui-var`). Inline text element utilities.
- Link: `.ui-link`. Link styles outside `.ui-rich-text`. On hover and focus, the underline gets thicker. The color gets darker in light mode and lighter in dark mode.
- Not rich text: `.ui-not-rich-text`. Ends the `.ui-rich-text` styles inside it.
- Overline: `.ui-overline`. Small uppercase label text.
- Paragraph: `.ui-p`. Body paragraph styling.
- Sizes: `large` (`.ui-large`), `medium` (default), `small` (`.ui-small`). Size modifiers on `.ui-p` and `.ui-icon`. An icon reads `--ui-icon-size-small` and `--ui-icon-size-large`.
- Swatch: `.ui-swatch`. A small colored dot for a legend, in `--_swatch-bg-color`, the palette accent of its tone or scope.
- Tabular nums: `.ui-tabular-nums`. Digits of one width, so numbers line up in a column of prices or stats.

### Notes

- Astro, Nunjucks and Vue: Add the classes to elements in your templates.
- React, Solid and Svelte: Add the classes to elements in your markup.

## Accessibility

- Hide a decorative [`svg.ui-icon`](https://opui.dev/html/components/typography.md#icon) with `aria-hidden="true"`.
- A [`.ui-swatch`](https://opui.dev/html/components/typography.md#swatch) has no text: a screen reader only gets the words next to it.
- Give a [code block](https://opui.dev/html/components/typography.md#code-block) that scrolls sideways `tabindex="0"`, `role="region"` and a unique `aria-label`, so a keyboard can scroll it.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### typography.css

- `--_flow-after`: Multiple of `--_flow-gap` below a rich text heading when `--ui-rich-text-heading-margin-block-end` is unset: 1 for `h1`, 0.75 for `h2` and 0.5 for `h3` to `h6`. Default: `1`.
- `--_flow-before`: Multiple of `--_flow-gap` above a rich text heading when `--ui-rich-text-heading-margin-block-start` is unset: 3 for `h1` and `h2`, 2 for `h3` and 1.5 for `h4` to `h6`. Default: `3`.
- `--_flow-gap`: Space between blocks in `.ui-rich-text`. Heading, `hr` and `figure` margins are multiples of it. Default: `round(var(--ui-rich-text-flow-gap, 1.25em), var(--ui-rhythm-step))`.
- `--_swatch-bg-color`: Fill of `.ui-swatch`: the accent of the color class on the swatch or of the surrounding severity scope. Default: `--ui-palette-accent`.

Outputs: `--_count-digits`, `--_font-scale`, `--_line-height`, `--_margin-block-start` and `--_start-digits`.

### link.css

- `--_ease`: Easing of the hover and focus color transition. Default: `--ui-ease`.
- `--_hover-text-color`: Text color of a hovered or focused link. Default: `--ui-link-hover-text-color`, then `light-dark(oklch(from var(--_text-color) calc(l * 0.8) c h), oklch(from var(--_text-color) calc(l * 1.15) c h))`.
- `--_motion`: Motion multiplier for the hover and focus color transition. `0` turns it off. Default: `--ui-motion`.
- `--_text-color`: Text and underline color of `.ui-link` and of links without a `ui-` class in `.ui-rich-text`. Default: `--ui-primary-text`.

Outputs: `--_duration`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width`, `--ui-border-width-large`, `--ui-code-bg-color`, `--ui-code-block-bg-color`, `--ui-code-block-text-color`, `--ui-code-border-color`, `--ui-code-text-color`, `--ui-color-scheme`, `--ui-contrast`, `--ui-critical-text`, `--ui-duration`, `--ui-ease`, `--ui-focus-border-width`, `--ui-focus-highlight`, `--ui-focus-ring-width`, `--ui-font-family-body`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-heading`, `--ui-font-family-kbd`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h1`, `--ui-font-size-h2`, `--ui-font-size-h3`, `--ui-font-size-h4`, `--ui-font-size-h5`, `--ui-font-size-h6`, `--ui-font-size-large`, `--ui-font-size-small`, `--ui-font-weight-emphasis`, `--ui-font-weight-heading`, `--ui-icon-size`, `--ui-icon-size-large`, `--ui-icon-size-small`, `--ui-info`, `--ui-kbd-bg-color`, `--ui-kbd-border-color`, `--ui-kbd-font-size`, `--ui-kbd-font-weight`, `--ui-kbd-text-color`, `--ui-letter-spacing-caps`, `--ui-letter-spacing-display`, `--ui-letter-spacing-heading`, `--ui-line-height-compact`, `--ui-link-focus`, `--ui-link-font-weight`, `--ui-link-hover-text-color`, `--ui-link-visited-text-color`, `--ui-motion`, `--ui-on-focus-highlight`, `--ui-on-inverse`, `--ui-palette-accent`, `--ui-palette-text`, `--ui-primary-text`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-rhythm-step`, `--ui-rich-text-flow-gap`, `--ui-rich-text-heading-margin-block-end`, `--ui-rich-text-heading-margin-block-start`, `--ui-rich-text-line-height`, `--ui-space-2`, `--ui-space-4`, `--ui-space-5`, `--ui-success-text`, `--ui-surface-inverse`, `--ui-text`, `--ui-text-strong`, `--ui-text-subtle`, `--ui-underline-hover-thickness`, `--ui-underline-offset`, `--ui-underline-offset-small` and `--ui-underline-thickness`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Variants

```html
<h1 class="ui-h1">Heading 1</h1>
<h2 class="ui-h2">Heading 2</h2>
<h3 class="ui-h3">Heading 3</h3>
<h4 class="ui-h4">Heading 4</h4>
<h5 class="ui-h5">Heading 5</h5>
<h6 class="ui-h6">Heading 6</h6>
<p class="ui-p ui-large">Body Large</p>
<p class="ui-p">Body</p>
<p class="ui-p ui-small">Body Small</p>
<p class="ui-overline">Overline</p>
<p class="ui-caption">Caption</p>
```

## Astro

There is no Astro component. Use the classes in your markup.

### Example: Variants

```astro
<h1 class="ui-h1">Heading 1</h1>
<h2 class="ui-h2">Heading 2</h2>
<h3 class="ui-h3">Heading 3</h3>
<h4 class="ui-h4">Heading 4</h4>
<h5 class="ui-h5">Heading 5</h5>
<h6 class="ui-h6">Heading 6</h6>
<p class="ui-p ui-large">Body Large</p>
<p class="ui-p">Body</p>
<p class="ui-p ui-small">Body Small</p>
<p class="ui-overline">Overline</p>
<p class="ui-caption">Caption</p>
```

## Nunjucks

There is no Nunjucks component. Use the classes in your markup.

### Example: Variants

```njk
<h1 class="ui-h1">Heading 1</h1>
<h2 class="ui-h2">Heading 2</h2>
<h3 class="ui-h3">Heading 3</h3>
<h4 class="ui-h4">Heading 4</h4>
<h5 class="ui-h5">Heading 5</h5>
<h6 class="ui-h6">Heading 6</h6>
<p class="ui-p ui-large">Body Large</p>
<p class="ui-p">Body</p>
<p class="ui-p ui-small">Body Small</p>
<p class="ui-overline">Overline</p>
<p class="ui-caption">Caption</p>
```

## React

There is no React component. Use the classes in your markup.

### Example: Variants

```tsx
export default function Variants() {
  return (
    <>
      <h1 className="ui-h1">Heading 1</h1>
      <h2 className="ui-h2">Heading 2</h2>
      <h3 className="ui-h3">Heading 3</h3>
      <h4 className="ui-h4">Heading 4</h4>
      <h5 className="ui-h5">Heading 5</h5>
      <h6 className="ui-h6">Heading 6</h6>
      <p className="ui-p ui-large">Body Large</p>
      <p className="ui-p">Body</p>
      <p className="ui-p ui-small">Body Small</p>
      <p className="ui-overline">Overline</p>
      <p className="ui-caption">Caption</p>
    </>
  )
}
```

## Solid

There is no Solid component. Use the classes in your markup.

### Example: Variants

```tsx
/** @jsxImportSource @solidjs/web */
export default function Variants() {
  return (
    <>
      <h1 class="ui-h1">Heading 1</h1>
      <h2 class="ui-h2">Heading 2</h2>
      <h3 class="ui-h3">Heading 3</h3>
      <h4 class="ui-h4">Heading 4</h4>
      <h5 class="ui-h5">Heading 5</h5>
      <h6 class="ui-h6">Heading 6</h6>
      <p class="ui-p ui-large">Body Large</p>
      <p class="ui-p">Body</p>
      <p class="ui-p ui-small">Body Small</p>
      <p class="ui-overline">Overline</p>
      <p class="ui-caption">Caption</p>
    </>
  )
}
```

## Svelte

There is no Svelte component. Use the classes in your markup.

### Example: Variants

```svelte
<h1 class="ui-h1">Heading 1</h1>
<h2 class="ui-h2">Heading 2</h2>
<h3 class="ui-h3">Heading 3</h3>
<h4 class="ui-h4">Heading 4</h4>
<h5 class="ui-h5">Heading 5</h5>
<h6 class="ui-h6">Heading 6</h6>
<p class="ui-p ui-large">Body Large</p>
<p class="ui-p">Body</p>
<p class="ui-p ui-small">Body Small</p>
<p class="ui-overline">Overline</p>
<p class="ui-caption">Caption</p>
```

## Vue

There is no Vue component. Use the classes in your markup.

### Example: Variants

```vue
<template>
  <h1 class="ui-h1">Heading 1</h1>
  <h2 class="ui-h2">Heading 2</h2>
  <h3 class="ui-h3">Heading 3</h3>
  <h4 class="ui-h4">Heading 4</h4>
  <h5 class="ui-h5">Heading 5</h5>
  <h6 class="ui-h6">Heading 6</h6>
  <p class="ui-p ui-large">Body Large</p>
  <p class="ui-p">Body</p>
  <p class="ui-p ui-small">Body Small</p>
  <p class="ui-overline">Overline</p>
  <p class="ui-caption">Caption</p>
</template>
```
