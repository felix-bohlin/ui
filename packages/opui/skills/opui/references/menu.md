# Menu

A popover list of actions or links.

- CSS: `opui-css/css/components/menu.css`, `opui-css/css/components/list.css` and `opui-css/css/components/popover.css`.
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

- `align`: `"center"` (`.ui-align-center`), `"end"` (`.ui-align-end`), `"start"` (default). Which edge of the trigger the menu lines up with. `center` centers it on the trigger.
- Anchor position area (HTML): `--ui-anchor-position-area`, default `"self-block-end span-self-inline-end"`. Any valid `position-area` value. Overrides the side and alignment classes. The `self-` keywords follow the menu's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.
- `bordered`: `boolean`, `.ui-bordered`. Adds a border between the items.
- `dense`: `boolean`, `.ui-dense`. Packs the items tighter.
- `id`: `string`. The id of the menu, which the trigger's `commandfor` points at. Required.
- `items` (Astro, HTML, Nunjucks and Svelte): `MenuItem[]`. The items, as `{ borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item's `<a>` or `<button>`, like `type: "submit"` with `form` for an item that submits a form.
- `items` (React): `MenuItem<ComponentType<any>>[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Next's `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next's `Link`, are typed. `Menu` is a client component, so a Server Component can't pass it a function such as `Link`: write those items as `ListItem` children, which take `as` too. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- `items` (Solid): `MenuItem<Component<any>>[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Solid Router's `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router's `A`, are typed. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- `items` (Vue): `MenuItem[]`. The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Nuxt's `NuxtLink`, which gets the `href`. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item's `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.
- Items (HTML): `borderTop` (`li.ui-border-top`), `close` (`li > button[command="hide-popover"]`), `critical` (`li.ui-critical`), `current` (`li > [aria-current]:not([aria-current="false"])`), `disabled` (`li > button[disabled], li > a[aria-disabled="true"]`), `keepOpen` (`li > [data-keep-open]`). The item states. `current` marks the current page or choice with a check, `aria-current="page"` on a link and `"true"` on a button. `close` closes the whole menu on click, also from a submenu, and only plain button items take it. A link, and a submit or reset button, closes it through `opui-css/elements/menu.js` unless it has `keepOpen`. A disabled link has no `href`.
- `orientation`: `"horizontal"` (`.ui-horizontal`), `"vertical"` (default). The orientation of the element. `horizontal` lays the items out in a row, for short labels such as emoji.
- `popover`: `"auto"` (default), `"manual"` (`[popover="manual"]`). The popover type. With `manual`, Esc and a click outside don't close the menu, and opening another menu doesn't either.
- `side`: `"block-end"` (default), `"block-start"` (`.ui-block-start`), `"inline-end"` (`.ui-inline-end`), `"inline-start"` (`.ui-inline-start`). The side of the trigger the menu opens on.
- Trigger (HTML): `button[commandfor][command="toggle-popover"]`. Opens the menu. `commandfor` is the menu id.

### Slots

- `default`: The items, such as `ListItem`s.

### Notes

- HTML: Items are built like `List` items: icons in `.ui-start`, the text in `.ui-text` and shortcuts in `.ui-end`. Open the menu with a button that has `commandfor` set to the menu id and `command="toggle-popover"`. Give the `<menu>` `focusgroup="menu"`, or `"menu inline"` with `.ui-horizontal`, for the arrow keys in Chromium. Import `opui-css/elements/close-on-navigate.js` to close open menus when the page navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link, or on a submit or reset button, and to return focus to a submenu's item after Esc.
- Astro and Vue: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command="hide-popover"` and `commandfor` with the menu's `id`, as the button items of `items` have.
- Nunjucks: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. The macro renders no script: load `opui-css/elements/close-on-navigate.js` on the page to close open menus when it navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link item, or on an item that submits or resets a form, and to return focus to a submenu's item after Esc. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command="hide-popover"` and `commandfor` with the menu's `id`, as the button items of `items` have.
- React and Solid: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onClick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command="hide-popover"` and `commandfor` with the menu's `id`, as the button items of `items` have.
- Svelte: Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onclick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command="hide-popover"` and `commandfor` with the menu's `id`, as the button items of `items` have.

## Accessibility

### Role & attributes

A `<menu>` of buttons and links, not an ARIA `role="menu"`. Its `focusgroup="menu"` (`"menu inline"` in a horizontal menu) gives the items the arrow keys in Chromium and keeps the list role.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | From the trigger, moves into the open menu, because the browser puts a popover opened with `commandfor` right after its trigger in the focus order. In Chromium, which has `focusgroup`, the menu is one tab stop: Tab moves to the item focused last, or the first one, and the next Tab moves out of the menu. In Firefox and Safari, it moves to the next item, skipping disabled ones, and after the last one, out of the menu. The menu stays open. |
| `Shift` + `Tab` | Moves back to the trigger, in Chromium from any item and in Firefox and Safari through the previous items. The menu stays open. |
| `Enter` | On the trigger, opens or closes the menu, and focus stays on the trigger. On an item, runs it or follows its link, and an item that closes the menu returns focus to the trigger. A submenu item opens its submenu. |
| `Space` | Works like Enter on the trigger and on button items. A link item ignores it. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | In Chromium, move to the previous or next item, skipping disabled ones, and from the last item to the first and back. In a horizontal menu, Left Arrow and Right Arrow do this instead. Firefox and Safari don't have `focusgroup` yet, so there the arrow keys don't move focus. |
| `Home`, `End` | In Chromium, move to the first or the last item. Firefox and Safari don't move focus. |
| `Esc` | Closes the menu and returns focus to the trigger. In a submenu, it closes only the submenu and returns focus to the submenu's item, through `opui-css/elements/menu.js`. A menu with `popover="manual"` stays open. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### menu.css

- `--_bg-color`: The background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_divider-border-color`: Color of the item separators. Default: `--ui-border-color`.
- `--_divider-gap`: Room the lines between items take, with the line in its middle. Smaller in `.ui-dense`. Default: `calc(2 * var(--ui-menu-divider-gap, var(--ui-list-divider-gap, var(--ui-space-2))))`.
- `--_item-min-block-size`: Least height of the items. Default: `--ui-menu-item-size`, then `--ui-list-item-size`, then `--ui-control-size`.
- `--_item-padding-block`: Vertical padding of the items. Default: `--ui-menu-item-padding-block`, then `--ui-list-item-padding-block`, then `--ui-space-2`.
- `--_min-block-size`: Height a popover menu keeps when space is tight, unless its content is shorter. Without `calc-size()`, it applies only below or above the trigger, once neither side fits.
- `--_min-inline-size`: Minimum width. A popover menu is also at least as wide as its invoker. Default: `--ui-menu-min-inline-size`, then `12rem`.
- `--_padding-block`: Vertical padding of the menu, which also places its scroll shadows. Default: `--ui-menu-padding-block`, then `--ui-space-1`.
- `--_padding-inline`: Horizontal padding between the edge of the menu and its items. Default: `--ui-menu-padding-inline`, then `0px`.
- `--_radius`: The corner radius. Default: `--ui-menu-radius`, then `--ui-radius`.
- `--_scroll-shadow`: The shadow at an edge of a scrolling menu with more beyond it. Default: `--ui-shadow-scroll`.

Outputs: `--_hover-bg-color`, `--_hover-text-color`, `--_margin-inline`, `--_offset` and `--_selected-shadow`.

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

### popover.css

- `--_bg-color`: The background. Default: `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. Default: `--ui-surface-image-raised`, then `none`.
- `--_border-color`: The edge color. Default: `--ui-border-color-raised`, then `--ui-border-color`.
- `--_border-width`: The border width. Default: `--ui-border-width`.
- `--_max-block-size`: Maximum height. Default: `60dvb`.
- `--_max-inline-size`: Maximum width, capped to the viewport minus `--_offset` at both ends. Default: `24rem`.
- `--_min-block-size`: Height it keeps when space is tight, unless its content is shorter. Without `calc-size()`, it applies only below or above the trigger, once neither side fits. Default: `min(12rem, 40dvb)`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_offset`: Gap between the popover and its trigger. Default: `--ui-space-1`.
- `--_padding`: Padding around the content. Default: `--ui-space-3`.
- `--_radius`: The corner radius. Default: `--ui-radius`.
- `--_shadow`: The shadow. Default: `--ui-shadow-overlay`.

Outputs: `--_duration`, `--_ease`, `--_ease-move`, `--_fit-max-block-size`, `--_margin-block`, `--_margin-inline`, `--_position-area`, `--_side` and `--_span`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-choice-size`, `--ui-choice-size-small`, `--ui-contrast`, `--ui-control-size`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-duration-fast`, `--ui-duration-slow`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-focus-ring-inset`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-kbd`, `--ui-font-size-caption`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-check`, `--ui-icon-size`, `--ui-icon-size-small`, `--ui-line-height-compact`, `--ui-list-bg-color`, `--ui-list-border-width`, `--ui-list-divider-gap`, `--ui-list-item-font-size`, `--ui-list-item-gap`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-border-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-padding-block`, `--ui-list-item-padding-inline`, `--ui-list-item-radius`, `--ui-list-item-size`, `--ui-list-padding-block`, `--ui-menu-divider-gap`, `--ui-menu-heading-font-size`, `--ui-menu-item-padding-block`, `--ui-menu-item-size`, `--ui-menu-min-inline-size`, `--ui-menu-padding-block`, `--ui-menu-padding-inline`, `--ui-menu-radius`, `--ui-motion`, `--ui-on-selected`, `--ui-palette-accent`, `--ui-palette-text`, `--ui-primary`, `--ui-radius`, `--ui-radius-small`, `--ui-selected`, `--ui-selected-strong`, `--ui-shadow-overlay`, `--ui-shadow-scroll`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-selected-alpha-accent`, `--ui-surface-filled`, `--ui-surface-image-raised`, `--ui-surface-overlay`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-small`, `--ui-switch-track-inline-size-small`, `--ui-text`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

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
<menu class="ui-menu" focusgroup="menu" id="menu-basics-1" popover>
  <li>
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <span class="ui-text">Edit</span>
      <span class="ui-end">
        <kbd>Ctrl+E</kbd>
      </span>
    </button>
  </li>
  <li>
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <span class="ui-text">Duplicate</span>
      <span class="ui-end">
        <kbd>Ctrl+D</kbd>
      </span>
    </button>
  </li>
  <li>
    <button disabled type="button">
      <span class="ui-text">Archive</span>
    </button>
  </li>
  <li>
    <a href="/guide/getting-started/">
      <span class="ui-text">Help</span>
    </a>
  </li>
  <li class="ui-border-top ui-critical">
    <button type="button" command="hide-popover" commandfor="menu-basics-1">
      <span class="ui-text">Delete</span>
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
