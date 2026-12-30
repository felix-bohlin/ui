# Tabs

Tabs that switch between panels of related content, built on radio inputs.

- CSS: `opui-css/css/components/tabs.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/tabs.md), [Astro](https://opui.dev/astro/components/tabs.md), [Nunjucks](https://opui.dev/nunjucks/components/tabs.md), [React](https://opui.dev/react/components/tabs.md), [Solid](https://opui.dev/solid/components/tabs.md), [Svelte](https://opui.dev/svelte/components/tabs.md), [Vue](https://opui.dev/vue/components/tabs.md).

## Tabs

### Parts

- `.ui-tabs` (root): Container element.
- `.ui-input` (`TabsItem`): A visually hidden radio input that holds a tab's state. The tab is its label and covers it, so in a browser test click the label, or the input with `{ force: true }` in Playwright.
- `.ui-label` (`TabsLabel`): A tab.
- `.ui-panel` (`TabsPanel`): The panel of the selected tab.

### Props and modifiers

- `defaultValue` (React and Solid): `string`. The `value` of the tab selected at the start, when `value` is omitted.
- `name`: `string`, `.ui-input[name]`. The name shared by the tab inputs. Generated when omitted.
- `onValueChange` (React and Solid): `(value: string) => void`. Called with the `value` of the tab when one is selected.
- `orientation`: `"horizontal"` (default), `"vertical"` (`.ui-vertical`). The orientation of the tabs. `vertical` stacks them in a column at the inline start, with the panel beside them.
- `overflow`: `"scroll"` (default), `"wrap"` (`.ui-overflow-wrap`). What the tabs do when they don't fit. `scroll` keeps them on one row and scrolls it sideways, and `wrap` wraps them onto more rows. Vertical tabs ignore it: long labels wrap within the column.
- `role`: `string`, `[role="radiogroup"]`. Makes tabs without panels a radio group, which `aria-label` names. Tabs with panels take no role: the root holds the panels, and a radio group holds only radios.
- `stretch`: `boolean`, `.ui-stretch`. Shares the width of the tabs between the labels, so they fill the row in equal columns, or wider ones where a label needs more. Vertical tabs ignore it.
- `value` (Astro, Nunjucks, React and Solid): `string`. The `value` of the selected tab. The item whose `value` matches is checked, and the items' own `checked` is ignored.
- `variant`: `"filled"` (`.ui-filled`), `"line"` (`.ui-line`), `"outlined"` (`.ui-outlined`), `"tonal"` (default). The variant to use. The default `tonal` tabs sit on a tonal track and the selected tab is a raised pill.

### Slots

- `default`: The tab items.

Model: `value` (`string`), the `value` of the selected tab. Astro, Nunjucks, React and Solid `value`, Svelte `bind:value`, Vue `v-model`.

### Notes

- HTML: Each tab is three elements, in this order: `input.ui-input[type="radio"]`, `label.ui-label` and `.ui-panel`.
- Astro and Nunjucks: `value` selects the item whose `value` matches on the server. After that the selection lives in the inputs: read it from the form, or listen for `change` in a script.
- React and Solid: Use `value` with `onValueChange`, or `defaultValue`. Without them the items keep their own state, and `onValueChange` still reports changes.
- Svelte: Bind `value` to control the selection. Bound to `undefined`, it takes the tab that starts checked. A `value` passed without `bind:` is a starting value: the tabs keep the selection themselves until you pass another.
- Vue: Bind `v-model` to control the selection: each item binds its radio with `v-model`, like a set of native radios. Without it, the items keep their own state.

## TabsItem

### Parts

- `input.ui-input` (root): The radio input for a tab, followed by the tab and the panel.

### Props and modifiers

- `checked`: `boolean`, `[checked]`. Selects the tab.
- `id`: `string`, `[id]`. The id of the input. Generated when omitted.
- `name`: `string`. Overrides the name shared by the tab inputs.
- `value`: `string`, `[value]`. The value of the input. The tab is selected while it matches the `value` of `Tabs`.

### Slots

- `default`: The tab and the panel.

### Notes

- React: `defaultChecked` selects the starting tab. A tab that loses its check to another one fires no `onChange` of its own, so to control the tabs, give each item a `value` and set `value` with `onValueChange` on `Tabs`. The `Tabs` value then wins and an item's own `checked` and `defaultChecked` are ignored.
- Solid: `checked` selects the starting tab. A tab that loses its check to another one fires no `change` of its own, so to control the tabs, give each item a `value` and set `value` with `onValueChange` on `Tabs`. The `Tabs` value then wins and an item's own `checked` is ignored.
- Svelte: `checked` selects the starting tab. A tab that loses its check to another one fires no `change` of its own, so to control the tabs, give each item a `value` and bind `value` on `Tabs`. The `Tabs` value then wins and an item's own `checked` is ignored.
- Vue: `checked` selects the starting tab. A tab that loses its check to another one fires no `change` of its own, so to control the tabs, give each item a `value` and bind `v-model` on `Tabs`. The `Tabs` value then wins and an item's own `checked` is ignored.

## TabsLabel

### Parts

- `label.ui-label` (root): The tab.

### Props and modifiers

- `for` (Astro, HTML, Nunjucks, Solid, Svelte and Vue): `string`, `[for]`. The id of the input it labels. Set by the item.
- `htmlFor` (React): `string`. The id of the input it labels, as `htmlFor` like on the element. Set by the item.

### Slots

- `default`: The tab label.

## TabsPanel

### Parts

- `.ui-panel` (root): The panel.

### Slots

- `default`: The panel content.

## Accessibility

HTML: Tabs are radios, not ARIA tabs, so screen readers announce each tab as one of the set, such as "1 of 3". Tabs with panels take no role: the root holds the panels, and a radio group holds only radios. Put `role="radiogroup"` and an `aria-label` on [tabs without panels](https://opui.dev/html/components/tabs.md#without-panels).

Astro, Nunjucks, React, Solid, Svelte and Vue: Tabs are radios, not ARIA tabs, so screen readers announce each tab as one of the set, such as "1 of 3". Tabs with panels take no role: the root holds the panels, and a radio group holds only radios. Make [tabs without panels](https://opui.dev/html/components/tabs.md#without-panels) a radio group with `role="radiogroup"` and name it with `aria-label`. `Tabs` warns in development when that group has no name.

| Element | Attribute | Description |
| --- | --- | --- |
| `input` | `name` | Groups the radio buttons together for exclusive selection. |
| `input` | `checked` | Selects the tab that is open initially. |
| `label` | `for` | Names the radio button after the tab. |

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the selected tab, then to the focusable elements in its panel, then out of the tabs. The other tabs aren't tab stops. |
| `Up Arrow`, `Down Arrow`, `Left Arrow`, `Right Arrow` | Moves focus to the previous or next tab and selects it, wrapping around at the ends (Safari stops at the first and the last). Left and Right follow the reading direction in Chromium and Firefox; Safari always takes Left as the previous tab. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### tabs.css

- `--_accent`: Color of the selected label, and of the indicator of `.ui-line`. Default: `--ui-tabs-accent`, then `--ui-text-strong`.
- `--_ease`: Easing of the transitions and focus ring. Default: `--ui-ease`.
- `--_indicator-bg-color`: Color of the line under the selected tab. `.ui-line` reads `--ui-tabs-indicator-bg-color` and falls back to `--_accent`. Default: `transparent`.
- `--_indicator-size`: Thickness of the line under the selected tab. Default: `--ui-tabs-indicator-size`, then `--ui-border-width-large`.
- `--_inset`: Gap between the track edge and the selected tab's background. `0px` in `.ui-line`. Default: `calc(var(--ui-tabs-selected-inset, var(--ui-space-1)) - var(--_track-border-width))`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_padding-inline`: Inline padding of a tab. Default: `--ui-tabs-padding-inline`, then `--ui-space-4`.
- `--_panel-gap`: Space between the tab list and the panel. Default: `--ui-space-2`.
- `--_radius`: Corner radius of the track. The selected tab's radius is reduced by `--_inset` and `--_track-border-width`. Default: `--ui-tabs-radius`, then `--ui-control-radius`, then `--ui-radius`.
- `--_selected-bg-color`: Background of the selected tab. The variant classes set it. Default: `--ui-tabs-selected-bg-color`, then `light-dark(var(--ui-surface), oklch(from var(--ui-text-strong) l c h / var(--ui-state-selected-alpha-accent)))`.
- `--_selected-border-color`: Border color of the selected tab, so the pill reaches 3:1 against the track. `.ui-filled` sets it to `--ui-control-border-color-filled`, `transparent` when the theme doesn't set it, and `.ui-line` and `.ui-outlined` to `transparent`. Default: `--ui-tabs-selected-border-color`, then `--ui-control-border-color`, then `--ui-field-border-color`.
- `--_selected-radius`: Corner radius of the selected tab, so the corners nest. Default: `--ui-tabs-selected-radius`, then `calc(var(--_radius) - var(--_inset) - var(--_track-border-width))`.
- `--_selected-shadow`: Shadow of the selected tab. `.ui-line` and `.ui-outlined` remove it. Default: `--ui-shadow-selected`.
- `--_selected-text-color`: Text color of the selected tab. `.ui-filled` sets it to `--ui-on-selected-strong`. Default: `--_accent`.
- `--_size`: Least height of a tab. `auto` in `.ui-line` and `.ui-vertical`. Default: `--ui-tabs-size`, then `auto`.
- `--_text-color`: Text color of the unselected tabs. Default: `--ui-tabs-text-color`, then `--ui-text-subtle`.
- `--_track-bg-color`: Background of each tab label, which together make the track behind the selected pill. Default: `--ui-tabs-bg-color`, then `--ui-surface-tonal`.
- `--_track-border-color`: Border color of the track. `.ui-outlined` sets it to `--ui-control-border-color`, or `--ui-border-color` when the theme doesn't set it. Default: `--ui-tabs-border-color`, then `transparent`.
- `--_track-border-width`: Border width of the track. `0px` in `.ui-line`. Default: `--ui-border-width`.

