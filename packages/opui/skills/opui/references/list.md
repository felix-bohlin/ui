# List

Rows of similar items, like contacts, files or settings, with icons, controls and links.

- CSS: `opui-css/css/components/list.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/list.md), [Astro](https://opui.dev/astro/components/list.md), [Nunjucks](https://opui.dev/nunjucks/components/list.md), [React](https://opui.dev/react/components/list.md), [Solid](https://opui.dev/solid/components/list.md), [Svelte](https://opui.dev/svelte/components/list.md), [Vue](https://opui.dev/vue/components/list.md).

## List

### Parts

- `ul.ui-list` (root): Container element.
- `<li>` (`ListItem`): A list item.

### Props and modifiers

- `as`: `"ol" | "ul"`, default `"ul"`. The element to render. Use `ol` when the order is the content, like a ranking or steps.
- `bordered`: `boolean`, `.ui-bordered`. Adds a border between list items.
- `dense`: `boolean`, `.ui-dense`. Packs the items tighter.
- `flush`: `boolean`, `.ui-flush`. Removes the inline padding of the items and the block padding of the list.
- `role`: `string`, default `"list"`. The `role` of the `<ul>`, such as `listbox`. `list` keeps Safari announcing a list.
- `variant`: `"filled"` (default), `"tonal"` (`.ui-tonal`), `"transparent"` (`.ui-transparent`). The variant to use.

### Slots

- `default`: The list items.

## ListItem

### Parts

- `<li>` (root): The list item.
- `<a>, <button>, <label>` (prop `as`, prop `choice`, prop `href`): The clickable row, rendered by `as`, `href` or `choice`.
- `.ui-actions` (slot `actions`, slot `start-actions`): Buttons or a checkbox beside the clickable row, before or after it, since a link or a button can't contain them. The hover and selected colors fill the whole item.
- `.ui-start` (slot `start`): Optional content at the start, such as an icon or avatar.
- `.ui-text`: The text content.
- `<p> or <span>` (prop `label`, slot `label`): The label, the first line: a `<span>` in a `<button>` or `<label>` row, a `<p>` elsewhere.
- `<p> or <span>` (prop `description`, slot `description`): Supporting text, the second line.
- `.ui-end` (slot `end`): Optional content at the end, such as a value, or a button when the item isn't clickable.
- `.ui-icon-checked` (slot `icon-checked`): Your own check, shown at the end while the row is selected or current. In a `Menu` or a listbox it replaces the default check.

### Props and modifiers

- `as` (Astro, Nunjucks and Svelte): `"a" | "button"`. The element to render inside the `<li>`: `"a"` or `"button"`. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`.
- `as` (React): `"a" | "button" | ComponentType<any>`. The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Next's `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next's `Link`, are typed. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Solid): `"a" | "button" | Component<any>`. The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Solid Router's `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router's `A`, are typed. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Vue): `"a" | "button" | Component`. The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Nuxt's `NuxtLink`, which gets the `href`. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `borderBottom`: `boolean`, `.ui-border-bottom`. Adds a border below the item, such as the last one. In a `bordered` list, only the last item gets it, since the list draws the lines between items.
- `borderTop`: `boolean`, `.ui-border-top`. Adds a border above the item.
- `choice`: `"checkbox"` (`label.ui-checkbox`), `"radio"` (`label.ui-radio`), `"switch"` (`label.ui-switch`). Wraps the content in a `<label>` for a checkbox, radio or switch. Can't be combined with `as` or `href`.
- `color`: `"critical"` (`.ui-critical`). Optional colors. `critical` marks a destructive item in a [Menu](/components/menu).
- `disabled`: `boolean`. Disables a button item. A link item drops its `href` and gets `role="link"` and `aria-disabled="true"` instead.
- `for` (Astro, Nunjucks, Solid, Svelte and Vue): `string`. The `for` attribute of the `<label>` when `choice` is set.
- `href`: `string`. The link to use. Renders an `<a>` inside the `<li>`. `undefined` renders a static item, or a `<button>` with `as="button"`.
- `htmlFor` (React): `string`. The `for` attribute of the `<label>` when `choice` is set, as `htmlFor` like on the element.
- `inset`: `boolean`, `.ui-inset`. Aligns the text with items that have start content.
- State (HTML): `current` (`[aria-current]`), `disabled` (`[disabled]`), `disabledLink` (`[aria-disabled="true"]`), `selected` (`[role="option"][aria-selected="true"]`). Highlights the current item, or dims a disabled one. `[disabled]` and `[aria-disabled="true"]` go on the `<a>` or `<button>` (a `<label>` row dims when its input is disabled); `[aria-current]` (any value but `false`, like `page` on a link or `true` on a button) on the `<a>`, `<button>` or `<label>`; `[aria-selected="true"]` on an `<li role="option">`, which gets a check at the end in a `role="listbox"` list.

