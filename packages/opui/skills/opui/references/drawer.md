# Drawer

A panel that slides in from an edge of the screen, for navigation, filters or side content.

- CSS: `opui-css/css/components/drawer.css` and `opui-css/css/components/card.css`.
- Full docs with every example: [HTML](https://opui.dev/html/components/drawer.md), [Astro](https://opui.dev/astro/components/drawer.md), [Nunjucks](https://opui.dev/nunjucks/components/drawer.md), [React](https://opui.dev/react/components/drawer.md), [Solid](https://opui.dev/solid/components/drawer.md), [Svelte](https://opui.dev/svelte/components/drawer.md), [Vue](https://opui.dev/vue/components/drawer.md).

## Drawer

### Parts

- `dialog.ui-drawer` (root): Container element.
- `.ui-header` (`DrawerHeader`): The header, a row for the title and anything next to it, with an optional close button.
- `<h2>` (`DrawerTitle`): The title. Names the drawer through `aria-labelledby`.
- `.ui-content` (`DrawerContent`): The scrollable content.
- `.ui-footer` (`DrawerFooter`): The footer, a row at the end.

### Props and modifiers

- `backdrop`: `"blurred"` (default), `"transparent"` (`.ui-backdrop-transparent`). The backdrop style. `transparent` keeps the page behind it fully visible.
- `closedby`: `"any" | "closerequest" | "none"`, `[closedby]`, default `"any"`. How the drawer can be closed. `any` also closes it on a click outside. Swiping a drawer at the block start or end toward its edge is a close request too, so `none` turns it off.
- `closeOnNavigate`: `boolean`, `[data-close-on-navigate]`. Closes the drawer when the page navigates: a link inside it, Back and Forward, or a client router. A link inside it closes it on click, unless it has `data-keep-open` or opens elsewhere (a download, a `target` such as `_blank`, a click with a modifier key), and a change of the query alone from outside it leaves it open. Reads the Navigation API.
- `id`: `string`. The id of the `<dialog>`, which the trigger's `commandfor` points at. Required.
- `scrollLock`: `boolean`, `.ui-scroll-lock`. Locks page scroll while the drawer is open, also when `show()` opens it. A modal drawer locks it without this. With a transparent backdrop the page stays scrollable, except on screens narrower than `31.25rem`.
- `side`: `"block-end"` (`.ui-block-end`), `"block-start"` (`.ui-block-start`), `"inline-end"` (`.ui-inline-end`), `"inline-start"` (default). The side it opens from.

### Slots

- `default`: The drawer parts, and any other content.

### Notes

- HTML: Add `autofocus` to the element that gets focus on open. It can be the root or an element inside. For `[data-close-on-navigate]`, import `opui-css/elements/close-on-navigate.js`. For swiping a `.ui-block-start` or `.ui-block-end` drawer closed, import `opui-css/elements/drawer-swipe.js`.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Attributes that aren't props go to the `<dialog>`. Without `aria-label` or `aria-labelledby`, the `DrawerTitle` names the drawer, with the id `x-title` for `id="x"`. A drawer without a `DrawerTitle` needs an `aria-label`. An `id` on `DrawerTitle` only applies when the drawer has `aria-label` or `aria-labelledby`. `data-drawer-swipe` on an element in a drawer at the block start or end lets a swipe on it close the drawer. A form goes inside `DrawerContent`, and the footer's submit button points at it with `form`.

## DrawerHeader

### Parts

- `.ui-header` (root): Container element.
- `<button>` (prop `closeButton`, prop `closeLabel`, slot `close-icon`): Closes the drawer, with `closeButton`. Renders a close icon by default, or the `svg` in `close-icon`.

### Props and modifiers

- `closeButton`: `boolean`. Adds a close button at the end of the title row, which closes its `Drawer`, or the `<dialog>` that `commandfor` names.
- `closeLabel`: `string`, default `"Close"`. The accessible name of the close button. The types take it only with `closeButton`.
- `commandfor`: `string`. The id of the drawer the close button closes with the `close` command. Without it, the button closes its `Drawer`. Outside a `Drawer`, set it to the id of the `<dialog>` to close, or a dev warning says it is missing.

### Slots

- `default`: The `DrawerTitle`, and any other content before the close button.

## DrawerFooter

### Parts

- `.ui-footer` (root): A row at the end, for buttons, text or anything else.
- `.ui-footer > .ui-actions`: Groups buttons. Moves to the end when other content comes first.

### Props and modifiers

- `align`: `"end"` (default), `"start"` (`.ui-align-start`). Alignment for the footer content.

### Slots

- `default`: The footer content, such as buttons.

## Accessibility

### Role & attributes

The `<dialog>` element has the dialog role, and opening it with `command="show-modal"` (or `showModal()`) makes it modal and the page behind it inert.

| Role/attribute | Usage |
| --- | --- |
| `aria-labelledby="IDREF"` | Gives the drawer an accessible name by referring to the element that provides the drawer title. |
| `aria-describedby="IDREF"` | Optional. Gives the drawer an accessible description by referring to the drawer content that describes the primary message or purpose of the drawer. |

- HTML: Point `aria-labelledby` at the heading, not `.ui-header`.
- Astro, Nunjucks, React, Solid, Svelte and Vue: Without a `DrawerTitle`, add an `aria-label`.
- HTML, Astro, Nunjucks, Solid, Svelte and Vue: Put `autofocus` on the first thing to interact with, or the close button.
- React: Put `autofocus` on the first thing to interact with, or the close button. Set it with `ref={(element) => element?.setAttribute("autofocus", "")}`: React's `autoFocus` moves focus when the component mounts, not when the drawer opens.

Source: [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)

### Keyboard support

| Key | Function |
| --- | --- |
| `Tab` | Moves focus to the next focusable element in the drawer. After the last one, focus moves to the browser's own controls (like the address bar), then back to the first element in the drawer. The page behind it is inert. |
| `Shift` + `Tab` | Moves focus to the previous focusable element. Before the first one, focus moves to the browser's controls, then to the last element in the drawer. |
| `Esc` | Closes the drawer, unless `closedby="none"`, and returns focus to the element that opened it. |

## Local tokens

Set inputs on the component, inline or in your CSS. Outputs follow the variant and state, so never override them.

### drawer.css

- `--_backdrop-bg-color`: The backdrop color. `card.css` declares it for dialogs and drawers, and `.ui-backdrop-transparent` clears it.
- `--_backdrop-blur`: The backdrop filter. `card.css` declares it for dialogs and drawers, and `.ui-backdrop-transparent` removes it.
- `--_bg-color`: The background. Default: `--ui-drawer-bg-color`, then `--ui-dialog-bg-color`, then `--ui-surface-overlay`, then `--ui-surface-raised`.
- `--_bg-image`: The image over the background, such as a gradient. Default: `--ui-surface-image-raised`, then `none`.
- `--_block-size`: Height of `.ui-block-start` and `.ui-block-end` drawers. Default: `--ui-drawer-block-size`, then `min(80dvb, 650px)`.
- `--_border-color`: Color of the `.ui-header` and `.ui-footer` dividers, and of the inner edge unless a theme sets `--ui-border-color-raised`. Default: `--ui-border-color`.
- `--_border-width`: Width of the inner edge border, and of the `.ui-header` and `.ui-footer` dividers unless a theme sets `--ui-drawer-divider-border-width`. Default: `--ui-border-width`.
- `--_content-padding`: Padding of `.ui-content`. Default: `--ui-drawer-padding`, then `--ui-dialog-padding`, then `--ui-card-padding`, then `--ui-space-4`.
- `--_edge-border-color`: Color of the inner edge border. Default: `--ui-border-color-raised`, then `--_border-color`.
- `--_footer-padding`: Padding of `.ui-footer`. Default: `--ui-drawer-padding`, then `--ui-dialog-padding`, then `--ui-card-padding`, then `--ui-space-4`.
- `--_handle-block-size`: Thickness of the grab handle. Default: `--ui-drawer-handle-block-size`, then `calc(0.25rem * var(--ui-density))`.
- `--_handle-border-color`: Color of the grab handle a drawer at the block start or end shows on a touch screen, or with every pointer when a theme sets `--ui-drawer-handle-block-size` or `--ui-drawer-handle-inline-size`. Default: `--ui-drawer-handle-bg-color`, then `--ui-border-color`.
- `--_handle-inline-size`: Length of the grab handle. Default: `--ui-drawer-handle-inline-size`, then `calc(2rem * var(--ui-density))`.
- `--_header-padding`: Padding of `.ui-header`. Default: `--ui-drawer-padding`, then `--ui-dialog-padding`, then `--ui-card-padding`, then `--ui-space-4`.
- `--_inline-size`: Width of drawers that open from the inline start or end, capped to the viewport. Default: `min(var(--ui-drawer-inline-size, 375px), 100vi)`.
- `--_motion`: Motion multiplier for the transitions. `0` turns them off. Default: `--ui-motion`.
- `--_shadow`: The shadow. Default: `--ui-drawer-shadow`, then `--ui-dialog-shadow`, then `--ui-shadow-overlay`.
- `--_swipe-offset`: How far a swipe has moved the open drawer toward its edge. `opui-css/elements/drawer-swipe.js` sets it on the drawer while a finger drags it. Default: `0px`.
- `--_swipe-progress`: The share of its size a swipe has moved the drawer, from `0` to `1`. `opui-css/elements/drawer-swipe.js` sets it while a finger drags the drawer, and the backdrop fades by it. Default: `0`.
- `--_text-color`: The text color. Default: `--ui-text-strong`.

Outputs: `--_closed-translate`, `--_direction`, `--_duration` and `--_ease`.

### card.css

- `--_actions-padding-inline`: Inline padding of `.ui-actions`. The actions pass it on as `--ui-card-padding`, so a text button at either end keeps its focus ring inside the card. Default: `--_padding`.
- `--_backdrop-bg-color`: Backdrop color of a dialog or drawer. Default: `--ui-backdrop-bg-color`.
- `--_backdrop-blur`: Backdrop filter of a dialog or drawer. Default: `blur(var(--ui-backdrop-blur))`.
- `--_ease`: Easing of the card link border transition, the focus ring animation and the accordion transitions. Default: `--ui-ease`.
- `--_elevated-bg-color`: Background of `.ui-elevated`. Default: `--ui-surface-raised`.
- `--_elevated-bg-image`: Image over the background of `.ui-elevated`. Default: `--ui-surface-image-raised`, then `none`.
- `--_elevated-shadow`: Shadow of `.ui-elevated`. Default: `--ui-shadow-elevated`.
- `--_footer-gap`: Gap between the items in a dialog's or drawer's `.ui-footer` and between the buttons in its `.ui-actions`. Default: `--ui-dialog-footer-gap`, then `--ui-space-2`.
- `--_gap`: Gap between the parts. `--ui-space-2` in `.ui-dense`. The part after an image subtracts it from its padding. Default: `--ui-card-gap`, then `--ui-space-4`.
- `--_media-inline-size`: Width of the image when it sits at the start of the card, as a share of the card, and the start margin of the parts next to it. Default: `40%`.
- `--_motion`: Motion multiplier for the card link border transition, the focus ring animation and the accordion transitions. `0` turns them off. Default: `--ui-motion`.
- `--_outlined-border-color`: Border color of `.ui-outlined`. A card reads `--ui-card-border-color` first when a theme sets it. Default: `--ui-border-color`.
- `--_padding`: Padding of the header, content and actions. In an accordion it sets `--_padding-inline`, `--_summary-padding-block` and the block end of `--_content-padding-block`. Default: `--ui-card-padding`, then `--ui-space-4`.
- `--_scroll-shadow`: Shadow at the edges of a dialog's or drawer's `.ui-content` when it scrolls. Default: `--ui-shadow-scroll`.
- `--_surface-bg-color`: Background of default and `.ui-outlined` cards, and border color of `.ui-tonal` and `.ui-elevated` unless a theme sets `--ui-border-color-raised`. Default: `--ui-surface`.
- `--_title-font-size`: Font size of a dialog's or drawer's title, a heading in `.ui-header`. A drawer reads `--ui-drawer-title-font-size` first. Default: `--ui-dialog-title-font-size`, then `--ui-font-size-h4`.
- `--_tonal-bg-color`: Background of `.ui-tonal`. Default: `--ui-surface-tonal`.

Outputs: `--_bg-color`, `--_bg-image`, `--_border-color`, `--_border-width`, `--_content-anchor`, `--_duration`, `--_orientation`, `--_ring-reach` and `--_shadow`.

## Theme tokens

The stylesheets read `--ui-backdrop-bg-color`, `--ui-backdrop-blur`, `--ui-border-color`, `--ui-border-color-raised`, `--ui-border-width`, `--ui-border-width-large`, `--ui-card-actions-padding-block`, `--ui-card-border-color`, `--ui-card-border-width`, `--ui-card-description-font-size`, `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-padding`, `--ui-card-title-font-size`, `--ui-contrast`, `--ui-control-disabled`, `--ui-density`, `--ui-description-text-color`, `--ui-dialog-bg-color`, `--ui-dialog-footer-gap`, `--ui-dialog-padding`, `--ui-dialog-shadow`, `--ui-dialog-title-font-size`, `--ui-dialog-title-font-weight`, `--ui-drawer-bg-color`, `--ui-drawer-block-side-radius`, `--ui-drawer-block-size`, `--ui-drawer-divider-border-width`, `--ui-drawer-handle-bg-color`, `--ui-drawer-handle-block-size`, `--ui-drawer-handle-inline-size`, `--ui-drawer-inline-side-radius`, `--ui-drawer-inline-size`, `--ui-drawer-padding`, `--ui-drawer-shadow`, `--ui-drawer-title-font-size`, `--ui-duration`, `--ui-duration-slow`, `--ui-ease`, `--ui-ease-enter`, `--ui-ease-exit`, `--ui-focus-border-color`, `--ui-focus-ring-color`, `--ui-focus-ring-inset`, `--ui-focus-ring-offset`, `--ui-focus-ring-style`, `--ui-focus-ring-width`, `--ui-font-size-body`, `--ui-font-size-caption`, `--ui-font-size-h4`, `--ui-font-weight-heading`, `--ui-icon-close`, `--ui-letter-spacing-heading`, `--ui-line-height-tight`, `--ui-motion`, `--ui-primary`, `--ui-radius`, `--ui-radius-round`, `--ui-rhythm-step`, `--ui-safe-area-inset-block-end`, `--ui-safe-area-inset-block-start`, `--ui-safe-area-inset-inline-end`, `--ui-safe-area-inset-inline-start`, `--ui-shadow-elevated`, `--ui-shadow-overlay`, `--ui-shadow-scroll`, `--ui-shadow-surface`, `--ui-space-1`, `--ui-space-2`, `--ui-space-4`, `--ui-space-6`, `--ui-space-7`, `--ui-state-disabled-opacity`, `--ui-surface`, `--ui-surface-image-raised`, `--ui-surface-overlay`, `--ui-surface-raised`, `--ui-surface-tonal`, `--ui-text`, `--ui-text-disabled` and `--ui-text-strong`. `theming.md` and `tokens.json` describe them.

## HTML

### Example: Basics

```html
<button
  class="ui-button"
  type="button"
  command="show-modal"
  commandfor="drawer-basics-3"
>
  Block start
</button>
<button
  class="ui-button"
  type="button"
  command="show-modal"
  commandfor="drawer-basics-1"
>
  Inline start
</button>
<button
  class="ui-button"
  type="button"
  command="show-modal"
  commandfor="drawer-basics-2"
>
  Inline end
</button>
<button
  class="ui-button"
  type="button"
  command="show-modal"
  commandfor="drawer-basics-4"
>
  Block end
</button>

<dialog
  closedby="any"
  class="ui-drawer"
  aria-labelledby="drawer-basics-1-title"
  data-close-on-navigate
  id="drawer-basics-1"
>
  <div class="ui-header">
    <h2 id="drawer-basics-1-title">Menu</h2>
    <button
      class="ui-button ui-round ui-small"
      type="button"
      aria-label="Close"
      command="close"
      commandfor="drawer-basics-1"
    >
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="32"
        height="32"
        viewBox="0 0 32 32"
      ></svg>
    </button>
  </div>
  <div class="ui-content">
    <ul class="ui-list ui-transparent" role="list">
      <li>
        <a href="#basics" aria-current="page">
          <div class="ui-text">
            <p>My wall</p>
          </div>
        </a>
      </li>
      <li>
        <a href="#basics">
          <div class="ui-text">
            <p>My bands</p>
          </div>
        </a>
      </li>
      <li>
        <a href="#basics">
          <div class="ui-text">
            <p>Gear Talk</p>
          </div>
        </a>
      </li>
      <li>
        <a href="#basics">
          <div class="ui-text">
            <p>Settings</p>
          </div>
        </a>
      </li>
    </ul>
  </div>
  <div class="ui-footer ui-align-start">
    <button
      class="ui-button ui-small"
      type="button"
      command="close"
      commandfor="drawer-basics-1"
    >
      Sign out
    </button>
  </div>
</dialog>

<dialog
  closedby="any"
  class="ui-drawer ui-backdrop-transparent ui-inline-end"
  aria-labelledby="drawer-basics-2-title"
  id="drawer-basics-2"
>
  <div class="ui-header">
    <h2 id="drawer-basics-2-title">Friday gig prep</h2>
    <button class="ui-button ui-round ui-small" type="button" aria-label="Edit">
      <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
    </button>
    <button
      class="ui-button ui-round ui-small"
      type="button"
      aria-label="Close"
      command="close"
      commandfor="drawer-basics-2"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32"></svg>
    </button>
  </div>
  <div class="ui-content" aria-label="Gig details" role="region" tabindex="0">
    <p>
      Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
      setlist, and the drummer promises (again) to bring the cymbals by
      Wednesday.
    </p>
  </div>
  <div class="ui-footer">
    <button
      class="ui-button ui-small ui-filled"
      type="button"
      command="close"
      commandfor="drawer-basics-2"
    >
      Mark as done
    </button>
  </div>
</dialog>

<dialog
  closedby="any"
  class="ui-drawer ui-block-start"
  aria-labelledby="drawer-basics-3-title"
  id="drawer-basics-3"
>
  <div class="ui-header">
    <h2 id="drawer-basics-3-title">Notifications</h2>
    <button
      class="ui-button ui-round ui-small"
      type="button"
      aria-label="Close"
      command="close"
      commandfor="drawer-basics-3"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32"></svg>
    </button>
  </div>
  <div class="ui-content">
    <p>Scott Humbucker commented on Friday gig prep.</p>
  </div>
  <div class="ui-footer">
    <button
      class="ui-button ui-small"
      type="button"
      command="close"
      commandfor="drawer-basics-3"
    >
      Mark all as read
    </button>
  </div>
</dialog>

<dialog
  closedby="any"
  class="ui-drawer ui-block-end"
  aria-labelledby="drawer-basics-4-title"
  id="drawer-basics-4"
>
  <div class="ui-header">
    <h2 id="drawer-basics-4-title">Filters</h2>
    <button
      class="ui-button ui-round ui-small"
      type="button"
      aria-label="Close"
      command="close"
      commandfor="drawer-basics-4"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32"></svg>
    </button>
  </div>
  <div class="ui-content">
    <fieldset class="ui-fieldset">
      <legend>Status</legend>
      <div class="ui-field-group ui-horizontal">
        <label class="ui-checkbox">
          <input type="checkbox" checked name="status" value="done" />
          <span class="ui-label">Done</span>
        </label>
        <label class="ui-checkbox">
          <input type="checkbox" checked name="status" value="in-progress" />
          <span class="ui-label">Rocking</span>
        </label>
        <label class="ui-checkbox">
          <input type="checkbox" name="status" value="open" />
          <span class="ui-label">Not yet</span>
        </label>
      </div>
    </fieldset>
  </div>
  <div class="ui-footer">
    <p>24 tasks</p>
    <div class="ui-actions">
      <button class="ui-button ui-small" type="button">Reset</button>
      <button
        class="ui-button ui-small ui-filled"
        type="button"
        command="close"
        commandfor="drawer-basics-4"
      >
        Apply
      </button>
    </div>
  </div>
</dialog>

<script type="module">
  import "opui-css/elements/close-on-navigate.js"
  import "opui-css/elements/drawer-swipe.js"
</script>
```

## Astro

`import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "opui-css/astro"`

- `DrawerHeader` named slots: `close-icon`. Fill one with `slot="close-icon"` on a child.

### Example: Basics

```astro
---
import {
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FieldGroup,
  FieldLegend,
  Fieldset,
  List,
  ListItem,
} from "opui-css/astro"

const editIcon = `<svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>`
---

<Button command="show-modal" commandfor="drawer-basics-3">Block start</Button>
<Button command="show-modal" commandfor="drawer-basics-1">Inline start</Button>
<Button command="show-modal" commandfor="drawer-basics-2">Inline end</Button>
<Button command="show-modal" commandfor="drawer-basics-4">Block end</Button>

<Drawer closeOnNavigate id="drawer-basics-1" side="inline-start">
  <DrawerHeader closeButton>
    <DrawerTitle>Menu</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <List variant="transparent">
      <ListItem aria-current="page" href="#basics" label="My wall" />
      <ListItem href="#basics" label="My bands" />
      <ListItem href="#basics" label="Gear Talk" />
      <ListItem href="#basics" label="Settings" />
    </List>
  </DrawerContent>
  <DrawerFooter align="start">
    <Button command="close" commandfor="drawer-basics-1" size="small"
      >Sign out</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer backdrop="transparent" id="drawer-basics-2" side="inline-end">
  <DrawerHeader closeButton>
    <DrawerTitle>Friday gig prep</DrawerTitle>
    <Button aria-label="Edit" round size="small">
      <Fragment set:html={editIcon} />
    </Button>
  </DrawerHeader>
  <DrawerContent aria-label="Gig details" role="region" tabindex="0">
    <p>
      Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
      setlist, and the drummer promises (again) to bring the cymbals by
      Wednesday.
    </p>
  </DrawerContent>
  <DrawerFooter>
    <Button
      command="close"
      commandfor="drawer-basics-2"
      size="small"
      variant="filled"
      >Mark as done</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer id="drawer-basics-3" side="block-start">
  <DrawerHeader closeButton>
    <DrawerTitle>Notifications</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <p>Scott Humbucker commented on Friday gig prep.</p>
  </DrawerContent>
  <DrawerFooter>
    <Button command="close" commandfor="drawer-basics-3" size="small"
      >Mark all as read</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer id="drawer-basics-4" side="block-end">
  <DrawerHeader closeButton>
    <DrawerTitle>Filters</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <Fieldset>
      <FieldLegend>Status</FieldLegend>
      <FieldGroup orientation="horizontal">
        <Checkbox checked name="status" value="done">Done</Checkbox>
        <Checkbox checked name="status" value="in-progress">Rocking</Checkbox>
        <Checkbox name="status" value="open">Not yet</Checkbox>
      </FieldGroup>
    </Fieldset>
  </DrawerContent>
  <DrawerFooter>
    <p>24 tasks</p>
    <div class="ui-actions">
      <Button size="small">Reset</Button>
      <Button
        command="close"
        commandfor="drawer-basics-4"
        size="small"
        variant="filled"
        >Apply</Button
      >
    </div>
  </DrawerFooter>
</Drawer>
```

## Nunjucks

`{% from "opui/index.njk" import Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle %}`

- `DrawerHeader` named slots: `slots.closeIcon`. Pass a string, or markup captured with `{% set %}`.

### Example: Basics

```njk
{% from "opui/index.njk" import
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FieldGroup,
  FieldLegend,
  Fieldset,
  List,
  ListItem
%}

{% call Button({ command: "show-modal", commandfor: "drawer-basics-3" }) %}Block start{% endcall %}
{% call Button({ command: "show-modal", commandfor: "drawer-basics-1" }) %}Inline start{% endcall %}
{% call Button({ command: "show-modal", commandfor: "drawer-basics-2" }) %}Inline end{% endcall %}
{% call Button({ command: "show-modal", commandfor: "drawer-basics-4" }) %}Block end{% endcall %}

{% call Drawer({
  closeOnNavigate: true,
  id: "drawer-basics-1",
  side: "inline-start"
}) %}
  {% call DrawerHeader({ closeButton: true }) %}
    {% call DrawerTitle() %}Menu{% endcall %}
  {% endcall %}
  {% call DrawerContent() %}
    {% call List({ variant: "transparent" }) %}
      {{ ListItem({ "aria-current": "page", href: "#basics", label: "My wall" }) }}
      {{ ListItem({ href: "#basics", label: "My bands" }) }}
      {{ ListItem({ href: "#basics", label: "Gear Talk" }) }}
      {{ ListItem({ href: "#basics", label: "Settings" }) }}
    {% endcall %}
  {% endcall %}
  {% call DrawerFooter({ align: "start" }) %}
    {% call Button({
      command: "close",
      commandfor: "drawer-basics-1",
      size: "small"
    }) %}Sign out{% endcall %}
  {% endcall %}
{% endcall %}

{% call Drawer({
  backdrop: "transparent",
  id: "drawer-basics-2",
  side: "inline-end"
}) %}
  {% call DrawerHeader({ closeButton: true }) %}
    {% call DrawerTitle() %}Friday gig prep{% endcall %}
    {% call Button({ "aria-label": "Edit", round: true, size: "small" }) %}
      <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
    {% endcall %}
  {% endcall %}
  {% call DrawerContent({
    "aria-label": "Gig details",
    role: "region",
    tabindex: "0"
  }) %}
    <p>
      Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
      setlist, and the drummer promises (again) to bring the cymbals by
      Wednesday.
    </p>
  {% endcall %}
  {% call DrawerFooter() %}
    {% call Button({
      command: "close",
      commandfor: "drawer-basics-2",
      size: "small",
      variant: "filled"
    }) %}Mark as done{% endcall %}
  {% endcall %}
{% endcall %}

{% call Drawer({ id: "drawer-basics-3", side: "block-start" }) %}
  {% call DrawerHeader({ closeButton: true }) %}
    {% call DrawerTitle() %}Notifications{% endcall %}
  {% endcall %}
  {% call DrawerContent() %}
    <p>Scott Humbucker commented on Friday gig prep.</p>
  {% endcall %}
  {% call DrawerFooter() %}
    {% call Button({
      command: "close",
      commandfor: "drawer-basics-3",
      size: "small"
    }) %}Mark all as read{% endcall %}
  {% endcall %}
{% endcall %}

{% call Drawer({ id: "drawer-basics-4", side: "block-end" }) %}
  {% call DrawerHeader({ closeButton: true }) %}
    {% call DrawerTitle() %}Filters{% endcall %}
  {% endcall %}
  {% call DrawerContent() %}
    {% call Fieldset() %}
      {% call FieldLegend() %}Status{% endcall %}
      {% call FieldGroup({ orientation: "horizontal" }) %}
        {% call Checkbox({ checked: true, name: "status", value: "done" }) %}Done{% endcall %}
        {% call Checkbox({ checked: true, name: "status", value: "in-progress" }) %}Rocking{% endcall %}
        {% call Checkbox({ name: "status", value: "open" }) %}Not yet{% endcall %}
      {% endcall %}
    {% endcall %}
  {% endcall %}
  {% call DrawerFooter() %}
    <p>24 tasks</p>
    <div class="ui-actions">
      {% call Button({ size: "small" }) %}Reset{% endcall %}
      {% call Button({
        command: "close",
        commandfor: "drawer-basics-4",
        size: "small",
        variant: "filled"
      }) %}Apply{% endcall %}
    </div>
  {% endcall %}
{% endcall %}

<script type="module">
  import "opui-css/elements/close-on-navigate.js"
  import "opui-css/elements/drawer-swipe.js"
</script>
```

## React

`import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "opui-css/react"`

- `DrawerHeader` slot props (`ReactNode`): `children` and `closeIcon`.
- Client components (`"use client"`): `Drawer` and `DrawerHeader`.

### Example: Basics

```tsx
import {
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FieldGroup,
  FieldLegend,
  Fieldset,
  List,
  ListItem,
} from "opui-css/react"

export default function BasicsCode() {
  return (
    <>
      <Button command="show-modal" commandfor="drawer-basics-3">
        Block start
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-1">
        Inline start
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-2">
        Inline end
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-4">
        Block end
      </Button>

      <Drawer closeOnNavigate id="drawer-basics-1" side="inline-start">
        <DrawerHeader closeButton>
          <DrawerTitle>Menu</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <List variant="transparent">
            <ListItem aria-current="page" href="#basics" label="My wall" />
            <ListItem href="#basics" label="My bands" />
            <ListItem href="#basics" label="Gear Talk" />
            <ListItem href="#basics" label="Settings" />
          </List>
        </DrawerContent>
        <DrawerFooter align="start">
          <Button command="close" commandfor="drawer-basics-1" size="small">
            Sign out
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer backdrop="transparent" id="drawer-basics-2" side="inline-end">
        <DrawerHeader closeButton>
          <DrawerTitle>Friday gig prep</DrawerTitle>
          <Button aria-label="Edit" round size="small">
            <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
          </Button>
        </DrawerHeader>
        <DrawerContent aria-label="Gig details" role="region" tabIndex={0}>
          <p>
            Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
            setlist, and the drummer promises (again) to bring the cymbals by
            Wednesday.
          </p>
        </DrawerContent>
        <DrawerFooter>
          <Button
            command="close"
            commandfor="drawer-basics-2"
            size="small"
            variant="filled"
          >
            Mark as done
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer id="drawer-basics-3" side="block-start">
        <DrawerHeader closeButton>
          <DrawerTitle>Notifications</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <p>Scott Humbucker commented on Friday gig prep.</p>
        </DrawerContent>
        <DrawerFooter>
          <Button command="close" commandfor="drawer-basics-3" size="small">
            Mark all as read
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer id="drawer-basics-4" side="block-end">
        <DrawerHeader closeButton>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <Fieldset>
            <FieldLegend>Status</FieldLegend>
            <FieldGroup orientation="horizontal">
              <Checkbox defaultChecked name="status" value="done">
                Done
              </Checkbox>
              <Checkbox defaultChecked name="status" value="in-progress">
                Rocking
              </Checkbox>
              <Checkbox name="status" value="open">
                Not yet
              </Checkbox>
            </FieldGroup>
          </Fieldset>
        </DrawerContent>
        <DrawerFooter>
          <p>24 tasks</p>
          <div className="ui-actions">
            <Button size="small">Reset</Button>
            <Button
              command="close"
              commandfor="drawer-basics-4"
              size="small"
              variant="filled"
            >
              Apply
            </Button>
          </div>
        </DrawerFooter>
      </Drawer>
    </>
  )
}
```

## Solid

`import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "opui-css/solid"`

- `DrawerHeader` slot props (`JSX.Element`): `children` and `closeIcon`.

### Example: Basics

```tsx
/** @jsxImportSource @solidjs/web */
import {
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FieldGroup,
  FieldLegend,
  Fieldset,
  List,
  ListItem,
} from "opui-css/solid"

export default function BasicsCode() {
  return (
    <>
      <Button command="show-modal" commandfor="drawer-basics-3">
        Block start
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-1">
        Inline start
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-2">
        Inline end
      </Button>
      <Button command="show-modal" commandfor="drawer-basics-4">
        Block end
      </Button>

      <Drawer closeOnNavigate id="drawer-basics-1" side="inline-start">
        <DrawerHeader closeButton>
          <DrawerTitle>Menu</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <List variant="transparent">
            <ListItem aria-current="page" href="#basics" label="My wall" />
            <ListItem href="#basics" label="My bands" />
            <ListItem href="#basics" label="Gear Talk" />
            <ListItem href="#basics" label="Settings" />
          </List>
        </DrawerContent>
        <DrawerFooter align="start">
          <Button command="close" commandfor="drawer-basics-1" size="small">
            Sign out
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer backdrop="transparent" id="drawer-basics-2" side="inline-end">
        <DrawerHeader closeButton>
          <DrawerTitle>Friday gig prep</DrawerTitle>
          <Button aria-label="Edit" round size="small">
            <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
          </Button>
        </DrawerHeader>
        <DrawerContent aria-label="Gig details" role="region" tabindex="0">
          <p>
            Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
            setlist, and the drummer promises (again) to bring the cymbals by
            Wednesday.
          </p>
        </DrawerContent>
        <DrawerFooter>
          <Button
            command="close"
            commandfor="drawer-basics-2"
            size="small"
            variant="filled"
          >
            Mark as done
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer id="drawer-basics-3" side="block-start">
        <DrawerHeader closeButton>
          <DrawerTitle>Notifications</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <p>Scott Humbucker commented on Friday gig prep.</p>
        </DrawerContent>
        <DrawerFooter>
          <Button command="close" commandfor="drawer-basics-3" size="small">
            Mark all as read
          </Button>
        </DrawerFooter>
      </Drawer>

      <Drawer id="drawer-basics-4" side="block-end">
        <DrawerHeader closeButton>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerContent>
          <Fieldset>
            <FieldLegend>Status</FieldLegend>
            <FieldGroup orientation="horizontal">
              <Checkbox defaultChecked name="status" value="done">
                Done
              </Checkbox>
              <Checkbox defaultChecked name="status" value="in-progress">
                Rocking
              </Checkbox>
              <Checkbox name="status" value="open">
                Not yet
              </Checkbox>
            </FieldGroup>
          </Fieldset>
        </DrawerContent>
        <DrawerFooter>
          <p>24 tasks</p>
          <div class="ui-actions">
            <Button size="small">Reset</Button>
            <Button
              command="close"
              commandfor="drawer-basics-4"
              size="small"
              variant="filled"
            >
              Apply
            </Button>
          </div>
        </DrawerFooter>
      </Drawer>
    </>
  )
}
```

## Svelte

`import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "opui-css/svelte"`

- `DrawerHeader` slot snippets: `children` and `closeIcon`.

### Example: Basics

```svelte
<script lang="ts">
  import {
    Button,
    Checkbox,
    Drawer,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    FieldGroup,
    FieldLegend,
    Fieldset,
    List,
    ListItem,
  } from "opui-css/svelte"
</script>

<Button command="show-modal" commandfor="drawer-basics-3">Block start</Button>
<Button command="show-modal" commandfor="drawer-basics-1">Inline start</Button>
<Button command="show-modal" commandfor="drawer-basics-2">Inline end</Button>
<Button command="show-modal" commandfor="drawer-basics-4">Block end</Button>

<Drawer closeOnNavigate id="drawer-basics-1" side="inline-start">
  <DrawerHeader closeButton>
    <DrawerTitle>Menu</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <List variant="transparent">
      <ListItem aria-current="page" href="#basics" label="My wall" />
      <ListItem href="#basics" label="My bands" />
      <ListItem href="#basics" label="Gear Talk" />
      <ListItem href="#basics" label="Settings" />
    </List>
  </DrawerContent>
  <DrawerFooter align="start">
    <Button command="close" commandfor="drawer-basics-1" size="small"
      >Sign out</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer backdrop="transparent" id="drawer-basics-2" side="inline-end">
  <DrawerHeader closeButton>
    <DrawerTitle>Friday gig prep</DrawerTitle>
    <Button aria-label="Edit" round size="small">
      <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
    </Button>
  </DrawerHeader>
  <DrawerContent aria-label="Gig details" role="region" tabindex={0}>
    <p>
      Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
      setlist, and the drummer promises (again) to bring the cymbals by
      Wednesday.
    </p>
  </DrawerContent>
  <DrawerFooter>
    <Button
      command="close"
      commandfor="drawer-basics-2"
      size="small"
      variant="filled">Mark as done</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer id="drawer-basics-3" side="block-start">
  <DrawerHeader closeButton>
    <DrawerTitle>Notifications</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <p>Scott Humbucker commented on Friday gig prep.</p>
  </DrawerContent>
  <DrawerFooter>
    <Button command="close" commandfor="drawer-basics-3" size="small"
      >Mark all as read</Button
    >
  </DrawerFooter>
</Drawer>

<Drawer id="drawer-basics-4" side="block-end">
  <DrawerHeader closeButton>
    <DrawerTitle>Filters</DrawerTitle>
  </DrawerHeader>
  <DrawerContent>
    <Fieldset>
      <FieldLegend>Status</FieldLegend>
      <FieldGroup orientation="horizontal">
        <Checkbox defaultChecked name="status" value="done">Done</Checkbox>
        <Checkbox defaultChecked name="status" value="in-progress"
          >Rocking</Checkbox
        >
        <Checkbox name="status" value="open">Not yet</Checkbox>
      </FieldGroup>
    </Fieldset>
  </DrawerContent>
  <DrawerFooter>
    <p>24 tasks</p>
    <div class="ui-actions">
      <Button size="small">Reset</Button>
      <Button
        command="close"
        commandfor="drawer-basics-4"
        size="small"
        variant="filled">Apply</Button
      >
    </div>
  </DrawerFooter>
</Drawer>
```

## Vue

`import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "opui-css/vue"`

- `DrawerHeader` named slots: `close-icon`. Fill one with `<template #close-icon>`.

### Example: Basics

```vue
<script setup lang="ts">
import {
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FieldGroup,
  FieldLegend,
  Fieldset,
  List,
  ListItem,
} from "opui-css/vue"
</script>

<template>
  <Button command="show-modal" commandfor="drawer-basics-3">Block start</Button>
  <Button command="show-modal" commandfor="drawer-basics-1"
    >Inline start</Button
  >
  <Button command="show-modal" commandfor="drawer-basics-2">Inline end</Button>
  <Button command="show-modal" commandfor="drawer-basics-4">Block end</Button>

  <Drawer close-on-navigate id="drawer-basics-1" side="inline-start">
    <DrawerHeader close-button>
      <DrawerTitle>Menu</DrawerTitle>
    </DrawerHeader>
    <DrawerContent>
      <List variant="transparent">
        <ListItem aria-current="page" href="#basics" label="My wall" />
        <ListItem href="#basics" label="My bands" />
        <ListItem href="#basics" label="Gear Talk" />
        <ListItem href="#basics" label="Settings" />
      </List>
    </DrawerContent>
    <DrawerFooter align="start">
      <Button command="close" commandfor="drawer-basics-1" size="small"
        >Sign out</Button
      >
    </DrawerFooter>
  </Drawer>

  <Drawer backdrop="transparent" id="drawer-basics-2" side="inline-end">
    <DrawerHeader close-button>
      <DrawerTitle>Friday gig prep</DrawerTitle>
      <Button aria-label="Edit" round size="small">
        <svg data-icon="edit" aria-hidden="true" viewBox="0 0 32 32"></svg>
      </Button>
    </DrawerHeader>
    <DrawerContent aria-label="Gig details" role="region" tabindex="0">
      <p>
        Assigned to Kinga Headstock, due Friday. Scott Humbucker checks the
        setlist, and the drummer promises (again) to bring the cymbals by
        Wednesday.
      </p>
    </DrawerContent>
    <DrawerFooter>
      <Button
        command="close"
        commandfor="drawer-basics-2"
        size="small"
        variant="filled"
        >Mark as done</Button
      >
    </DrawerFooter>
  </Drawer>

  <Drawer id="drawer-basics-3" side="block-start">
    <DrawerHeader close-button>
      <DrawerTitle>Notifications</DrawerTitle>
    </DrawerHeader>
    <DrawerContent>
      <p>Scott Humbucker commented on Friday gig prep.</p>
    </DrawerContent>
    <DrawerFooter>
      <Button command="close" commandfor="drawer-basics-3" size="small"
        >Mark all as read</Button
      >
    </DrawerFooter>
  </Drawer>

  <Drawer id="drawer-basics-4" side="block-end">
    <DrawerHeader close-button>
      <DrawerTitle>Filters</DrawerTitle>
    </DrawerHeader>
    <DrawerContent>
      <Fieldset>
        <FieldLegend>Status</FieldLegend>
        <FieldGroup orientation="horizontal">
          <Checkbox checked name="status" value="done">Done</Checkbox>
          <Checkbox checked name="status" value="in-progress">Rocking</Checkbox>
          <Checkbox name="status" value="open">Not yet</Checkbox>
        </FieldGroup>
      </Fieldset>
    </DrawerContent>
    <DrawerFooter>
      <p>24 tasks</p>
      <div class="ui-actions">
        <Button size="small">Reset</Button>
        <Button
          command="close"
          commandfor="drawer-basics-4"
          size="small"
          variant="filled"
          >Apply</Button
        >
      </div>
    </DrawerFooter>
  </Drawer>
</template>
```