Outputs: `--_duration`, `--_focus-ring-duration`, `--_indicator-duration` and `--_panel-padding`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-width`, `--ui-border-width-large`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-radius`, `--ui-duration`, `--ui-duration-fast`, `--ui-ease`, `--ui-ease-move`, `--ui-field-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-control`, `--ui-font-weight-emphasis`, `--ui-line-height-body`, `--ui-motion`, `--ui-on-selected-strong`, `--ui-radius`, `--ui-selected-strong`, `--ui-shadow-selected`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-tonal`, `--ui-tabs-accent`, `--ui-tabs-bg-color`, `--ui-tabs-border-color`, `--ui-tabs-divider-border-width`, `--ui-tabs-font-weight`, `--ui-tabs-gap`, `--ui-tabs-indicator-bg-color`, `--ui-tabs-indicator-size`, `--ui-tabs-line-size`, `--ui-tabs-padding-inline`, `--ui-tabs-radius`, `--ui-tabs-selected-bg-color`, `--ui-tabs-selected-border-color`, `--ui-tabs-selected-inset`, `--ui-tabs-selected-radius`, `--ui-tabs-size`, `--ui-tabs-text-color`, `--ui-text-strong` and `--ui-text-subtle`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<div class="ui-tabs">
  <input
    checked
    class="ui-input"
    id="tabs-basics-1"
    name="basic-tabs"
    type="radio"
  />
  <label for="tabs-basics-1" class="ui-label">Profile</label>
  <div class="ui-panel">Profile settings and information.</div>
  <input class="ui-input" id="tabs-basics-2" name="basic-tabs" type="radio" />
  <label for="tabs-basics-2" class="ui-label">Settings</label>
  <div class="ui-panel">General account settings.</div>
  <input class="ui-input" id="tabs-basics-3" name="basic-tabs" type="radio" />
  <label for="tabs-basics-3" class="ui-label">Notifications</label>
  <div class="ui-panel">Manage your notifications.</div>
</div>
```