### Slots

- `actions`: Buttons after the element set by `as`, `href` or `choice`, such as a favorite or delete button.
- `default`: More content inside `.ui-text`, after the label and description, or all the content when there's neither.
- `start-actions`: A button or a checkbox before the element set by `as`, `href` or `choice`, such as a play button.
- `submenu`: A submenu `Menu`, rendered inside the `<li>` after the element set by `as`.

### Notes

- HTML: To make the item interactive, wrap the content in an `<a>`, `<button>` or `<label>`.
- Astro, Nunjucks, Solid, Svelte and Vue: With `as` or `href`, attributes that aren't props go to the `<a>` or `<button>`, like `aria-current`, `target` or `style`, and `type` to the `<button>`. Without them, and with `choice`, they go to the `<li>`. `class` always goes to the `<li>`.
- React: With `as` or `href`, attributes that aren't props go to the `<a>` or `<button>`, like `aria-current`, `target` or `style`, and `type` to the `<button>`. Without them, and with `choice`, they go to the `<li>`. `className` always goes to the `<li>`.

## Accessibility

- Keep `role="list"` for Safari.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the next link, button or control in the list. Disabled items are skipped, and radio items that share a `name` are one tab stop, at the checked one. |
| `Enter` | Follows a link item or activates a button item. |
| `Space` | Activates a button item, checks or unchecks a checkbox or switch item, and checks a radio item. A link item ignores it. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | On a radio item, moves focus to the previous or next radio item with the same `name` and checks it, wrapping around at the ends (Safari stops at the first and the last). Left and Right follow the reading direction in Chromium and Firefox; Safari always takes Left as the previous item. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### list.css

