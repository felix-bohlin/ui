import { components } from "../frameworks.ts"
import type { ComponentApi } from "../types"

export default {
  component: "Menu",
  css: ["list", "popover", "menu"],
  keyboard: [
    {
      description:
        "From the trigger, moves into the open menu, because the browser puts a popover opened with `commandfor` right after its trigger in the focus order. In Chromium, which has `focusgroup`, the menu is one tab stop: Tab moves to the item focused last, or the first one, and the next Tab moves out of the menu. In Firefox and Safari, it moves to the next item, skipping disabled ones, and after the last one, out of the menu. The menu stays open.",
      keys: ["Tab"],
    },
    {
      description:
        "Moves back to the trigger, in Chromium from any item and in Firefox and Safari through the previous items. The menu stays open.",
      keys: ["Shift + Tab"],
    },
    {
      description:
        "On the trigger, opens or closes the menu, and focus stays on the trigger. On an item, runs it or follows its link, and an item that closes the menu returns focus to the trigger. A submenu item opens its submenu.",
      keys: ["Enter"],
    },
    {
      description:
        "Works like Enter on the trigger and on button items. A link item ignores it.",
      keys: ["Space"],
    },
    {
      description:
        "In Chromium, move to the previous or next item, skipping disabled ones, and from the last item to the first and back. In a horizontal menu, Left Arrow and Right Arrow do this instead. Firefox and Safari don't have `focusgroup` yet, so there the arrow keys don't move focus.",
      keys: ["Up Arrow", "Down Arrow", "Left Arrow", "Right Arrow"],
    },
    {
      description:
        "In Chromium, move to the first or the last item. Firefox and Safari don't move focus.",
      keys: ["Home", "End"],
    },
    {
      description:
        'Closes the menu and returns focus to the trigger. In a submenu, it closes only the submenu and returns focus to the submenu\'s item, through `opui-css/elements/menu.js`. A menu with `popover="manual"` stays open.',
      keys: ["Esc"],
    },
  ],
  notes: {
    ...components(
      "Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command=\"hide-popover\"` and `commandfor` with the menu's `id`, as the button items of `items` have.",
    ),
    nunjucks:
      "Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `target` or `data-*`. The macro renders no script: load `opui-css/elements/close-on-navigate.js` on the page to close open menus when it navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link item, or on an item that submits or resets a form, and to return focus to a submenu's item after Esc. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command=\"hide-popover\"` and `commandfor` with the menu's `id`, as the button items of `items` have.",
    html: 'Items are built like `List` items: icons in `.ui-start`, the text in `.ui-text` and shortcuts in `.ui-end`. Open the menu with a button that has `commandfor` set to the menu id and `command="toggle-popover"`. Give the `<menu>` `focusgroup="menu"`, or `"menu inline"` with `.ui-horizontal`, for the arrow keys in Chromium. Import `opui-css/elements/close-on-navigate.js` to close open menus when the page navigates, also with a client router, and `opui-css/elements/menu.js` to close them on a click on a link, or on a submit or reset button, and to return focus to a submenu\'s item after Esc.',
    react:
      "Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onClick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command=\"hide-popover\"` and `commandfor` with the menu's `id`, as the button items of `items` have.",
    solid:
      "Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onClick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command=\"hide-popover\"` and `commandfor` with the menu's `id`, as the button items of `items` have.",
    svelte:
      "Attributes that aren't props go to the `<menu>`. Item keys that aren't listed go to the item's `<a>` or `<button>`, like `onclick`, `target` or `data-*`. Open menus close when the page navigates, also with a client router, through `opui-css/elements/close-on-navigate.js`, which the component loads. A link item, and an item that submits or resets a form, closes the menu on click through `opui-css/elements/menu.js`, which the component loads too. A button `ListItem` you write as a child keeps the menu open unless it submits or resets a form: give it `command=\"hide-popover\"` and `commandfor` with the menu's `id`, as the button items of `items` have.",
  },
  options: [
    {
      default: '"start"',
      description:
        "Which edge of the trigger the menu lines up with. `center` centers it on the trigger.",
      group: "Alignment",
      prop: "align",
      values: { center: ".ui-align-center", end: ".ui-align-end", start: null },
    },
    {
      cssVar: "--ui-anchor-position-area",
      default: '"self-block-end span-self-inline-end"',
      description:
        "Any valid `position-area` value. Overrides the side and alignment classes. The `self-` keywords follow the menu's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.",
      frameworks: ["html"],
      group: "Anchor position area",
      prop: "anchorPositionArea",
    },
    {
      class: ".ui-bordered",
      default: "false",
      description: "Adds a border between the items.",
      group: "Borders",
      prop: "bordered",
    },
    {
      class: ".ui-dense",
      default: "false",
      description: "Packs the items tighter.",
      group: "Dense",
      prop: "dense",
    },
    {
      description:
        "The id of the menu, which the trigger's `commandfor` points at. Required.",
      prop: "id",
    },
    {
      description:
        'The items, as `{ borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item\'s `<a>` or `<button>`, like `type: "submit"` with `form` for an item that submits a form.',
      frameworks: ["astro", "html", "nunjucks", "svelte"],
      prop: "items",
    },
    {
      description:
        'The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Next\'s `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next\'s `Link`, are typed. `Menu` is a client component, so a Server Component can\'t pass it a function such as `Link`: write those items as `ListItem` children, which take `as` too. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item\'s `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.',
      frameworks: ["react"],
      prop: "items",
    },
    {
      description:
        'The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Solid Router\'s `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router\'s `A`, are typed. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item\'s `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.',
      frameworks: ["solid"],
      prop: "items",
    },
    {
      description:
        'The items, as `{ as, borderTop, color, disabled, href, keepOpen, label, shortcut }` objects. `as` takes the link component of your router for a link item, such as Nuxt\'s `NuxtLink`, which gets the `href`. `borderTop` adds a border above the item, `color: "critical"` marks a destructive one, a disabled link has no `href`, also with `as`, and `keepOpen` keeps the menu open on click. An `aria-current` key marks the current item with a check, `"page"` on a link and `"true"` on a button. Other keys go to the item\'s `<a>`, `<button>` or link component, like `type: "submit"` with `form` for an item that submits a form.',
      frameworks: ["vue"],
      prop: "items",
    },
    {
      description:
        'The item states. `current` marks the current page or choice with a check, `aria-current="page"` on a link and `"true"` on a button. `close` closes the whole menu on click, also from a submenu, and only plain button items take it. A link, and a submit or reset button, closes it through `opui-css/elements/menu.js` unless it has `keepOpen`. A disabled link has no `href`.',
      frameworks: ["html"],
      group: "Items",
      prop: "items",
      values: {
        borderTop: "li.ui-border-top",
        close: 'li > button[command="hide-popover"]',
        critical: "li.ui-critical",
        current: 'li > [aria-current]:not([aria-current="false"])',
        disabled: 'li > button[disabled], li > a[aria-disabled="true"]',
        keepOpen: "li > [data-keep-open]",
      },
    },
    {
      default: '"vertical"',
      description:
        "The orientation of the element. `horizontal` lays the items out in a row, for short labels such as emoji.",
      group: "Orientation",
      prop: "orientation",
      values: { horizontal: ".ui-horizontal", vertical: null },
    },
    {
      default: '"auto"',
      description:
        "The popover type. With `manual`, Esc and a click outside don't close the menu, and opening another menu doesn't either.",
      group: "Behavior",
      prop: "popover",
      values: { auto: null, manual: '[popover="manual"]' },
    },
    {
      default: '"block-end"',
      description: "The side of the trigger the menu opens on.",
      group: "Position",
      prop: "side",
      values: {
        "block-end": null,
        "block-start": ".ui-block-start",
        "inline-end": ".ui-inline-end",
        "inline-start": ".ui-inline-start",
      },
    },
    {
      attribute: '[commandfor][command="toggle-popover"]',
      description: "Opens the menu. `commandfor` is the menu id.",
      frameworks: ["html"],
      group: "Trigger",
      part: "button",
      prop: "trigger",
    },
  ],
  parts: [
    {
      code: "li.ui-heading",
      description: "A group heading. HTML and CSS only.",
      selector: ".ui-menu > li.ui-heading",
    },
    {
      code: "<li>",
      description:
        "An item, holding a `<button>` or an `<a>` with `href`. Rendered from `items`, or a `ListItem` in the default slot.",
      selector: ".ui-menu > li",
    },
    {
      code: ".ui-start",
      description: "Optional content at the start, such as an icon.",
      selector: ".ui-menu > li > :is(a, button) > .ui-start",
    },
    {
      code: ".ui-text",
      description: "The label (`label` on an item).",
      selector: ".ui-menu > li > :is(a, button) > .ui-text",
    },
    {
      code: ".ui-end",
      description:
        "Optional content at the end, such as a shortcut in a `<kbd>` (`shortcut` on an item).",
      selector: ".ui-menu > li > :is(a, button) > .ui-end",
    },
    {
      code: ".ui-icon-checked",
      description:
        "Your own check on the current item, which replaces the default check. The `icon-checked` slot puts it on every item from `items`.",
      selector: ".ui-menu > li > :is(a, button) > .ui-icon-checked",
      slots: ["icon-checked"],
    },
  ],
  root: {
    anchorName: "--ui-menu-root",
    description: "The menu surface, a popover anchored to its trigger.",
    selector: "menu.ui-menu[popover]",
  },
  slots: [{ description: "The items, such as `ListItem`s.", name: "default" }],
  source: "Menu",
} satisfies ComponentApi
