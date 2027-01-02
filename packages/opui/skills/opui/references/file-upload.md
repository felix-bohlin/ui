# File upload

A drop zone around a file input that lists the files your app is uploading, with a preview, progress, a message and a remove button for each.

- CSS: `opui-css/css/components/file-upload.css`, `opui-css/css/components/button.css`, `opui-css/css/components/list.css`, `opui-css/css/components/popover.css` and `opui-css/css/components/progress.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/file-upload.md), [Astro](https://opui.dev/astro/components/file-upload.md), [Nunjucks](https://opui.dev/nunjucks/components/file-upload.md), [React](https://opui.dev/react/components/file-upload.md), [Solid](https://opui.dev/solid/components/file-upload.md), [Svelte](https://opui.dev/svelte/components/file-upload.md), [Vue](https://opui.dev/vue/components/file-upload.md).

## FileUpload

### Parts

- `opui-file-upload.ui-file-upload` (root): The `<opui-file-upload>` custom element, a size container. It fires `add` for picks and drops, `reject` for the files they leave out, `remove` for the remove buttons and `retry` for the retry buttons, and has the `drag-over` custom state while files are dragged over it. While it has `data-hydrating`, which the React, Solid, Svelte and Vue components render until they hydrate, it holds picked files back and remove buttons do nothing.
- `<div class="ui-content">`: Lays out the drop zone and the files: stacked, or in one row when the root is narrower than `28rem`.
- `<div class="ui-field-container">`: The drop zone, dashed, and solid while files are dragged over the root. In the compact row it is a square add tile.
- `<label class="ui-label">`: Names the file input and covers the drop zone, so a click anywhere in it opens the picker. Its plus `<svg>` shows in the compact row.
- `<input class="ui-sr-only" type="file">` (prop `accept`, prop `disabled`, prop `multiple`, prop `name`): The file input, visually hidden. Its focus ring is drawn on the drop zone.
- `<span class="ui-button ui-outlined">` (prop `label`): The visible trigger, a `<span>` since a label can't hold a button. Visually hidden in the compact row.
- `<span class="ui-description">` (prop `description`): The hint, linked to the input with `aria-describedby`.
- `<ul class="ui-list">` (prop `items`): The files, one `<li>` each: List rows, or square previews that scroll sideways in the compact row.
- `<div class="ui-start">` (prop `retryLabel`): The preview: the `<img>` of the file, or a tonal placeholder until there is one. On a failed file it also holds the `<button popovertarget>` that opens the message in the compact row, and with `retry` a round `.ui-button` with `command="--retry"`, centered on the preview, away from the remove button. In the compact row it is centered across the preview below the remove button, so the two do not touch.
- `<div class="ui-text">` (prop `progressLabel`): The file name, a `Progress` while the file is queued or uploading, and the message in a `.ui-description`. In the compact row the name is visually hidden and the progress lies along the bottom edge.
- `<div class="ui-end">` (prop `removeLabel`): The remove button, a round `.ui-button` with `command="--remove"`, in every state.
- `<span class="ui-sr-only" role="status">` (prop `status`): The live region. It is always in the page, so a change of its text is announced.

### Props and modifiers

- `@add` (Vue): `(event: CustomEvent<AddDetail>) => void`. Called with the new files of one pick or drop in `event.detail.files` and a value for each in `event.detail.values`, after the `accept` check, and with only the first one without `multiple`. Give each file's item that `value`: the input keeps the files the items list, so `name` posts them and `retry` hands one back. The files left out go to `reject`.
- `@reject` (Vue): `(event: CustomEvent<RejectDetail>) => void`. Called after a pick or drop that left files out, with each one in `event.detail.rejected` as `{ file, reason }`: `reason` is `"accept"` for a type the input doesn't accept and `"multiple"` for a file after the first without `multiple`. Say why in `status`.
- `@remove` (Vue): `(event: CustomEvent<RemoveDetail>) => void`. Called when a remove button is pressed, with the item's `value` in `event.detail.value`. Take the item out of `items`, and cancel its upload.
- `@retry` (Vue): `(event: CustomEvent<RetryDetail>) => void`. Called when a retry button is pressed, with the item's `value` in `event.detail.value` and its file in `event.detail.file`, when the `value` came from `add`. Upload the file again and set the item's `state`.
- `accept`: `string`, `input[accept]`. The file types the input takes, as on a file input: extensions, MIME types and `type/*`. The element applies it to picks as well as drops.
- `description`: `string`. The hint in the drop zone. It describes the input, and is visually hidden in the compact row.
- `disabled`: `boolean`, `input:disabled`. Disables the input and dims the trigger. A drop does nothing.
- `id`: `string`. The id of the file input. The remove buttons point at it, so the component generates one when it's left out. The ids the component generates start with it: `x-description` for the hint, and `x-label-0` and `x-description-0` for the first file's name and message, for `id="x"`.
- `items`: `FileUploadItem[]`, `.ui-list > li.ui-state-error`. The files, as `{ description, label, preview, progress, retry, state, value }` objects. `label` is the file name, `value` the id the `remove` event names, unique in the list, best the value `add` gave the file, `preview` the URL of an image, `state` one of `"complete"`, `"error"`, `"queued"` and `"uploading"`, `progress` a fraction from 0 to 1 while uploading, and `description` a message, which a failed file shows in the critical color. `retry` puts a retry button on a failed file's preview, for an error another try may fix.
- `label`: `string`. The text of the trigger, which names the file input.
- `multiple`: `boolean`, `input[multiple]`. Takes several files in one pick or drop. Without it, `add` gets the first accepted file.
- `name`: `string`, `input[name]`. The name a form posts the files under. The input holds the files the items list, and the picked files until the element runs, so a form posts them with or without JavaScript.
- `onadd` (Svelte): `(event: CustomEvent<AddDetail>) => void`. Called with the new files of one pick or drop in `event.detail.files` and a value for each in `event.detail.values`, after the `accept` check, and with only the first one without `multiple`. Give each file's item that `value`: the input keeps the files the items list, so `name` posts them and `retry` hands one back. The files left out go to `reject`.
- `onAdd` (React and Solid): `(event: CustomEvent<AddDetail>) => void`. Called with the new files of one pick or drop in `event.detail.files` and a value for each in `event.detail.values`, after the `accept` check, and with only the first one without `multiple`. Give each file's item that `value`: the input keeps the files the items list, so `name` posts them and `retry` hands one back. The files left out go to `reject`.
- `onreject` (Svelte): `(event: CustomEvent<RejectDetail>) => void`. Called after a pick or drop that left files out, with each one in `event.detail.rejected` as `{ file, reason }`: `reason` is `"accept"` for a type the input doesn't accept and `"multiple"` for a file after the first without `multiple`. Say why in `status`.
- `onReject` (React and Solid): `(event: CustomEvent<RejectDetail>) => void`. Called after a pick or drop that left files out, with each one in `event.detail.rejected` as `{ file, reason }`: `reason` is `"accept"` for a type the input doesn't accept and `"multiple"` for a file after the first without `multiple`. Say why in `status`.
- `onremove` (Svelte): `(event: CustomEvent<RemoveDetail>) => void`. Called when a remove button is pressed, with the item's `value` in `event.detail.value`. Take the item out of `items`, and cancel its upload.
- `onRemove` (React and Solid): `(event: CustomEvent<RemoveDetail>) => void`. Called when a remove button is pressed, with the item's `value` in `event.detail.value`. Take the item out of `items`, and cancel its upload.
- `onretry` (Svelte): `(event: CustomEvent<RetryDetail>) => void`. Called when a retry button is pressed, with the item's `value` in `event.detail.value` and its file in `event.detail.file`, when the `value` came from `add`. Upload the file again and set the item's `state`.
- `onRetry` (React and Solid): `(event: CustomEvent<RetryDetail>) => void`. Called when a retry button is pressed, with the item's `value` in `event.detail.value` and its file in `event.detail.file`, when the `value` came from `add`. Upload the file again and set the item's `state`.
- `progressLabel`: `string`, default `"Uploading {label}"`. The name of each file's progress bar, with `{label}` where the file's `label` goes.
- `removeLabel`: `string`, default `"Remove {label}"`. The name of each file's remove button, with `{label}` where the file's `label` goes.
- `retryLabel`: `string`, default `"Retry {label}"`. The name of each retry button, with `{label}` where the file's `label` goes.
- `status`: `string`. The text of the `role="status"` region, which a screen reader announces when it changes, like "2 photos didn't upload.".

### Element

- `<opui-file-upload>`, defined by `opui-css/elements/file-upload.js`:
  - `add` event: Fires after a pick or a drop, with the new files in `event.detail.files`: the ones the input's `accept` allows, and only the first without `multiple`, and a value for each in `event.detail.values`. It bubbles. The input then holds the files whose value a row's remove button has, in the order of the rows, so a `name` posts the listed files, and a pick of the same file again still fires.
  - `input`: The `<input type="file">` inside, or `null`. Read-only.
  - `reject` event: Fires after a pick or a drop that left files out, after `add`, with each one in `event.detail.rejected` as `{ file, reason }`: `reason` is `"accept"` for a type the input's `accept` doesn't allow and `"multiple"` for a file after the first without `multiple`. It bubbles.
  - `remove` event: Fires when a remove button is pressed, with its `value` in `event.detail.value`. It bubbles. Once the row is gone, focus moves to the next row's remove button, or else the previous one, or else the input.
  - `retry` event: Fires when a retry button (`command="--retry"`) is pressed, with its `value` in `event.detail.value` and the file the input holds for it in `event.detail.file`. It bubbles. Once the button is gone, focus moves to the remove button of its row.

### Notes

- HTML: Import `opui-css/elements/file-upload.js`, and render the rows yourself from the `add` and `remove` events: one `<li>` per file in a `<ul class="ui-list">` after the `.ui-field-container`, with the preview in `.ui-start`, the name, a `.ui-progress` and the message in `.ui-text`, and the remove button in `.ui-end` with `command="--remove"`, `commandfor` set to the input's id and the value `add` gave the file as its `value`. A failed file's message has `popover` and an `id`, and a `<button type="button" popovertarget>` in `.ui-start` opens it in the compact row. A retry button with `command="--retry"` after it, a round `.ui-button` like the remove button, fires `retry`. Say why a file was left out in the status region from `reject`.
- Astro: The component loads `opui-css/elements/file-upload.js`. The component uploads nothing: start the upload from the `add` event, and pass each file's state back in `items`, with the value `add` gave the file as its `value`, so the input keeps the listed files. Attributes that aren't props go to the `<opui-file-upload>`, and `id` names the file input.
- Nunjucks: The macro renders the element without its script, so load `opui-css/elements/file-upload.js` on the page. The component uploads nothing: start the upload from the `add` event, and pass each file's state back in `items`, with the value `add` gave the file as its `value`, so the input keeps the listed files. Attributes that aren't props go to the `<opui-file-upload>`, and `id` names the file input.
- React: The component loads `opui-css/elements/file-upload.js` once it mounts, unless the page imports it first. The component uploads nothing: start the upload from the `add` event, and pass each file's state back in `items`, with the value `add` gave the file as its `value`, so the input keeps the listed files. Attributes that aren't props go to the `<opui-file-upload>`, and `id` names the file input.
- Solid, Svelte and Vue: The component imports `opui-css/elements/file-upload.js`, so the element runs as soon as the component's code loads. The component uploads nothing: start the upload from the `add` event, and pass each file's state back in `items`, with the value `add` gave the file as its `value`, so the input keeps the listed files. Attributes that aren't props go to the `<opui-file-upload>`, and `id` names the file input.

## Accessibility

- The trigger's text names the file input. The hint is its description, so it's read after the name.
- Dragging is never the only way: the input opens the file picker from the keyboard.
- Every file keeps its remove button in every state. After a removal, focus moves to the next file's remove button, or else the previous one, or else the input. After a retry, it moves to the file's remove button.
- HTML: Failures are announced once, in the status region, and each failed file carries its own message. Keep the region in the page and change its text.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Failures are announced once, in the status region, and each failed file carries its own message. Fill `status` when uploads fail or finish.
- In the compact row the file names and the hint are visually hidden, and a failed preview is a button named by the file and its message. Its retry button is centered across it, below the remove button in the corner, so the two don't touch.
- Checked in Chromium's accessibility tree. Not yet checked with a screen reader on a phone.

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus from the file input to each file in turn: a failed file's message button in the compact row and its retry button, then its remove button. |
| `Enter`, `Space` | On the file input, opens the file picker. On a remove button, removes the file, and on a retry button, tries it again. On a failed file in the compact row, opens its message. |
| `Esc` | Closes an open message in the compact row. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### file-upload.css

- `--_description-max-inline-size`: The widest a failed file's message gets when the compact row opens it as a popover. Default: `16rem`.
- `--_ease`: Easing of the drop zone's highlight. Default: `--ui-ease`.
- `--_item-size`: Width and height of the add tile and of each preview in the compact row. Default: `4.75rem`.
- `--_motion`: Motion multiplier for the drop zone's highlight. Default: `--ui-motion`.
- `--_preview-bg-color`: Color of the placeholder a file shows until it has a preview. Default: `--ui-surface-tonal`.
- `--_preview-size`: Width and height of a file's preview in a List row. Default: `--ui-control-size`.

Outputs: `--_bg-color`, `--_border-color`, `--_duration`, `--_field-bg-color`, `--_field-border-color`, `--_margin-inline`, `--_size` and `--_span`.

### button.css

- `--_accent`: The accent color. Fills, borders, text, hover and active states are derived from it. `.ui-primary` and `.ui-critical` set it. Default: `--ui-button-accent`, then `--ui-control-accent`, then `--ui-palette-strong`.
- `--_accent-filled`: Fill of filled buttons, of hovered outlined buttons unless `--ui-button-hover` is `layer`, of hovered tonal ones when it is unset, and the base of the filled hover and pressed shades. `--ui-critical-fill` in `.ui-critical`, so the light text stays readable while the border keeps `--ui-critical`. `.ui-primary` resets it to `--_accent`, so the token applies to default buttons only. Default: `--ui-button-accent-filled`, then `--_accent`.
- `--_accent-tonal`: Background of `.ui-tonal`. A palette tint in `.ui-critical`, and `--ui-primary-tonal` or the tint in `.ui-primary`. Default: `--ui-surface-tonal`.
- `--_border-width`: The border width. Default: `--ui-border-width`.
- `--_ease`: Easing of the transitions. Default: `--ui-ease`.
- `--_end-end-radius`: The radius of the end-end corner. A `ControlGroup` sets it to `0` where the button joins the next control. Default: `--_radius`.
- `--_end-start-radius`: The radius of the end-start corner. A `ControlGroup` sets it to `0` where the button joins another control. Default: `--_radius`.
- `--_font-size`: The font size. Set by `.ui-x-small` and `.ui-small`. Default: `--ui-font-size-control`.
- `--_icon-padding-inline`: The inline padding on the side of a leading or trailing icon. The size classes set it to three quarters of `--_padding-inline`. Default: `--ui-button-icon-padding-inline`, then `calc(var(--_padding-inline) * 0.75)`.
- `--_icon-size`: The largest size of a direct child `svg`. Icon-only buttons scale it with `--_size`. `--ui-control-icon-size` takes its place when a theme sets it. Default: `0.7lh`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_on-accent`: Text color on a fill of `--_accent`. `.ui-primary` sets `--ui-on-primary`, `.ui-critical` `--ui-on-fill`. Default: `--ui-button-on-accent`, then `--ui-control-on-accent`, then `--ui-palette-on-strong`.
- `--_on-accent-filled`: Text color on `--_accent-filled`: filled buttons, hovered outlined ones unless `--ui-button-hover` is `layer`, and hovered tonal ones when it is unset. Default: `--ui-button-on-accent-filled`, then `--_on-accent`.
- `--_on-accent-tonal`: Text color of `.ui-tonal`. Default: `--_accent`.
- `--_padding-inline`: The inline padding. Set by the size classes from `--ui-button-padding-inline` and its size variants, and on a default-size text button from `--ui-button-text-padding-inline` when a theme sets it.
- `--_radius`: The corner radius, with `--ui-control-radius-small` and `--ui-control-radius-large` first in `.ui-small` and `.ui-large`. `.ui-round` makes it round. Default: `--ui-button-radius`, then `--ui-control-radius`, then `--ui-radius`.
- `--_size`: The height, and the width of an icon-only button. Set by the size classes. Default: `--ui-button-size`.
- `--_start-end-radius`: The radius of the start-end corner. A `ControlGroup` sets it to `0` where the button joins another control. Default: `--_radius`.
- `--_start-start-radius`: The radius of the start-start corner. A `ControlGroup` sets it to `0` where the button joins the control before it. Default: `--_radius`.

Outputs: `--_accent-text`, `--_actions-shift`, `--_bg-color`, `--_border-color`, `--_duration`, `--_filled-active-bg-color`, `--_filled-hover-bg-color`, `--_outlined-active-bg-color`, `--_outlined-active-border-color`, `--_outlined-active-text-color`, `--_outlined-bg-color`, `--_outlined-hover-bg-color`, `--_outlined-hover-border-color`, `--_outlined-hover-text-color`, `--_rest-shadow`, `--_selected-bg-color`, `--_selected-text-color`, `--_selected-tint-bg-color`, `--_shadow`, `--_shape-duration`, `--_text-color`, `--_tonal-active-bg-color`, `--_tonal-active-text-color`, `--_tonal-hover-bg-color`, `--_tonal-hover-text-color`, `--_tonal-selected-bg-color`, `--_transparent-active-bg-color` and `--_transparent-hover-bg-color`.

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

### progress.css

- `--_accent`: Color of the bar, and of a `Meter` fill in its optimum range, like the done part of the `Stepper` and `Timeline` tracks. Default: `--ui-selected-strong`.
- `--_bg-color`: Color of the track. `.ui-filled` sets it to `--ui-surface-filled`. Default: `--ui-track-bg-color`, then `--ui-surface-tonal`.
- `--_block-size`: Height of the track of a `Progress` or a `Meter`. `.ui-round` reads `--_ring-size` instead. Default: `--ui-progress-block-size`, then `calc(0.25rem * var(--ui-density))`.
- `--_ease`: Easing of the value transition. Default: `--ui-ease-enter`.
- `--_loop-duration`: Length of one cycle of the indeterminate animation, and of the pulse that replaces it when `--_motion` is `0`, multiplied by `--_motion`. Default: `2s`.
- `--_motion`: Motion multiplier for the value transition and the indeterminate animation. Default: `--ui-motion`.
- `--_ring-border-width`: Thickness of the ring of `.ui-round`. Default: `--ui-border-width-large`.
- `--_ring-size`: Width and height of `.ui-round`. Default: `--ui-icon-size-large`.

Outputs: `--_duration` and `--_ring-fraction`.

## Theme tokens

The stylesheets read `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-button-accent`, `--ui-button-accent-filled`, `--ui-button-active-shadow`, `--ui-button-active-translate`, `--ui-button-edge`, `--ui-button-focus`, `--ui-button-font-weight`, `--ui-button-hover`, `--ui-button-hover-shadow`, `--ui-button-hover-translate`, `--ui-button-icon-padding-inline`, `--ui-button-on-accent`, `--ui-button-on-accent-filled`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline`, `--ui-button-padding-inline-large`, `--ui-button-padding-inline-small`, `--ui-button-padding-inline-x-small`, `--ui-button-radius`, `--ui-button-selected-bg-color`, `--ui-button-selected-text-color`, `--ui-button-shadow`, `--ui-button-size`, `--ui-button-size-large`, `--ui-button-size-small`, `--ui-button-size-x-small`, `--ui-button-text-padding-inline`, `--ui-card-padding`, `--ui-choice-size`, `--ui-choice-size-small`, `--ui-contrast`, `--ui-control-accent`, `--ui-control-accent-max-chroma-dark`, `--ui-control-accent-min-lightness-dark`, `--ui-control-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-disabled`, `--ui-control-icon-size`, `--ui-control-on-accent`, `--ui-control-radius`, `--ui-control-radius-large`, `--ui-control-radius-small`, `--ui-control-radius-x-small`, `--ui-control-size`, `--ui-control-size-small`, `--ui-control-size-x-small`, `--ui-critical`, `--ui-critical-fill`, `--ui-critical-text`, `--ui-density`, `--ui-duration`, `--ui-duration-fast`, `--ui-duration-shape`, `--ui-duration-slow`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-ease-move`, `--ui-ease-shape`, `--ui-field-border-color`, `--ui-focus-border-color`, `--ui-focus-highlight`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-width`, `--ui-font-family-code`, `--ui-font-family-code-inline`, `--ui-font-family-kbd`, `--ui-font-size-caption`, `--ui-font-size-control`, `--ui-font-size-control-large`, `--ui-font-size-control-small`, `--ui-font-size-control-x-small`, `--ui-font-size-small`, `--ui-font-weight-body`, `--ui-font-weight-heading`, `--ui-icon-check`, `--ui-icon-close`, `--ui-icon-increase`, `--ui-icon-invalid`, `--ui-icon-retry`, `--ui-icon-size`, `--ui-icon-size-large`, `--ui-icon-size-small`, `--ui-line-height-compact`, `--ui-line-height-tight`, `--ui-list-bg-color`, `--ui-list-border-width`, `--ui-list-divider-gap`, `--ui-list-item-font-size`, `--ui-list-item-gap`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-border-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-padding-block`, `--ui-list-item-padding-inline`, `--ui-list-item-radius`, `--ui-list-item-size`, `--ui-list-padding-block`, `--ui-motion`, `--ui-on-fill`, `--ui-on-focus-highlight`, `--ui-on-primary`, `--ui-on-primary-tonal`, `--ui-on-selected`, `--ui-palette-on-strong`, `--ui-palette-on-tonal`, `--ui-palette-strong`, `--ui-palette-tonal`, `--ui-primary`, `--ui-primary-text`, `--ui-primary-tonal`, `--ui-progress-block-size`, `--ui-progress-value-border-color`, `--ui-radius`, `--ui-radius-round`, `--ui-radius-small`, `--ui-selected`, `--ui-selected-strong`, `--ui-shadow-control`, `--ui-shadow-overlay`, `--ui-space-1`, `--ui-space-2`, `--ui-space-3`, `--ui-space-4`, `--ui-space-5`, `--ui-space-6`, `--ui-state-active-alpha-accent`, `--ui-state-active-alpha-dark`, `--ui-state-active-alpha-light`, `--ui-state-active-scale`, `--ui-state-disabled-opacity`, `--ui-state-hover-alpha-accent`, `--ui-state-hover-alpha-dark`, `--ui-state-hover-alpha-light`, `--ui-state-selected-alpha-accent`, `--ui-surface`, `--ui-surface-filled`, `--ui-surface-image-raised`, `--ui-surface-overlay`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-surface-tonal-hover`, `--ui-switch-thumb-size`, `--ui-switch-thumb-size-small`, `--ui-switch-track-block-size`, `--ui-switch-track-block-size-small`, `--ui-switch-track-inline-size-small`, `--ui-text`, `--ui-text-disabled`, `--ui-text-strong`, `--ui-text-subtle` and `--ui-track-bg-color`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<opui-file-upload class="ui-file-upload">
  <div class="ui-content">
    <div class="ui-field-container">
      <label class="ui-label">
        <input
          accept="image/*"
          aria-describedby="file-upload-basics-1-description"
          class="ui-sr-only"
          id="file-upload-basics-1"
          multiple
          type="file"
        />
        <span class="ui-button ui-outlined">Choose photos</span>
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
        ></svg>
      </label>
      <span class="ui-description" id="file-upload-basics-1-description"
        >Or drop them here. PNG or JPG.</span
      >
    </div>
  </div>
  <span class="ui-sr-only" role="status"></span>
</opui-file-upload>

<script type="module">
  import "opui-css/elements/file-upload.js"
</script>
```

## Astro

`import { FileUpload } from "opui-css/astro"`

### Example: Basics

```astro
---
import { FileUpload } from "opui-css/astro"
---

<FileUpload
  accept="image/*"
  description="Or drop them here. PNG or JPG."
  label="Choose photos"
  multiple
/>
```

## Nunjucks

`{% from "opui/index.njk" import FileUpload %}`

### Example: Basics

```njk
{% from "opui/index.njk" import FileUpload %}

{{ FileUpload({
  accept: "image/*",
  description: "Or drop them here. PNG or JPG.",
  label: "Choose photos",
  multiple: true
}) }}

<script type="module">
  import "opui-css/elements/file-upload.js"
</script>
```

## React

`import { FileUpload } from "opui-css/react"`

- Client components (`"use client"`): `FileUpload`.

### Example: Basics

```tsx
import { FileUpload } from "opui-css/react"

export default function Basics() {
  return (
    <FileUpload
      accept="image/*"
      description="Or drop them here. PNG or JPG."
      label="Choose photos"
      multiple
    />
  )
}
```

## Solid

`import { FileUpload } from "opui-css/solid"`

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import { FileUpload } from "opui-css/solid"

export default function Basics() {
  return (
    <FileUpload
      accept="image/*"
      description="Or drop them here. PNG or JPG."
      label="Choose photos"
      multiple
    />
  )
}
```

## Svelte

`import { FileUpload } from "opui-css/svelte"`

### Example: Basics

```svelte
<script lang="ts">
  import { FileUpload } from "opui-css/svelte"
</script>

<FileUpload
  accept="image/*"
  description="Or drop them here. PNG or JPG."
  label="Choose photos"
  multiple
/>
```

## Vue

`import { FileUpload } from "opui-css/vue"`

### Example: Basics

```vue
<script setup lang="ts">
import { FileUpload } from "opui-css/vue"
</script>

<template>
  <FileUpload
    accept="image/*"
    description="Or drop them here. PNG or JPG."
    label="Choose photos"
    multiple
  />
</template>
```