- `--_actions-margin-inline`: Room between the edge of a clickable item and the buttons beside it in `.ui-actions`. `0` in `.ui-flush`. Default: `--ui-space-2`.
- `--_bg-color`: Background of the list and its items. `.ui-transparent` and `.ui-tonal` set it. Default: `--ui-list-bg-color`, then `--ui-surface-filled`.
- `--_check-image`: The check on the selected item of a `.ui-menu`, a `[role="listbox"]` list or a select picker, as an image used as a mask in the text color. Default: `--ui-icon-check`.
- `--_description-text-color`: Text color of the description paragraph in an item, and `--ui-on-selected` on a selected or current row when a theme sets it. Default: `--ui-text-subtle`.
- `--_divider-border-color`: Color of the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom`, mixed with 20% `--ui-text-strong` in `.ui-tonal`. Default: `--ui-border-color`.
- `--_divider-gap`: Room the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom` take, with the line in its middle. A menu reads `--ui-menu-divider-gap` first. Smaller in `.ui-dense`. Default: `calc(2 * var(--ui-list-divider-gap, var(--ui-space-2)))`.
- `--_hover-bg-color`: Background of hovered items. Default: `--ui-list-item-hover-bg-color`, then `oklch(from var(--ui-primary) l c h / var(--ui-state-hover-alpha-accent))`.
- `--_hover-text-color`: Text color of hovered items. When a theme leaves `--ui-list-item-hover-text-color` unset, items keep their own color. Critical `Menu` items set it to their own color. Default: `--ui-list-item-hover-text-color`.
- `--_item-ease`: Easing of the row transitions. Default: `--ui-ease`.
- `--_item-gap`: Gap between the content of an item. Smaller in `.ui-dense`. Default: `--ui-list-item-gap`, then `--ui-space-4`.
- `--_item-min-block-size`: Least height of items and options. A menu reads `--ui-menu-item-size` first. Dense lists set their own. Default: `--ui-list-item-size`, then `--ui-control-size`.
- `--_item-padding-block`: Vertical padding of items and options. A menu reads `--ui-menu-item-padding-block` first. Dense lists set their own. Default: `--ui-list-item-padding-block`, then `--ui-space-2`.
- `--_item-padding-inline`: Horizontal padding of items, headings and options. Default: `--ui-list-item-padding-inline`, then `--ui-space-4`.
- `--_motion`: Motion multiplier for the row transitions of a `.ui-list`. `0` turns them off. A `Menu` and a select picker read their own.
- `--_padding-inline`: Horizontal padding between the edge of the list and its items. A `Menu` and the select picker set it from `--ui-menu-padding-inline`. The lines between items reach past it to the edges. Default: `0px`.
- `--_radius`: The corner radius of a `.ui-list`, `0` when the list is a direct child of a `Card`, `Accordion` or `Dialog`, which round and clip it themselves. Default: `--ui-radius`.
- `--_selected-bg-color`: Background of selected and current items and options, stronger than `--_hover-bg-color`. With more contrast it is `--_hover-bg-color`, so the text keeps 7:1, and the bar marks the row. Default: `--ui-selected`, then `oklch(from var(--ui-primary) l c h / var(--ui-state-selected-alpha-accent))`.
- `--_selected-indicator-bg-color`: Color of the bar on the start edge of selected and current items and options, which marks them without relying on the fill. Default: `--ui-selected-strong`.
- `--_selected-indicator-size`: Width of the bar on selected and current items. Default: `--ui-border-width-large`.
- `--_selected-text-color`: Text color of a chosen select option and its description. A select sets it from `--ui-select-selected-text-color` first. When neither is set, the option keeps its own color. Default: `--ui-on-selected`.
- `--_start-image-size`: Width of a square image in `.ui-start`. Default: `3.5rem`.
- `--_start-size`: Maximum size of leading and trailing icons, and the indent of `.ui-inset` items. Smaller in `.ui-dense`. Default: `--ui-icon-size`.
- `--_start-video-size`: Height of a video in `.ui-start`, which keeps a 16:9 ratio. Default: `4rem`.

Outputs: `--_font-size`, `--_icon-size`, `--_item-duration`, `--_selected-indicator-offset`, `--_selected-shadow`, `--_size` and `--_text-color`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width`, `--ui-border-width-large`, `--ui-choice-size`, `--ui-choice-size-small`, `--ui-control-size`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-duration-fast`, `--ui-ease`, `--ui-focus-ring-inset`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-kbd`, `--ui-font-size-caption`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-check`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-line-height-compact`, `--ui-list-bg-color`, `--ui-list-border-width`, `--ui-list-divider-gap`, `--ui-list-item-font-size`, `--ui-list-item-gap`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-border-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-padding-block`, `--ui-list-item-padding-inline`, `--ui-list-item-radius`, `--ui-list-item-size`, `--ui-list-padding-block`, `--ui-menu-divider-gap`, `--ui-menu-heading-font-size`, `--ui-menu-item-padding-block`, `--ui-menu-item-size`, `--ui-menu-min-inline-size`, `--ui-menu-padding-block`, `--ui-menu-padding-inline`, `--ui-menu-radius`, `--ui-motion`, `--ui-on-selected`, `--ui-palette-accent`, `--ui-palette-text`, `--ui-primary`, `--ui-radius`, `--ui-radius-small`, `--ui-selected`, `--ui-selected-strong`, `--ui-shadow-scroll`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-selected-alpha-accent`, `--ui-surface-filled`, `--ui-surface-overlay`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-small`, `--ui-switch-track-inline-size-small`, `--ui-text`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<ul class="ui-list" role="list">
  <li>
    <div class="ui-text">
      <p>Gig poster.pdf</p>
    </div>
  </li>
  <li>
    <div class="ui-text">
      <p>Band logo pack.pdf</p>
      <p>
        Our logo in every color, with the bass drawn way bigger than the drum
        kit, at last.
      </p>
    </div>
  </li>
  <li>
    <div class="ui-text">
      <p>Photos</p>
    </div>
    <div class="ui-end">100+</div>
  </li>
