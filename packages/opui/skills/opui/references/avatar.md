# Avatar

An image, initials or icon that stands for a person or an entity.

- CSS: `opui-css/css/components/avatar.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/avatar.md), [Astro](https://opui.dev/astro/components/avatar.md), [Nunjucks](https://opui.dev/nunjucks/components/avatar.md), [React](https://opui.dev/react/components/avatar.md), [Solid](https://opui.dev/solid/components/avatar.md), [Svelte](https://opui.dev/svelte/components/avatar.md), [Vue](https://opui.dev/vue/components/avatar.md).

## Avatar

### Parts

- `.ui-avatar` (root): Container element.
- `<img>` (prop `label`, prop `src`): The avatar image. Its `alt` is `label`.

### Props and modifiers

- `aria-label`: `string`. The accessible name of a link or button avatar, instead of `label`. A link or button needs one of `label`, `aria-label` and `aria-labelledby`.
- `aria-labelledby`: `string`. The id of the element that names a link or button avatar, instead of `label`.
- `as` (Astro, Nunjucks and Svelte): `"a" | "button" | "div"`, default `"div"`. The element to render. Defaults to `"a"` with `href`.
- `as` (React): `"a" | "button" | "div" | ComponentType<any>`, default `"div"`. The element to render, or the link component of your router with `href`, such as Next's `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next's `Link`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Solid): `"a" | "button" | "div" | Component<any>`, default `"div"`. The element to render, or the link component of your router with `href`, such as Solid Router's `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router's `A`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `as` (Vue): `"a" | "button" | "div" | Component`, default `"div"`. The element to render, or the link component of your router with `href`, such as Nuxt's `NuxtLink`, which gets the `href`. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.
- `disabled`: `boolean`. Disables a button avatar. A link avatar drops its `href` and gets `role="link"` and `aria-disabled="true"` instead.
- `href`: `string`. The link to use. Renders an `<a>`, and a `<div>` when it's `undefined`.
- `label`: `string`. The name of the person or thing: the `alt` of the image, or visually hidden text next to the letters or icon. Leave it out when the name is shown next to the avatar, which then is decorative. A link or button avatar needs it.
- `shape`: `"circle"` (default), `"rounded"` (`.ui-rounded`), `"squared"` (`.ui-squared`), `"squircle"` (`.ui-squircle`). The shape of the avatar.
- `size`: `"large"` (`.ui-large`), `"medium"` (default), `"small"` (`.ui-small`), `"x-small"` (`.ui-x-small`). The size of the element.
- `src`: `string`. The image source. Replaces the content. Without it, the avatar shows its content, so a missing photo falls back to the letters.
- State (HTML): `button` (`button[disabled]`), `link` (`a[aria-disabled="true"]`). Disables a button avatar. A link avatar, which can't take `disabled`, drops its `href` and takes `role="link"` and `aria-disabled="true"` instead.
- `variant`: `"filled"` (default), `"outlined"` (`.ui-outlined`), `"tonal"` (`.ui-tonal`). The variant to use. `filled` is the primary color, `outlined` the border color with no fill and `tonal` the primary tint.

### Slots

- `default`: Letters or an icon, when there's no image. They are hidden from assistive technology: `label` names the avatar. In Chromium, letters too wide for the avatar shrink to fit.

## AvatarGroup

### Parts

- `.ui-avatar-group` (root): A group of overlapping avatars.

### Props and modifiers

- `aria-label` (HTML, Nunjucks and Vue): `string`, `[aria-label]`. The accessible name of the group. Give it one, or `aria-labelledby`.
- `aria-label` (Astro, React, Solid and Svelte): `string`. The accessible name of the group. The types require it, or `aria-labelledby`.
- `aria-labelledby`: `string`. The id of the element that names the group, instead of `aria-label`.
- `role`: `string`, default `"group"`. The `role` of the root. A passed role replaces `group`.

### Slots

- `default`: The avatars.

### Notes

- HTML: The root needs `role="group"` and an `aria-label`.

## Accessibility

- HTML: Give an image the name as `alt`. Hide initials and icons with `aria-hidden="true"` and put the name after them in a `.ui-sr-only` element.
- Astro, Nunjucks, React, Solid, Svelte and Vue: `label` is the avatar's name: the `alt` of an image, or visually hidden text after initials or an icon, which are hidden from assistive technology.
- HTML: Next to the visible name, leave the name out and give an image `alt=""`: the avatar is decorative.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Next to the visible name, leave `label` out: the avatar is decorative.
- A link or button avatar needs a name. Initials stand in for a photo, so the name is the person's, not the letters.

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### avatar.css

- `--_bg-color`: The background. An avatar with an `img` is always transparent. Default: `--ui-avatar-bg-color`, then `--ui-primary`.
- `--_font-size`: The font size of initials. Set by the size classes. Default: `--ui-avatar-font-size`, then `--ui-font-size-body`.
- `--_icon-size`: The maximum width of an `svg`. Set by `.ui-x-small` and `.ui-small`. Default: `--ui-icon-size-large`.
- `--_margin`: How much avatars in a `.ui-avatar-group` overlap. Set on the group. Default: `--ui-space-2`.
- `--_outline-color`: The ring around each avatar in a `.ui-avatar-group`. Set on the group. Default: `--ui-avatar-border-color`, then `--ui-surface`.
- `--_outline-width`: Width of the ring around each avatar in a `.ui-avatar-group`. Set on the group. Default: `--ui-border-width-large`.
- `--_outlined-border-color`: The border of `.ui-outlined`. Default: `--ui-border-color`.
- `--_size`: The width and height. Set by the size classes, which read `--ui-avatar-size-small` and `--ui-avatar-size-large` first. Default: `--ui-avatar-size`, then `--ui-control-size`.
- `--_text-color`: The text and icon color. Default: `--ui-avatar-text-color`, then `--ui-on-primary`.
- `--_tonal-bg-color`: The background of `.ui-tonal`. Default: `--ui-primary-tonal`, then `--ui-palette-tonal`.
- `--_tonal-text-color`: The text and icon color of `.ui-tonal`. Default: `--ui-on-primary-tonal`, then `--ui-palette-on-tonal`.

## Theme tokens

The stylesheets read `--ui-avatar-bg-color`, `--ui-avatar-border-color`, `--ui-avatar-font-size`, `--ui-avatar-font-size-large`, `--ui-avatar-font-size-small`, `--ui-avatar-font-size-x-small`, `--ui-avatar-size`, `--ui-avatar-size-large`, `--ui-avatar-size-small`, `--ui-avatar-size-x-small`, `--ui-avatar-text-color`, `--ui-border-color`, `--ui-border-width`, `--ui-border-width-large`, `--ui-control-size`, `--ui-control-size-large`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-large`, `--ui-font-size-small`, `--ui-icon-size`, `--ui-icon-size-large`, `--ui-icon-size-small`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-palette-on-tonal`, `--ui-palette-tonal`, `--ui-primary`, `--ui-primary-tonal`, `--ui-radius-round`, `--ui-radius-small`, `--ui-space-2`, `--ui-state-disabled-opacity`, `--ui-surface` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Image

```html
<div class="ui-avatar">
  <img src="/photos/kinga-headstock.png" alt="Kinga Headstock" />