## Astro

`import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/astro"`

### Example: Basics

```astro
---
import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/astro"
---

<Tabs name="basic-tabs">
  <TabsItem checked>
    <TabsLabel>Profile</TabsLabel>
    <TabsPanel>Profile settings and information.</TabsPanel>
  </TabsItem>
  <TabsItem>
    <TabsLabel>Settings</TabsLabel>
    <TabsPanel>General account settings.</TabsPanel>
  </TabsItem>
  <TabsItem>
    <TabsLabel>Notifications</TabsLabel>
    <TabsPanel>Manage your notifications.</TabsPanel>
  </TabsItem>
</Tabs>
```

## Nunjucks

`{% from "opui/index.njk" import Tabs, TabsItem, TabsLabel, TabsPanel %}`

### Example: Basics

```njk
{% from "opui/index.njk" import Tabs, TabsItem, TabsLabel, TabsPanel %}

{% call Tabs({ name: "basic-tabs" }) %}
  {% call TabsItem({ checked: true }) %}
    {% call TabsLabel() %}Profile{% endcall %}
    {% call TabsPanel() %}Profile settings and information.{% endcall %}
  {% endcall %}
  {% call TabsItem() %}
    {% call TabsLabel() %}Settings{% endcall %}
    {% call TabsPanel() %}General account settings.{% endcall %}
  {% endcall %}
  {% call TabsItem() %}
    {% call TabsLabel() %}Notifications{% endcall %}
    {% call TabsPanel() %}Manage your notifications.{% endcall %}
  {% endcall %}
{% endcall %}
```

