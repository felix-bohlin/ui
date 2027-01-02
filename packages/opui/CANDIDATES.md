# Release candidates

What changed from one 6.0 release candidate to the next, for a project that already runs one. Coming from 5.x, read [MIGRATING.md](./MIGRATING.md) instead. Every change since 5.4.3 is in [CHANGELOG.md](./CHANGELOG.md).

## 6.0.0-rc.10

Since 6.0.0-rc.9.

### Fixed

- `.ui-caption` and rich text figure captions read `--ui-text-subtle`, as their docs say. Captions change color in a theme that sets it, like bootstrap, govuk, material, shadcn and vice-city.

## 6.0.0-rc.9

Since 6.0.0-rc.8.

### Update your code

- `Astro.locals.$id` is optional in the types. Call `createId(Astro.locals)` from `opui-css/astro` instead, which works without a middleware.
- `ListItem` and `Menu` items with `label` and `description` in a button or a label render two `span`s in `.ui-text` instead of two `p`s. Update CSS or tests that select the paragraphs, and use `span`s there in your own HTML.
- Nunjucks macros throw on keyword arguments. Pass one dict: `Button({ variant: "filled" })`.
- `SortableTable` leaves the rows where they are and fires `sort`, so your framework can sort its own data. Add `reorder` (`[reorder]`) to let the element move the rows.
- Vue: `Checkbox`, `Radio`, `Switch`, `Tabs`, `ToggleButton` and `ToggleGroup` are generic over the ref `v-model` binds. Use `useTemplateRef()` or `ComponentExposed` for a template ref instead of `InstanceType`.

### Added

- `--ui-checkbox-radius` for the corners of a checkbox. bootstrap and shadcn set it instead of `--ui-radius-x-small`.
- `--ui-font-scale` multiplies every font size, on the page or a `.ui-scope`.
- `--ui-message-outgoing-bg-color` and `--ui-message-outgoing-text-color` for the messages you sent. vice-city sets them.
- `Button` turns square for a single character in an `aria-hidden` element, with an `aria-label` on the button.
- `ListItem` takes `borderBottom` (`.ui-border-bottom`), and buttons beside its link in the `actions` and `start-actions` slots (`.ui-actions`).
- `Message` takes `stretch` (`.ui-stretch`) for a bubble as wide as a message can be.
- `Toaster` fires `dismiss` as each toast goes, and takes `clickThrough` (`.ui-click-through`), which lets taps through to what is under a toast.
- `npx opui-css check` lists the scripts your HTML needs, measures contrast when a theme sets both colors to plain values, explains a problem several tokens share once, and takes `--format full` or `--format json`.
- `npx opui-css skill --framework <name>` copies the skill for one framework.
- `opui-css/vue` types the popover, invoker command, `focusgroup` and `interestfor` attributes and the `opui-*` elements.

### Fixed

- `Avatar`, `Button`, `Chip` and `ListItem` take an `href` that may be `undefined` (types).
- `Badge` centers its text when a line of it is taller than the badge, as with a low `--ui-density`.
- `Card` links can be a `button`, and disabled ones dim.
- `Combobox` keeps the highlight on its value when the suggestions change.
- `Dialog` and `Drawer` content no longer cuts off focus rings, and the page behind a modal no longer shifts.
- `Menu` and `Popover` open above their trigger when they fit there and not below, and Esc in a submenu returns focus to its item.
- `Select` with `multiple` and `size="1"` opens the picker like any select, and disabled options are dimmed.
- `Textarea` follows `rows` up to 10 in browsers without typed `attr()`.
- `Toaster` toasts have a visible border in the default theme. The ones left in a dialog move to the page's toaster when it closes, and `toast()` skips a toaster in a closed dialog.
- `ToggleGroup` keeps the color of a `--ui-surface` in hex.
- Components imported on their own, such as `opui-css/components/Callout/Callout.react`, type their children and attributes in React, Solid, Svelte and Vue.
- Every optional prop takes `undefined`, for `exactOptionalPropertyTypes`.
