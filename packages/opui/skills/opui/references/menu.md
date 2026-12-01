# Menu

A popover list of actions or links.

- CSS: `opui-css/css/components/menu.css` and `opui-css/css/components/list.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/menu.md), [Astro](https://opui.dev/astro/components/menu.md), [Nunjucks](https://opui.dev/nunjucks/components/menu.md), [React](https://opui.dev/react/components/menu.md), [Solid](https://opui.dev/solid/components/menu.md), [Svelte](https://opui.dev/svelte/components/menu.md), [Vue](https://opui.dev/vue/components/menu.md).

## Menu

### Parts

- `menu.ui-menu[popover]` (root): The menu surface, a popover anchored to its trigger.
- `li.ui-heading`: A group heading. HTML and CSS only.
- `<li>`: An item, holding a `<button>` or an `<a>` with `href`. Rendered from `items`, or a `ListItem` in the default slot.
- `.ui-start`: Optional content at the start, such as an icon.
- `.ui-text`: The label (`label` on an item).
- `.ui-end`: Optional content at the end, such as a shortcut in a `<kbd>` (`shortcut` on an item).
- `.ui-icon-checked` (slot `icon-checked`): Your own check on the current item, which replaces the default check. The `icon-checked` slot puts it on every item from `items`.

### Props and modifiers

- `align`: `"end"` (`.ui-align-end`), `"start"` (default). Which edge of the trigger the menu lines up with.
- Anchor position area (HTML): `--ui-anchor-position-area`, default `"self-block-end span-self-inline-end"`. Any valid `position-area` value. Overrides the side and alignment classes. The `self-` keywords follow the menu's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.
- `bordered`: `boolean`, `.ui-bordered`. Adds a border between the items.
- `dense`: `boolean`, `.ui-dense`. Packs the items tighter.
- `id`: `string`. The id of the menu, which the trigger's `commandfor` points at. Required.
- `items` (Astro, HTML, Nunjucks and Svelte): `MenuItem[]`. The items, as `{ borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, and `keepOpen` keeps the menu open on click. Other keys go to the item's `<a>` or `<button>`, like `type: "submit"` with `form` for an item that submits a form.
- `items` (React): `MenuItem[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Next's `Link`, which gets the `href`. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- `items` (Solid): `MenuItem[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Solid Router's `A`, which gets the `href`. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- `items` (Vue): `MenuItem[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Nuxt's `NuxtLink`, which gets the `href`. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- Items (HTML): `borderTop` (`li.ui-border-top`), `close` (`li > button[command="hide-popover"]`), `critical` (`li.ui-critical`), `disabled` (`li > button[disabled], li > a[aria-disabled="true"]`), `keepOpen` (`li > [data-keep-open]`). The item states. `close` closes the whole menu on click, also from a submenu, and only plain button items take it. A link, and a submit or reset button, closes it through `opui-css/elements/menu.js` unless it has `keepOpen`. A disabled link has no `href`.
- `orientation`: `"horizontal"` (`.ui-horizontal`), `"vertical"` (default). The orientation of the element. `horizontal` lays the items out in a row, for short labels such as emoji.
- `popover`: `"auto"` (default), `"manual"` (`[popover="manual"]`). The popover type. With `manual`, Esc and a click outside don't close the menu, and opening another menu doesn't either.
- `side`: `"block-end"` (default), `"block-start"` (`.ui-block-start`), `"inline-end"` (`.ui-inline-end`), `"inline-start"` (`.ui-inline-start`). The side of the trigger the menu opens on.
- Trigger (HTML): `button[commandfor][command="toggle-popover"]`. Opens the menu. `commandfor` is the menu id.

### Slots

- `default`: The items, such as `ListItem`s.

### Notes

- HTML: Items are built like `List` items: icons in `.ui-start`, the text in `.ui-text` and shortcuts in `.ui-end`. Open the menu with a button that has `commandfor` set to the menu id and `command="toggle-popover"`. Import `opui-css/elements/close-on-navigate.js` to close open menus when the page navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link, or on a submit or reset button.
- Astro and Vue: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too.
- Nunjucks: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. The macro renders no script: load `opui-css/elements/close-on-navigate.js` on the page to close open menus when it navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link item, or on an item that submits or resets a form.
- React and Solid: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onClick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too.
- Svelte: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onclick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### menu.css

- `--_bg-color`: The background. Defaults to `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. Defaults to `--ui-surface-raised-image`, `none` unless a theme sets it.
- `--_border-color`: The edge color. `--ui-border-color-raised` when a theme sets it, otherwise `--ui-border-color`.
- `--_border-width`: The border width. Defaults to `--ui-border-width`.
- `--_divider-border-color`: Color of the item separators. Defaults to `--ui-border-color`.
- `--_divider-gap`: Room the lines between items take, with the line in its middle: twice `--ui-menu-divider-gap`, which falls back to `--ui-list-divider-gap`, then `--ui-space-2`. Smaller in `.ui-dense`.
- `--_item-min-block-size`: Least height of the items. `--ui-menu-item-size`, which falls back to `--ui-list-item-size`, then `--ui-control-size`.
- `--_item-padding-block`: Vertical padding of the items. `--ui-menu-item-padding-block`, which falls back to `--ui-list-item-padding-block`, then `--ui-space-2`.
- `--_max-block-size`: Maximum height.
- `--_min-block-size`: Height a popover menu keeps when space is tight, unless its content is shorter. Needs `calc-size()`.
- `--_min-inline-size`: Minimum width. `--ui-menu-min-inline-size`, or `12rem` when a theme leaves it unset. A popover menu is also at least as wide as its invoker.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off.
- `--_offset`: Gap between a popover menu and its invoker.
- `--_padding-block`: Vertical padding of the menu, which also places its scroll shadows. `--ui-menu-padding-block`, or `--ui-space-1` when a theme leaves it unset.
- `--_padding-inline`: Horizontal padding between the edge of the menu and its items. `--ui-menu-padding-inline`, or `0px` when a theme leaves it unset.
- `--_radius`: The corner radius. Defaults to `--ui-menu-radius`, or `--ui-radius` when the theme doesn't set it.
- `--_scroll-shadow`: The shadow at an edge of a scrolling menu with more beyond it. Defaults to `--ui-shadow-scroll`.
- `--_shadow`: The shadow. Defaults to `--ui-shadow-overlay`.

Outputs: `--_duration`, `--_ease`, `--_ease-move`, `--_fit-max-block-size`, `--_hover-bg-color`, `--_hover-text-color`, `--_margin-block`, `--_margin-inline`, `--_position-area`, `--_selected-shadow`, `--_side` and `--_span`.

### list.css

- `--_bg-color`: Background of the list and its items. `--ui-list-bg-color`, or `--ui-surface-filled` when a theme leaves it unset; `.ui-transparent` and `.ui-tonal` set it.
- `--_check-image`: The check on the selected item of a `.ui-menu`, a `[role="listbox"]` list or a select picker, as an image used as a mask in the text color. Defaults to `--ui-icon-check`.
- `--_description-text-color`: Text color of the description paragraph in an item. `--ui-text-subtle`, and `--ui-on-selected` on a selected or current row when a theme sets it.
- `--_divider-border-color`: Color of the lines between items in `.ui-bordered` and on `.ui-border-top`. Defaults to `--ui-border-color`, mixed with 20% `--ui-text-strong` in `.ui-tonal`.
- `--_divider-gap`: Room the lines between items in `.ui-bordered` and on `.ui-border-top` take, with the line in its middle: twice `--ui-list-divider-gap`, or `--ui-space-4` when a theme leaves it unset; a menu reads `--ui-menu-divider-gap` first. Smaller in `.ui-dense`.
- `--_hover-bg-color`: Background of hovered items. `--ui-list-item-hover-bg-color`, or `--ui-primary` at `--ui-state-hover-alpha-accent` when a theme leaves it unset.
- `--_hover-text-color`: Text color of hovered items. `--ui-list-item-hover-text-color`; when a theme leaves it unset, items keep their own color. Critical `Menu` items set it to their own color.
- `--_item-ease`: Easing of the row transitions. Defaults to `--ui-ease`.
- `--_item-gap`: Gap between the content of an item. `--ui-list-item-gap`, or `--ui-space-4` when a theme leaves it unset. Smaller in `.ui-dense`.
- `--_item-min-block-size`: Least height of items and options. `--ui-list-item-size`, or `--ui-control-size` when a theme leaves it unset; a menu reads `--ui-menu-item-size` first. Dense lists set their own.
- `--_item-padding-block`: Vertical padding of items and options. `--ui-list-item-padding-block`, or `--ui-space-2` when a theme leaves it unset; a menu reads `--ui-menu-item-padding-block` first. Dense lists set their own.
- `--_item-padding-inline`: Horizontal padding of items, headings and options. `--ui-list-item-padding-inline`, or `--ui-space-4` when a theme leaves it unset.
- `--_motion`: Motion multiplier for the row transitions of a `.ui-list`. `0` turns them off. A `Menu` and a select picker read their own.
- `--_padding-inline`: Horizontal padding between the edge of the list and its items. `0px`; a `Menu` and the select picker set it from `--ui-menu-padding-inline`. The lines between items reach past it to the edges.
- `--_radius`: The corner radius of a `.ui-list`. Defaults to `--ui-radius`, and `0` when the list is a direct child of a `Card`, `Accordion` or `Dialog`, which round and clip it themselves.
- `--_selected-bg-color`: Background of selected and current items and options. `--ui-selected` when the theme sets it, otherwise `--ui-primary` at `--ui-state-selected-alpha-accent`, stronger than `--_hover-bg-color`. With more contrast it is `--_hover-bg-color`, so the text keeps 7:1, and the bar marks the row.
- `--_selected-indicator-bg-color`: Color of the bar on the start edge of selected and current items and options, which marks them without relying on the fill. Defaults to `--ui-selected-strong`.
- `--_selected-indicator-size`: Width of the bar on selected and current items. Defaults to `--ui-border-width-large`.
- `--_selected-text-color`: Text color of a chosen select option and its description. `--ui-on-selected`; a select sets it from `--ui-select-selected-text-color` first. When neither is set, the option keeps its own color.
- `--_start-image-size`: Width of a square image in `.ui-start`.
- `--_start-size`: Maximum size of leading and trailing icons, and the indent of `.ui-inset` items. Smaller in `.ui-dense`.
- `--_start-video-size`: Height of a video in `.ui-start`, which keeps a 16:9 ratio.

Outputs: `--_font-size`, `--_icon-size`, `--_item-duration`, `--_selected-indicator-offset`, `--_selected-shadow` and `--_size`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-choice-size`, `--ui-choice-size-small`, `--ui-control-size`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-duration-fast`, `--ui-duration-slow`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-focus-ring-inset`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-kbd`, `--ui-font-size-caption`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-check`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-line-height-compact`, `--ui-list-bg-color`, `--ui-list-border-color`, `--ui-list-border-width`, `--ui-list-divider-gap`, `--ui-list-item-font-size`, `--ui-list-item-gap`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-border-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-padding-block`, `--ui-list-item-padding-inline`, `--ui-list-item-radius`, `--ui-list-item-size`, `--ui-list-padding-block`, `--ui-menu-divider-gap`, `--ui-menu-heading-font-size`, `--ui-menu-item-padding-block`, `--ui-menu-item-size`, `--ui-menu-min-inline-size`, `--ui-menu-padding-block`, `--ui-menu-padding-inline`, `--ui-menu-radius`, `--ui-motion`, `--ui-on-selected`, `--ui-palette-accent`, `--ui-palette-text`, `--ui-primary`, `--ui-radius`, `--ui-radius-small`, `--ui-selected`, `--ui-selected-strong`, `--ui-shadow-overlay`, `--ui-shadow-scroll`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-selected-alpha-accent`, `--ui-surface-filled`, `--ui-surface-overlay`, `--ui-surface-overlay-image`, `--ui-surface-raised`, `--ui-surface-raised-image`, `--ui-surface-tonal`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-small`, `--ui-switch-track-inline-size-small`, `--ui-text`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<button
  class="ui-button ui-outlined"
  type="button"
  command="toggle-popover"
  commandfor="menu-basics-1"
>
  Options
</button>
<menu class="ui-menu" id="menu-basics-1" popover>
  <li>
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <div class="ui-text">
        <p>Edit</p>
      </div>
      <div class="ui-end">
        <kbd>Ctrl+E</kbd>
      </div>
    </button>
  </li>
  <li>
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <div class="ui-text">
        <p>Duplicate</p>
      </div>
      <div class="ui-end">
        <kbd>Ctrl+D</kbd>
      </div>
    </button>
  </li>
  <li>
    <button disabled type="button">
      <div class="ui-text">
        <p>Archive</p>
      </div>
    </button>
  </li>
  <li>
    <a href="/guide/getting-started/">
      <div class="ui-text">
        <p>Help</p>
      </div>
    </a>
  </li>
  <li class="ui-border-top ui-critical">
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <div class="ui-text">
        <p>Delete</p>
      </div>
    </button>
  </li>
</menu>

<script type="module">
  import "opui-css/elements/menu.js"
</script>
```

## Astro

`import { Menu } from "opui-css/astro"`

- `Menu` named slots: `icon-checked`. Fill one with `slot="icon-checked"` on a child.

### Example: Basics

```astro
---
import { Button, Menu } from "opui-css/astro"
---

<Button command="toggle-popover" commandfor="menu-basics-1" variant="outlined">
  Options
</Button>
<Menu
  id="menu-basics-1"
  items={[
    { label: "Edit", shortcut: "Ctrl+E" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { disabled: true, label: "Archive" },
    { href: "/guide/getting-started/", label: "Help" },
    { borderTop: true, color: "critical", label: "Delete" },
  ]}
/>
```

## Nunjucks

`{% from "opui/index.njk" import Menu %}`

- `Menu` named slots: `slots.iconChecked`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import Button, Menu %}

{% call Button({
  command: "toggle-popover",
  commandfor: "menu-basics-1",
  variant: "outlined"
}) %}
  Options
{% endcall %}
{{ Menu({
  id: "menu-basics-1",
  items: [
    { label: "Edit", shortcut: "Ctrl+E" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { disabled: true, label: "Archive" },
    { href: "/guide/getting-started/", label: "Help" },
    { borderTop: true, color: "critical", label: "Delete" }
  ]
}) }}

<script type="module">
  import "opui-css/elements/menu.js"
</script>
```

## React

`import { Menu } from "opui-css/react"`

- `Menu` slot props (`ReactNode`): `children` and `iconChecked`.
- Client components (`"use client"`): `Menu`.

### Example: Basics

```tsx
import { Button, Menu } from "opui-css/react"

export default function Basics() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="menu-basics-1"
        variant="outlined"
      >
        Options
      </Button>
      <Menu
        id="menu-basics-1"
        items={[
          { label: "Edit", shortcut: "Ctrl+E" },
          { label: "Duplicate", shortcut: "Ctrl+D" },
          { disabled: true, label: "Archive" },
          { href: "/guide/getting-started/", label: "Help" },
          { borderTop: true, color: "critical", label: "Delete" },
        ]}
      />
    </>
  )
}
```

## Solid

`import { Menu } from "opui-css/solid"`

- `Menu` slot props (`JSX.Element`): `children` and `iconChecked`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Button, Menu } from "opui-css/solid"

export default function Basics() {
  return (
    <>
      <Button
        command="toggle-popover"
        commandfor="menu-basics-1"
        variant="outlined"
      >
        Options
      </Button>
      <Menu
        id="menu-basics-1"
        items={[
          { label: "Edit", shortcut: "Ctrl+E" },
          { label: "Duplicate", shortcut: "Ctrl+D" },
          { disabled: true, label: "Archive" },
          { href: "/guide/getting-started/", label: "Help" },
          { borderTop: true, color: "critical", label: "Delete" },
        ]}
      />
    </>
  )
}
```

## Svelte

`import { Menu } from "opui-css/svelte"`

- `Menu` slot snippets: `children` and `iconChecked`.

### Example: Basics

```svelte
<script lang="ts">
  import { Button, Menu } from "opui-css/svelte"
</script>

<Button command="toggle-popover" commandfor="menu-basics-1" variant="outlined">
  Options
</Button>
<Menu
  id="menu-basics-1"
  items={[
    { label: "Edit", shortcut: "Ctrl+E" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { disabled: true, label: "Archive" },
    { href: "/guide/getting-started/", label: "Help" },
    { borderTop: true, color: "critical", label: "Delete" },
  ]}
/>
```

## Vue

`import { Menu } from "opui-css/vue"`

- `Menu` named slots: `icon-checked`. Fill one with `<template #icon-checked>`.

### Example: Basics

```vue
<script setup lang="ts">
import { Button, Menu } from "opui-css/vue"
</script>

<template>
  <Button
    command="toggle-popover"
    commandfor="menu-basics-1"
    variant="outlined"
  >
    Options
  </Button>
  <Menu
    id="menu-basics-1"
    :items="[
      { label: 'Edit', shortcut: 'Ctrl+E' },
      { label: 'Duplicate', shortcut: 'Ctrl+D' },
      { disabled: true, label: 'Archive' },
      { href: '/guide/getting-started/', label: 'Help' },
      { borderTop: true, color: 'critical', label: 'Delete' },
    ]"
  />
</template>
```