</div>

<div class="ui-avatar">
  <img src="/photos/scott-humbucker.png" alt="Scott Humbucker" />
</div>

<div class="ui-avatar">
  <img src="/photos/adam-groove.png" alt="Adam Groove" />
</div>
```

## Astro

`import { Avatar, AvatarGroup } from "opui-css/astro"`

### Example: Image

```astro
---
import { Avatar } from "opui-css/astro"
---

<Avatar label="Kinga Headstock" src="/photos/kinga-headstock.png" />

<Avatar label="Scott Humbucker" src="/photos/scott-humbucker.png" />

<Avatar label="Adam Groove" src="/photos/adam-groove.png" />
```

## Nunjucks

`{% from "opui/index.njk" import Avatar, AvatarGroup %}`

### Example: Image

```njk
{% from "opui/index.njk" import Avatar %}

{{ Avatar({ label: "Kinga Headstock", src: "/photos/kinga-headstock.png" }) }}

{{ Avatar({ label: "Scott Humbucker", src: "/photos/scott-humbucker.png" }) }}

{{ Avatar({ label: "Adam Groove", src: "/photos/adam-groove.png" }) }}
```

## React

`import { Avatar, AvatarGroup } from "opui-css/react"`

### Example: Image

```tsx
import { Avatar } from "opui-css/react"

export default function Image() {
  return (
    <>
      <Avatar label="Kinga Headstock" src="/photos/kinga-headstock.png" />

      <Avatar label="Scott Humbucker" src="/photos/scott-humbucker.png" />

      <Avatar label="Adam Groove" src="/photos/adam-groove.png" />
    </>
  )
}
```

## Solid

`import { Avatar, AvatarGroup } from "opui-css/solid"`

### Example: Image

```tsx
/** @jsxImportSource @solidjs/web */
import { Avatar } from "opui-css/solid"

export default function Image() {
  return (
    <>
      <Avatar label="Kinga Headstock" src="/photos/kinga-headstock.png" />

      <Avatar label="Scott Humbucker" src="/photos/scott-humbucker.png" />

      <Avatar label="Adam Groove" src="/photos/adam-groove.png" />
    </>
  )
}
```

## Svelte

`import { Avatar, AvatarGroup } from "opui-css/svelte"`

### Example: Image

```svelte
<script lang="ts">
  import { Avatar } from "opui-css/svelte"
</script>

<Avatar label="Kinga Headstock" src="/photos/kinga-headstock.png" />

<Avatar label="Scott Humbucker" src="/photos/scott-humbucker.png" />

<Avatar label="Adam Groove" src="/photos/adam-groove.png" />
```

## Vue

`import { Avatar, AvatarGroup } from "opui-css/vue"`

### Example: Image

```vue
<script setup lang="ts">
import { Avatar } from "opui-css/vue"
</script>

<template>
  <Avatar label="Kinga Headstock" src="/photos/kinga-headstock.png" />

  <Avatar label="Scott Humbucker" src="/photos/scott-humbucker.png" />

  <Avatar label="Adam Groove" src="/photos/adam-groove.png" />
</template>
```