</ul>
```

## Astro

`import { List, ListItem } from "opui-css/astro"`

- `ListItem` named slots: `actions`, `description`, `end`, `icon-checked`, `label`, `start`, `start-actions` and `submenu`. Fill one with `slot="actions"` on a child.

### Example: Basics

```astro
---
import { List, ListItem } from "opui-css/astro"
---

<List>
  <ListItem label="Gig poster.pdf" />
  <ListItem
    description="Our logo in every color, with the bass drawn way bigger than the drum kit, at last."
    label="Band logo pack.pdf"
  />
  <ListItem label="Photos">
    <Fragment slot="end">100+</Fragment>
  </ListItem>
</List>
```

## Nunjucks

`{% from "opui/index.njk" import List, ListItem %}`

- `ListItem` named slots: `slots.actions`, `slots.description`, `slots.end`, `slots.iconChecked`, `slots.label`, `slots.start`, `slots.startActions` and `slots.submenu`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import List, ListItem %}

{% call List() %}
  {{ ListItem({ label: "Gig poster.pdf" }) }}
  {{ ListItem({
    description: "Our logo in every color, with the bass drawn way bigger than the drum kit, at last.",
    label: "Band logo pack.pdf"
  }) }}
  {{ ListItem({ label: "Photos", slots: { end: "100+" } }) }}
{% endcall %}
```

## React

`import { List, ListItem } from "opui-css/react"`

- `ListItem` slot props (`ReactNode`): `actions`, `children`, `description`, `end`, `iconChecked`, `label`, `start`, `startActions` and `submenu`.

### Example: Basics

```tsx
import { List, ListItem } from "opui-css/react"

export default function Basics() {
  return (
    <List>
      <ListItem label="Gig poster.pdf" />
      <ListItem
        description="Our logo in every color, with the bass drawn way bigger than the drum kit, at last."
        label="Band logo pack.pdf"
      />
      <ListItem end="100+" label="Photos" />
    </List>
  )
}
```

## Solid

`import { List, ListItem } from "opui-css/solid"`

- `ListItem` slot props (`JSX.Element`): `actions`, `children`, `description`, `end`, `iconChecked`, `label`, `start`, `startActions` and `submenu`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { List, ListItem } from "opui-css/solid"

export default function Basics() {
  return (
    <List>
      <ListItem label="Gig poster.pdf" />
      <ListItem
        description="Our logo in every color, with the bass drawn way bigger than the drum kit, at last."
        label="Band logo pack.pdf"
      />
      <ListItem end="100+" label="Photos" />
    </List>
  )
}
```

## Svelte

`import { List, ListItem } from "opui-css/svelte"`

- `ListItem` slot snippets: `actions`, `children`, `description`, `end`, `iconChecked`, `label`, `start`, `startActions` and `submenu`.

### Example: Basics

```svelte
<script lang="ts">
  import { List, ListItem } from "opui-css/svelte"
</script>

<List>
  <ListItem label="Gig poster.pdf" />
  <ListItem
    description="Our logo in every color, with the bass drawn way bigger than the drum kit, at last."
    label="Band logo pack.pdf"
  />
  <ListItem label="Photos">
    {#snippet end()}100+{/snippet}
  </ListItem>
</List>
```

## Vue

`import { List, ListItem } from "opui-css/vue"`

- `ListItem` named slots: `actions`, `description`, `end`, `icon-checked`, `label`, `start`, `start-actions` and `submenu`. Fill one with `<template #actions>`.

### Example: Basics

```vue
<script setup lang="ts">
import { List, ListItem } from "opui-css/vue"
</script>

<template>
  <List>
    <ListItem label="Gig poster.pdf" />
    <ListItem
      description="Our logo in every color, with the bass drawn way bigger than the drum kit, at last."
      label="Band logo pack.pdf"
    />
    <ListItem label="Photos">
      <template #end>100+</template>
    </ListItem>
  </List>
</template>
```