## React

`import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/react"`

- Client components (`"use client"`): `Tabs`, `TabsItem` and `TabsLabel`.

### Example: Basics

```tsx
import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/react"

export default function Basics() {
  return (
    <Tabs name="basic-tabs">
      <TabsItem defaultChecked>
        <TabsLabel>Profile</TabsLabel>
        <TabsPanel>Profile settings and information.</TabsPanel>
      </TabsItem>
      <TabsItem>
        <TabsLabel>Settings</TabsLabel>
        <TabsPanel>General account settings.</TabsPanel>
      </TabsItem>
      <TabsItem>
        <TabsLabel>Notifications</TabsLabel>
        <TabsPanel>Manage your notifications.</TabsPanel>
      </TabsItem>
    </Tabs>
  )
}
```

## Solid

`import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/solid"

export default function Basics() {
  return (
    <Tabs name="basic-tabs">
      <TabsItem defaultChecked>
        <TabsLabel>Profile</TabsLabel>
        <TabsPanel>Profile settings and information.</TabsPanel>
      </TabsItem>
      <TabsItem>
        <TabsLabel>Settings</TabsLabel>
        <TabsPanel>General account settings.</TabsPanel>
      </TabsItem>
      <TabsItem>
        <TabsLabel>Notifications</TabsLabel>
        <TabsPanel>Manage your notifications.</TabsPanel>
      </TabsItem>
    </Tabs>
  )
}
```

## Svelte

`import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/svelte"`

- Hydration: `bind:value` on `Tabs`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```svelte
<script lang="ts">
  import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/svelte"
</script>

<Tabs name="basic-tabs">
  <TabsItem defaultChecked>
    <TabsLabel>Profile</TabsLabel>
    <TabsPanel>Profile settings and information.</TabsPanel>
  </TabsItem>
  <TabsItem>
    <TabsLabel>Settings</TabsLabel>
    <TabsPanel>General account settings.</TabsPanel>
  </TabsItem>
  <TabsItem>
    <TabsLabel>Notifications</TabsLabel>
    <TabsPanel>Manage your notifications.</TabsPanel>
  </TabsItem>
</Tabs>
```

## Vue

`import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/vue"`

- Hydration: `v-model` on `Tabs`. The bound value only updates on the client. The native control still changes and submits with its form. Without hydration: Read the value from the form instead.

### Example: Basics

```vue
<script setup lang="ts">
import { Tabs, TabsItem, TabsLabel, TabsPanel } from "opui-css/vue"
</script>

<template>
  <Tabs name="basic-tabs">
    <TabsItem checked>
      <TabsLabel>Profile</TabsLabel>
      <TabsPanel>Profile settings and information.</TabsPanel>
    </TabsItem>
    <TabsItem>
      <TabsLabel>Settings</TabsLabel>
      <TabsPanel>General account settings.</TabsPanel>
    </TabsItem>
    <TabsItem>
      <TabsLabel>Notifications</TabsLabel>
      <TabsPanel>Manage your notifications.</TabsPanel>
    </TabsItem>
  </Tabs>
</template>
```
