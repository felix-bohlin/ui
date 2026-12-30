# Getting started

Every framework needs the CSS. The HTML section covers the npm imports, the files to copy and the CDN file, and the section of each framework adds its install, CSS and component import steps.

## HTML

Install the CSS from npm, copy the files or link the CDN file, then write the class names.

### Quick start

#### Install and import the CSS

Needs Node 22.12 or later. Import the CSS once, where your app starts.

`pnpm`

```sh
pnpm add opui-css@next
```

`npm`

```sh
npm install opui-css@next
```

`yarn`

```sh
yarn add opui-css@next
```

`bun`

```sh
bun add opui-css@next
```

```ts
// src/main.ts
import "opui-css/css/imports.css"
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/html/guide/customizing.md#unlayered-or-your-own-layer).

No build step? [Copy the files](https://opui.dev/html/guide/getting-started.md#manual-setup) or [link the CDN file](https://opui.dev/html/guide/getting-started.md#cdn) instead.

#### Optional: add the agent skill

Working with an AI agent? This copies the opui skill into your project, so your agent knows the components and the theme:

```sh
npx opui-css skill --framework html
```

It writes `.agents/skills/opui`, which most agents read, and `.claude/skills/opui` too in a Claude Code project. For another agent, pass its skills folder with `--dir`.

With pnpm 12, skip the command and allow the package's skill in `permissions` in `pnpm-workspace.yaml` instead: pnpm links it itself, and a copy next to it loads as a second `opui` skill.

#### Write the classes

A class on a native element. Options are classes too.

```html
<button class="ui-button ui-filled ui-primary" type="button">
  Save
</button>
```

| Class | Sets |
| --- | --- |
| `.ui-button` | Component |
| `.ui-filled` | Variant |
| `.ui-primary` | Color |

#### Make it yours

##### [Theming](https://opui.dev/html/guide/theming.md)

Ask your agent, or set a few broad settings by hand: colors, fonts, corners and spacing.

##### [Theme builder](https://opui.dev/theme-builder.md)

Start from a preset, shuffle, or paste a color or an image. You can also paste a `theme.css`, including one an agent wrote, and adjust it.

Either way you get one `theme.css`. Load it after opui-css:

```ts
import "opui-css/css/imports.css"
import "./theme.css"
```

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/html/guide/customizing.md#example-themes), loaded the same way:

```ts
import "opui-css/themes/material.css"
```

### What's in the CSS

Each component page lists the files it needs under Installation.

1. `css/layers.css` The layer order First
2. `dist/op.css` Open Props for your own CSS Optional
3. `css/theme.palette.css` 16 color steps from your hue
4. `css/theme.base.css` The tokens components read
5. `css/normalize.css` Reset and focus ring
6. `css/components.css` Every component, or one file each from css/components/
7. `css/compat.css` Browser fallbacks Optional
8. `css/utils.css` Screen reader, motion and contrast classes Last

Import them top to bottom. `css/imports.css` holds all but Open Props, and so does `dist/opui.css`, in one file that's also on the CDN.

`css/normalize.css` gives an `svg` without a `width` or `height` attribute the large icon size, so an icon needs no class. An illustration you size by its height in CSS also needs `inline-size: auto`, and takes its width from its `viewBox`.

#### Open Props

The tokens started from [Open Props](https://open-props.style/), and the components don't read it. If your own CSS does, load `dist/op.css` next to opui. It needs no other package and holds Open Props in the `libraries` layer, the first one, so it can load before or after opui:

```css
@import "opui-css/dist/op.css";
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/opui-css@next/dist/op.css" />
```

For only some of it, install `open-props` and import its files into the same layer:

```css
@import "open-props/src/props.sizes.css" layer(libraries);
```

### Pick an install

#### [npm](#installation)

Everything or only the parts you use, through your bundler.

#### [Copy the files](#manual-setup)

The files in your project, yours to change. No build step.

#### [CDN](#cdn)

One link with every component. No build step.

### Install via npm

For a bundler that resolves CSS `@import`s, like Vite, on Node 22.12 or later.

#### Import the CSS

Import everything once, as the Quick start does in `src/main.ts`, or from your main CSS file:

```css
@import "opui-css/css/imports.css";
```

Or import only the parts you use:

```css
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

Keep the order from [What's in the CSS](#whats-in-the-css), and add `choice.css` with `checkbox.css`, `radio.css` or `switch.css`.

#### Builds

Vite 8 rewrites `light-dark()` for older browsers by default. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` still works, but on a part of the page it stops switching after a build. Target browsers that have `light-dark()`:

```js
// vite.config, or under `vite` in astro.config or nuxt.config
build: {
  cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"]
}
```

Vite also prints warnings like `'scroll-button' is not recognized as a valid pseudo-element` for the Carousel, even without one on the page. They're harmless: the rules stay in the output.

### Install manually

No build step needed. Download the package, or browse it on [jsDelivr](https://cdn.jsdelivr.net/npm/opui-css@next/). The tarball extracts to `package`, so rename it to `opui`:

```sh
npm pack opui-css@next
tar -xzf opui-css-*.tgz
mv package opui
```

Then import the files in a CSS file next to `opui`:

```css
/* styles.css */
@import "./opui/css/layers.css";

@import "./opui/css/theme.palette.css";
@import "./opui/css/theme.base.css";
@import "./opui/css/normalize.css";
@import "./opui/css/components.css";
@import "./opui/css/compat.css";
@import "./opui/css/utils.css";
```

And link it in the `head`:

```html
<link rel="stylesheet" href="styles.css" />
```

If your own CSS reads [Open Props](#open-props), import `./opui/dist/op.css` right after `layers.css`.

The files in the package

```text
opui
├─ css
│  ├─ compat
│  │  ├─ avatar.css
│  │  └─ ...
│  ├─ components
│  │  ├─ accordion.css
│  │  └─ ...
│  ├─ compat.css
│  ├─ components.css
│  ├─ imports.css
│  ├─ layers.css
│  ├─ normalize.css
│  ├─ open-props.css
│  ├─ theme.base.css
│  ├─ theme.palette.css
│  └─ utils.css
├─ dist
│  ├─ op.css
│  ├─ opui.baseline-2023.css
│  ├─ ...
│  ├─ opui.components.css
│  ├─ opui.css
│  └─ opui.no-compat.css
├─ elements
│  ├─ checkbox.js
│  ├─ step-button.js
│  └─ ...
├─ themes
│  ├─ bootstrap.css
│  ├─ brutalist.css
│  ├─ govuk.css
│  ├─ material.css
│  ├─ shadcn.css
│  └─ vice-city.css
└─ tokens.json
```

`dist/op.css` and `css/open-props.css` are Open Props, optional, for your own CSS. `themes/` holds the [example themes](https://opui.dev/html/guide/customizing.md#example-themes) and `tokens.json` the [design tokens](https://opui.dev/html/guide/theme-tokens.md#tokens-json).

### Install via CDN

One file with everything, in the right cascade layers.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/opui-css@next/dist/opui.css" />
```

Use `dist/opui.no-compat.css` without the [browser fallbacks](https://opui.dev/html/guide/browser-support.md#compat), or `dist/opui.baseline-<year>.css` for one Baseline year. Add `dist/op.css` if your own CSS reads [Open Props](#open-props). Pin an exact version, like `@6.0.0`, for full control.

### Scripts

A few features need a script in plain HTML:

| Feature | Import | What it does |
| --- | --- | --- |
| [Character count](https://opui.dev/html/components/field.md#character-count) | `opui-css/elements/character-count.js` | Counts the characters left, in a Field |
| [Close on click](https://opui.dev/html/components/menu.md#basics) | `opui-css/elements/menu.js` | Closes a menu on a click on a link, submit or reset item, and returns focus to a submenu's item after Esc |
| [Close on navigate](https://opui.dev/html/components/drawer.md#navigation) | `opui-css/elements/close-on-navigate.js` | Closes open menus and `[data-close-on-navigate]` drawers when the page navigates |
| [Combobox](https://opui.dev/html/components/combobox.md) | `opui-css/elements/combobox.js` | Filters a field's suggestions into a listbox as you type |
| [Copy](https://opui.dev/html/components/copy.md) | `opui-css/elements/copy.js` | Copies text or a field's value |
| [Dismissible callout](https://opui.dev/html/components/callout.md#dismissible) | `opui-css/elements/callout.js` | Hides a callout with its close button |
| [File upload](https://opui.dev/html/components/file-upload.md) | `opui-css/elements/file-upload.js` | Fires `add` for picked and dropped files, `reject` for files it left out and `remove` for a file's remove button |
| [Indeterminate checkbox](https://opui.dev/html/components/checkbox.md#indeterminate) | `opui-css/elements/checkbox.js` | Sets `indeterminate` from `data-indeterminate` |
| [Password toggle](https://opui.dev/html/components/text-field.md#password-toggle) | `opui-css/elements/password-toggle.js` | Shows and hides the password |
| [Reactions](https://opui.dev/html/components/message.md#saving-reactions) | `opui-css/elements/reactions.js` | Asks your server before a reaction changes |
| [Select all](https://opui.dev/html/components/checkbox.md#select-all) | `opui-css/elements/select-all.js` | Checks or clears a group of checkboxes from one |
| [Sortable table](https://opui.dev/html/components/table.md#sorting) | `opui-css/elements/sortable-table.js` | Sorts a table by a column |
| [Step button](https://opui.dev/html/components/number-field.md) | `opui-css/elements/step-button.js` | Steps a number input's value with its button |
| [Swipe to close](https://opui.dev/html/components/drawer.md#swipe-to-close) | `opui-css/elements/drawer-swipe.js` | Closes a drawer at the top or bottom when it's swiped toward its edge |
| [Toast](https://opui.dev/html/components/toast.md) | `opui-css/elements/toaster.js` | Shows toasts and dismisses them |

Without a bundler, add this import map to the `head`:

```html
<script type="importmap">
  { "imports": { "opui-css/": "https://cdn.jsdelivr.net/npm/opui-css@next/" } }
</script>
```

If you [copied the files](#manual-setup), map `opui-css/` to your `opui` folder instead.

### Next steps

#### [Components](https://opui.dev/html/components.md)

47 components, each with HTML examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

59 pages and sections built from the components.

#### [AI assistants](https://opui.dev/html/llms.txt)

Every page has a Markdown version for your agent, and llms.txt lists them.

#### [Concepts](https://opui.dev/html/guide/concepts.md)

Cascade layers, token tiers, props and classes, and what needs JavaScript.

## Astro

OPUI ships Astro 7 components. Install the package and import what you need.

### Quick start

#### Install and import the CSS

```sh
pnpm add opui-css@next astro@7
```

```sh
npm install opui-css@next astro@7
```

```sh
yarn add opui-css@next astro@7
```

```sh
bun add opui-css@next astro@7
```

```astro
---
// src/layouts/Layout.astro
import "opui-css/css/imports.css"
---
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/astro/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework astro
```

#### Use a component

Each prop renders one class.

```astro
---
import { Button } from "opui-css/astro"
---

<Button color="primary" variant="filled">Save</Button>
```

| You write | It renders |
| --- | --- |
| `<Button>` | `.ui-button` |
| `color="primary"` | `.ui-primary` |
| `variant="filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/astro/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/astro/guide/customizing.md#example-themes), loaded the same way:

Same code as in the HTML section.

### Import only what you use

List the files in a CSS file, and import that file in the layout instead of `imports.css`:

```css
/* src/styles/global.css */
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

```astro
---
// src/layouts/Layout.astro
import "../styles/global.css"
---
```

### Builds

Vite 8, which Astro builds with, rewrites `light-dark()` for older browsers by default. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` still works, but on a part of the page it stops switching after a build. Target browsers that have `light-dark()`:

Same code as in the HTML section.

### TypeScript

`astro check` needs `@astrojs/check` and runs on TypeScript 6, not on 7. Keep `moduleResolution` set to `"bundler"`, as Astro's `tsconfig.json` presets do: with `"nodenext"`, the component props aren't checked.

On TypeScript 7.1, Astro's experimental [`@astrojs/ts-content-mapper`](https://www.npmjs.com/package/@astrojs/ts-content-mapper) lets `tsc --noEmit --runExternalCode` check the `.astro` files instead. `tsc` then checks the components' server code too, which needs Node's types: install `@types/node` and add `"node"` to `types`.

### How to use

Named slots take rich content, like `end-text`.

A [Field](https://opui.dev/astro/components/field.md) wraps your own control. Give the control an `id`, set `for` on the field to it, and name it like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

#### Parts inside your own elements

A part takes what its parent shares while the parent renders: a `TabsItem` takes the group's `name` from `Tabs`, a `DialogTitle` its `id` from `Dialog`. Astro renders the content of a custom element, of a tag held in a variable and of a framework island before the component around it, so a part inside one of them misses what its parent shares. HTML elements and Astro components in between are fine. Pass what the part would have taken:

- `TabsItem`: the same `name` on each, and `checked` on the selected one.
- `ToggleButton` in a `ToggleGroup`: the same `name` on each, `type="radio"` for a single choice, and `checked`.
- `DialogTitle`, `DrawerTitle` and `FieldLegend`: an `id`, with the root's `aria-labelledby` set to it.
- `DialogHeader` and `DrawerHeader` with `closeButton`: `commandfor` set to the dialog's `id`.
- `CalloutIcon`: an empty `<svg aria-hidden="true"></svg>` first in the callout instead.

In development, a `CalloutIcon`, `DialogTitle`, `DrawerTitle`, `TabsItem` or `TabsLabel` that misses it warns, and so does a header's close button with no dialog to close.

### Server runtime

Runs on Node 22.12 or later, Deno and Bun. On Cloudflare, enable `nodejs_compat`.

#### Ids

Components a trigger points at need an `id`. A field takes your control's `id` through `for` and generates none. The other components number the ids they generate per request (`tabs-1`, `tabs-2`), so a page renders the same ids on every build. For ids in your own components, call `createId` from `opui-css/astro`, which uses the same counter:

```astro
---
import { createId } from "opui-css/astro"

const menuId = createId(Astro.locals)("menu")
---
```

A server island renders in a request of its own and counts from 1 again, so give the components inside one an `id`. For another scheme, like random ids that stay unique across requests, set `Astro.locals.$id` in a middleware:

```ts
// src/middleware.ts
import { defineMiddleware } from "astro:middleware"

export const onRequest = defineMiddleware((context, next) => {
  context.locals.$id = (prefix) =>
    `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  return next()
})
```

Add `/// <reference types="opui-css/env.d.ts" />` to `src/env.d.ts`, or create that file with the line, for its type.

### Next steps

#### [Components](https://opui.dev/astro/components.md)

47 components, each with Astro examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/astro/llms.txt)

#### [Concepts](https://opui.dev/astro/guide/concepts.md)

## Nunjucks

OPUI ships every component as a Nunjucks 3 macro. Install the package, add the plugin, and import the macros you need.

### Quick start

#### Install and add the plugin

Needs Node 22.12 or later. Configure Nunjucks once, and link the CSS in your layout.

```sh
pnpm add opui-css@next @11ty/eleventy nunjucks
```

```sh
npm install opui-css@next @11ty/eleventy nunjucks
```

```sh
yarn add opui-css@next @11ty/eleventy nunjucks
```

```sh
bun add opui-css@next @11ty/eleventy nunjucks
```

```js
// eleventy.config.mjs
import opui from "opui-css/nunjucks/eleventy"

export default (eleventyConfig) => {
  eleventyConfig.addPlugin(opui)
  eleventyConfig.addPassthroughCopy({
    "node_modules/opui-css/dist/opui.css": "opui.css",
  })
}
```

```html
<!-- _includes/layout.njk -->
<link rel="stylesheet" href="/opui.css" />
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/nunjucks/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework nunjucks
```

#### Call a macro

Each prop renders one class.

```html
---
# index.njk
layout: layout.njk
---
{% from "opui/index.njk" import Button %}

{% call Button({ color: "primary", variant: "filled" }) %}Save{% endcall %}
```

| You write | It renders |
| --- | --- |
| `Button()` | `.ui-button` |
| `color: "primary"` | `.ui-primary` |
| `variant: "filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/nunjucks/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

Either way you get one `theme.css`. Copy it to your site and link it after opui-css:

```js
// eleventy.config.mjs
eleventyConfig.addPassthroughCopy("theme.css")
```

```html
<link rel="stylesheet" href="/opui.css" />
<link rel="stylesheet" href="/theme.css" />
```

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/nunjucks/guide/customizing.md#example-themes), loaded the same way:

```js
// eleventy.config.mjs
eleventyConfig.addPassthroughCopy({
  "node_modules/opui-css/themes/material.css": "material.css",
})
```

```html
<link rel="stylesheet" href="/material.css" />
```

### Link only what you use

Copy the CSS folders and your own `css` folder to your site:

```js
// eleventy.config.mjs
eleventyConfig.addPassthroughCopy({
  "node_modules/opui-css/css": "opui/css",
})
eleventyConfig.addPassthroughCopy("css")
```

List the files in a CSS file, and link it instead of `opui.css`:

```css
/* css/main.css */
@import "/opui/css/layers.css";
@import "/opui/css/theme.palette.css";
@import "/opui/css/theme.base.css";
@import "/opui/css/normalize.css";
@import "/opui/css/components/button.css";
@import "/opui/css/components/choice.css";
@import "/opui/css/components/checkbox.css";
@import "/opui/css/compat.css";
@import "/opui/css/utils.css";
```

### Without Eleventy

Pass your environment to `configure`:

```js
import nunjucks from "nunjucks"
import { configure } from "opui-css/nunjucks"

const env = configure(nunjucks.configure("views"))
```

It adds the macros under `opui/`, their filters and the `opui` global. It needs `autoescape` on and `throwOnUndefined` off, the Nunjucks defaults, and the macros render the same with `trimBlocks` and `lstripBlocks` on or off. Your own templates come first, so `views/opui/Button.njk` replaces the Button macro. A replacement defines that one macro and imports any other from `opui/`: when two macros sit in one template, Nunjucks runs a `{% call %}` body with the variables of the macro it calls.

### How to use

Each macro takes one dict with the component's props, such as `Button({ variant: "filled" })`. Keyword arguments, such as `Button(variant="filled")`, throw and show the dict to pass instead. The default slot is the body of `{% call %}`, and named slots go in `slots` under their camelCase name, as a string or captured with `{% set %}`:

```html
{% from "opui/index.njk" import Field %}

{% set start %}<b>@</b>{% endset %}
{% call Field({ for: "handle", label: "Handle", slots: { start: start } }) %}
  <input aria-describedby="handle-start" id="handle" />
{% endcall %}
```

Props are text, as in the other frameworks: a value marked `| safe` prints escaped, in attributes too, so markup goes in a slot. A prop set to `none` renders as a prop not given, so its default applies.

A slot prints as markup, a string too, so escape data you pass as one: `slots: { end: row.unit | escape }`.

Nunjucks runs no async filter or shortcode in a `{% call %}` body or a `{% set %}` capture. Run it first in a `{% set %}` expression, and print the result in the slot:

```js
// eleventy.config.mjs
import Image, { generateHTML } from "@11ty/eleventy-img"

eleventyConfig.addFilter("image", async (src, alt) =>
  generateHTML(await Image(src, { outputDir: "_site/img/" }), { alt }),
)
```

```html
{% from "opui/Card.njk" import Card %}

{% set photo = "sunburst.jpg" | image("A sunburst bass") %}
{% call Card() %}{{ photo | safe }}{% endcall %}
```

Keys the macro doesn't take go to its element as attributes. Import a macro on its own with `{% from "opui/Button.njk" import Button %}`, or all of them as `{% import "opui/index.njk" as ui %}`. Each import of `opui/index.njk` loads every macro, so a partial that renders many times imports from `opui/<Name>.njk`.

A [Field](https://opui.dev/nunjucks/components/field.md) wraps your own control. Give the control an `id`, set `for` on the field to it, and name it like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

### Scripts

The macros render markup only. A few features need a script:

| Feature | Import | What it does |
| --- | --- | --- |
| [Character count](https://opui.dev/nunjucks/components/field.md#character-count) | `opui-css/elements/character-count.js` | Counts the characters left, in a Field |
| [Close on click](https://opui.dev/nunjucks/components/menu.md#basics) | `opui-css/elements/menu.js` | Closes a menu on a click on a link, submit or reset item, and returns focus to a submenu's item after Esc |
| [Close on navigate](https://opui.dev/nunjucks/components/drawer.md#navigation) | `opui-css/elements/close-on-navigate.js` | Closes open menus and `[data-close-on-navigate]` drawers when the page navigates |
| [Combobox](https://opui.dev/nunjucks/components/combobox.md) | `opui-css/elements/combobox.js` | Filters a field's suggestions into a listbox as you type |
| [Copy](https://opui.dev/nunjucks/components/copy.md) | `opui-css/elements/copy.js` | Copies text or a field's value |
| [Dismissible callout](https://opui.dev/nunjucks/components/callout.md#dismissible) | `opui-css/elements/callout.js` | Hides a callout with its close button |
| [File upload](https://opui.dev/nunjucks/components/file-upload.md) | `opui-css/elements/file-upload.js` | Fires `add` for picked and dropped files, `reject` for files it left out and `remove` for a file's remove button |
| [Indeterminate checkbox](https://opui.dev/nunjucks/components/checkbox.md#indeterminate) | `opui-css/elements/checkbox.js` | Sets `indeterminate` from `data-indeterminate` |
| [Password toggle](https://opui.dev/nunjucks/components/text-field.md#password-toggle) | `opui-css/elements/password-toggle.js` | Shows and hides the password |
| [Reactions](https://opui.dev/nunjucks/components/message.md#saving-reactions) | `opui-css/elements/reactions.js` | Asks your server before a reaction changes |
| [Select all](https://opui.dev/nunjucks/components/checkbox.md#select-all) | `opui-css/elements/select-all.js` | Checks or clears a group of checkboxes from one |
| [Sortable table](https://opui.dev/nunjucks/components/table.md#sorting) | `opui-css/elements/sortable-table.js` | Sorts a table by a column |
| [Step button](https://opui.dev/nunjucks/components/number-field.md) | `opui-css/elements/step-button.js` | Steps a number input's value with its button |
| [Swipe to close](https://opui.dev/nunjucks/components/drawer.md#swipe-to-close) | `opui-css/elements/drawer-swipe.js` | Closes a drawer at the top or bottom when it's swiped toward its edge |
| [Toast](https://opui.dev/nunjucks/components/toast.md) | `opui-css/elements/toaster.js` | Shows toasts and dismisses them |

Without a bundler, copy the scripts to your site:

```js
// eleventy.config.mjs
eleventyConfig.addPassthroughCopy({
  "node_modules/opui-css/elements": "opui/elements",
})
```

And map the package in the `head`:

```html
<script type="importmap">
  { "imports": { "opui-css/": "/opui/" } }
</script>
```

### Ids

Components a trigger points at need an `id`. Generated ids come from one counter per environment, so they never repeat, but their numbers follow the render order. The Eleventy plugin starts the counter again in every build. Pass `id` where it has to stay the same, or your own generator as `configure(env, { id })`.

### Warnings

Unless `NODE_ENV` is `production`, a key that is no prop and no attribute of the element, or a slot the macro doesn't have, warns once:

```text
[OPUI Button] Unknown prop "lable": Button has no prop by that name and its element no attribute, so it renders as an attribute.
```

A macro called with anything but one dict, such as `Button("Save")`, throws there instead.

### Next steps

#### [Components](https://opui.dev/nunjucks/components.md)

47 components, each with Nunjucks examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/nunjucks/llms.txt)

#### [Concepts](https://opui.dev/nunjucks/guide/concepts.md)

## React

OPUI ships React 19 components. Install the package and import what you need.

### Quick start

#### Install and import the CSS

```sh
pnpm add opui-css@next react@19 react-dom@19
```

```sh
npm install opui-css@next react@19 react-dom@19
```

```sh
yarn add opui-css@next react@19 react-dom@19
```

```sh
bun add opui-css@next react@19 react-dom@19
```

```tsx
// src/main.tsx, or app/layout.tsx in Next
import "opui-css/css/imports.css"
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/react/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework react
```

#### Use a component

Each prop renders one class.

```tsx
import { Button } from "opui-css/react"

export default function App() {
  return <Button color="primary" variant="filled">Save</Button>
}
```

| You write | It renders |
| --- | --- |
| `<Button>` | `.ui-button` |
| `color="primary"` | `.ui-primary` |
| `variant="filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/react/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/react/guide/customizing.md#example-themes), loaded the same way:

Same code as in the HTML section.

### Import only what you use

List the files in a CSS file, and import that file in your entry instead of `imports.css`:

```css
/* src/styles/main.css */
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

```tsx
// src/main.tsx, or app/layout.tsx in Next
import "./styles/main.css"
```

Next and Vite drop the components you don't use. Metro, which Expo uses, can keep all of `opui-css/react`, so import each component on its own there:

```tsx
import Button from "opui-css/components/Button/Button.react"
```

### Builds

Next 16 and Vite 8 rewrite `light-dark()` for older browsers by default. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` still works, but on a part of the page it stops switching after a build. Target browsers that have `light-dark()`:

```js
// next.config
experimental: {
  lightningCssFeatures: {
    exclude: ["light-dark"]
  },
  useLightningcss: true
}
```

Expo (Metro) rewrites it too, for the targets in `browserslist`: the [README](https://github.com/felix-bohlin/ui/blob/main/packages/opui/README.md#builds-that-rewrite-light-dark) has the list for `package.json`.

### TypeScript

The types work with TypeScript 6 and 7, with `moduleResolution` set to `"bundler"` or `"nodenext"`.

### How to use

Slots are props: `children`, and camelCased names like `endText`.

A [Field](https://opui.dev/react/components/field.md) wraps your own control. Give the control an `id`, set `htmlFor` on the field to it, and bind it like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

### Reaching the element

Every component hands `ref` to its root element, typed for it: a `Dialog` ref is an `HTMLDialogElement`. Most of the time you need none: a `Button` with `command="show-modal"` and `commandfor` opens a dialog by its `id`, and its click handler can set your state at the same time. When a script opens it, such as after a check, reach the element:

```tsx
"use client"

import { useRef } from "react"
import { Button, Dialog, DialogContent } from "opui-css/react"

export function Confirm() {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Delete</Button>
      <Dialog aria-label="Delete the file?" id="confirm" ref={dialog}>
        <DialogContent>The file goes to the bin for 30 days.</DialogContent>
      </Dialog>
    </>
  )
}
```

### Server rendering

Every component renders full HTML on the server. Components with state or effects are marked `"use client"`, the rest are Server Components. The props in the last column need hydration.

A choice the user makes before the page hydrates stays on screen. The form controls pass `value`, `checked`, their defaults and `onChange` to the native input, and `Rating`, `Tabs` and `ToggleGroup` render their inputs like native radios, so they work like plain React inputs: React doesn't call `onChange` or `onValueChange` for that choice, and a controlled value misses it. A form that reads its values on submit gets it.

- **76** of 78 need no hydration
- **2** hydrate for `indeterminate`
- **53** are Server Components

| Component | Client | Server | Server Component | Needs hydration |
| --- | --- | --- | --- | --- |
| [`Accordion`](https://opui.dev/react/components/accordion.md) | Yes | Yes | Yes | - |
| [`AccordionActions`](https://opui.dev/react/components/accordion.md) | Yes | Yes | Yes | - |
| [`AccordionSummary`](https://opui.dev/react/components/accordion.md) | Yes | Yes | Yes | - |
| [`Anchor`](https://opui.dev/react/components/anchor.md) | Yes | Yes | Yes | - |
| [`AnchorContent`](https://opui.dev/react/components/anchor.md) | Yes | Yes | Yes | - |
| [`Avatar`](https://opui.dev/react/components/avatar.md) | Yes | Yes | Yes | - |
| [`AvatarGroup`](https://opui.dev/react/components/avatar.md) | Yes | Yes | Yes | - |
| [`Badge`](https://opui.dev/react/components/badge.md) | Yes | Yes | Yes | - |
| [`Breadcrumb`](https://opui.dev/react/components/breadcrumb.md) | Yes | Yes | Yes | - |
| [`BreadcrumbItem`](https://opui.dev/react/components/breadcrumb.md) | Yes | Yes | Yes | - |
| [`Button`](https://opui.dev/react/components/button.md) | Yes | Yes | Yes | - |
| [`Callout`](https://opui.dev/react/components/callout.md) | Yes | Yes | No but `CalloutActions` and `CalloutContent` are | - |
| [`Card`](https://opui.dev/react/components/card.md) | Yes | Yes | Yes | - |
| [`CardActions`](https://opui.dev/react/components/card.md) | Yes | Yes | Yes | - |
| [`CardHeader`](https://opui.dev/react/components/card.md) | Yes | Yes | Yes | - |
| [`Carousel`](https://opui.dev/react/components/carousel.md) | Yes | Yes | Yes | - |
| [`CharacterCount`](https://opui.dev/react/components/field.md) | Yes | Yes | No | - |
| [`Checkbox`](https://opui.dev/react/components/checkbox.md) | Yes | No | Yes | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component loads the module once it hydrates, so the box looks unchecked until then. Import `opui-css/elements/checkbox.js` in the page. |
| [`CheckboxInput`](https://opui.dev/react/components/checkbox.md) | Yes | No | No | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component loads the module once it hydrates, so the box looks unchecked until then. Import `opui-css/elements/checkbox.js` in the page. |
| [`Chip`](https://opui.dev/react/components/chip.md) | Yes | Yes | Yes | - |
| [`Combobox`](https://opui.dev/react/components/combobox.md) | Yes | Yes | No | - |
| [`ControlGroup`](https://opui.dev/react/components/control-group.md) | Yes | Yes | Yes | - |
| [`Copy`](https://opui.dev/react/components/copy.md) | Yes | Yes | No | - |
| [`DescriptionList`](https://opui.dev/react/components/description-list.md) | Yes | Yes | Yes | - |
| [`DescriptionListItem`](https://opui.dev/react/components/description-list.md) | Yes | Yes | Yes | - |
| [`Dialog`](https://opui.dev/react/components/dialog.md) | Yes | Yes | No but `DialogContent` is | - |
| [`DialogFooter`](https://opui.dev/react/components/dialog.md) | Yes | Yes | Yes | - |
| [`DialogHeader`](https://opui.dev/react/components/dialog.md) | Yes | Yes | No | - |
| [`Divider`](https://opui.dev/react/components/divider.md) | Yes | Yes | Yes | - |
| [`Drawer`](https://opui.dev/react/components/drawer.md) | Yes | Yes | No but `DrawerContent` is | - |
| [`DrawerFooter`](https://opui.dev/react/components/drawer.md) | Yes | Yes | Yes | - |
| [`DrawerHeader`](https://opui.dev/react/components/drawer.md) | Yes | Yes | No | - |
| [`Field`](https://opui.dev/react/components/field.md) | Yes | Yes | Yes | - |
| [`FieldDescription`](https://opui.dev/react/components/form.md) | Yes | Yes | Yes | - |
| [`FieldGroup`](https://opui.dev/react/components/form.md) | Yes | Yes | Yes | - |
| [`FieldLegend`](https://opui.dev/react/components/form.md) | Yes | Yes | No | - |
| [`Fieldset`](https://opui.dev/react/components/form.md) | Yes | Yes | No | - |
| [`FileUpload`](https://opui.dev/react/components/file-upload.md) | Yes | Yes | No | - |
| [`Form`](https://opui.dev/react/components/form.md) | Yes | Yes | Yes | - |
| [`List`](https://opui.dev/react/components/list.md) | Yes | Yes | Yes | - |
| [`ListItem`](https://opui.dev/react/components/list.md) | Yes | Yes | Yes | - |
| [`Menu`](https://opui.dev/react/components/menu.md) | Yes | Yes | No | - |
| [`Message`](https://opui.dev/react/components/message.md) | Yes | Yes | Yes | - |
| [`MessageList`](https://opui.dev/react/components/message.md) | Yes | Yes | Yes | - |
| [`Meter`](https://opui.dev/react/components/meter.md) | Yes | Yes | Yes | - |
| [`OneTimeCode`](https://opui.dev/react/components/one-time-code.md) | Yes | Yes | Yes | - |
| [`PasswordToggle`](https://opui.dev/react/components/text-field.md) | Yes | Yes | No | - |
| [`Popover`](https://opui.dev/react/components/popover.md) | Yes | Yes | Yes | - |
| [`Progress`](https://opui.dev/react/components/progress.md) | Yes | Yes | Yes | - |
| [`Radio`](https://opui.dev/react/components/radio.md) | Yes | Yes | Yes | - |
| [`RadioInput`](https://opui.dev/react/components/radio.md) | Yes | Yes | Yes | - |
| [`Rating`](https://opui.dev/react/components/rating.md) | Yes | Yes | No | - |
| [`Reactions`](https://opui.dev/react/components/message.md) | Yes | Yes | No | - |
| [`SelectAll`](https://opui.dev/react/components/checkbox.md) | Yes | Yes | No | - |
| [`SelectButton`](https://opui.dev/react/components/select.md) | Yes | Yes | Yes | - |
| [`SortableTable`](https://opui.dev/react/components/table.md) | Yes | Yes | No | - |
| [`Stat`](https://opui.dev/react/components/stat.md) | Yes | Yes | Yes | - |
| [`StepButton`](https://opui.dev/react/components/number-field.md) | Yes | Yes | No | - |
| [`Stepper`](https://opui.dev/react/components/stepper.md) | Yes | Yes | Yes | - |
| [`StepperItem`](https://opui.dev/react/components/stepper.md) | Yes | Yes | Yes | - |
| [`Switch`](https://opui.dev/react/components/switch.md) | Yes | Yes | Yes | - |
| [`SwitchInput`](https://opui.dev/react/components/switch.md) | Yes | Yes | Yes | - |
| [`Table`](https://opui.dev/react/components/table.md) | Yes | Yes | Yes | - |
| [`TableCell`](https://opui.dev/react/components/table.md) | Yes | Yes | Yes | - |
| [`TableColumn`](https://opui.dev/react/components/table.md) | Yes | Yes | Yes | - |
| [`TableColumnGroup`](https://opui.dev/react/components/table.md) | Yes | Yes | Yes | - |
| [`TableHeaderCell`](https://opui.dev/react/components/table.md) | Yes | Yes | Yes | - |
| [`Tabs`](https://opui.dev/react/components/tabs.md) | Yes | Yes | No | - |
| [`TabsItem`](https://opui.dev/react/components/tabs.md) | Yes | Yes | No | - |
| [`TabsLabel`](https://opui.dev/react/components/tabs.md) | Yes | Yes | No | - |
| [`TabsPanel`](https://opui.dev/react/components/tabs.md) | Yes | Yes | Yes | - |
| [`Timeline`](https://opui.dev/react/components/timeline.md) | Yes | Yes | Yes | - |
| [`TimelineItem`](https://opui.dev/react/components/timeline.md) | Yes | Yes | Yes | - |
| [`Toaster`](https://opui.dev/react/components/toast.md) | Yes | Yes | No | - |
| [`ToggleButton`](https://opui.dev/react/components/toggle.md) | Yes | Yes | No | - |
| [`ToggleGroup`](https://opui.dev/react/components/toggle.md) | Yes | Yes | No | - |
| [`Tooltip`](https://opui.dev/react/components/tooltip.md) | Yes | Yes | Yes | - |
| [`TooltipContent`](https://opui.dev/react/components/tooltip.md) | Yes | Yes | Yes | - |

### Next steps

#### [Components](https://opui.dev/react/components.md)

47 components, each with React examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/react/llms.txt)

#### [Concepts](https://opui.dev/react/guide/concepts.md)

## Solid

OPUI ships Solid 2 components. Install the package and import what you need.

### Quick start

#### Install and import the CSS

```sh
pnpm add opui-css@next solid-js@2 @solidjs/web@2
```

```sh
npm install opui-css@next solid-js@2 @solidjs/web@2
```

```sh
yarn add opui-css@next solid-js@2 @solidjs/web@2
```

```sh
bun add opui-css@next solid-js@2 @solidjs/web@2
```

```tsx
// src/index.tsx
import "opui-css/css/imports.css"
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/solid/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework solid
```

#### Use a component

Each prop renders one class.

```tsx
import { Button } from "opui-css/solid"

export default function App() {
  return <Button color="primary" variant="filled">Save</Button>
}
```

| You write | It renders |
| --- | --- |
| `<Button>` | `.ui-button` |
| `color="primary"` | `.ui-primary` |
| `variant="filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/solid/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/solid/guide/customizing.md#example-themes), loaded the same way:

Same code as in the HTML section.

### Import only what you use

List the files in a CSS file, and import that file in your entry instead of `imports.css`:

```css
/* src/styles/main.css */
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

```tsx
// src/index.tsx
import "./styles/main.css"
```

### Builds

The components ship as `.jsx` files with their types, which `@solidjs/vite-plugin` compiles with your Solid through the package's `solid` export condition, for server rendering too.

### TypeScript

The types work with TypeScript 6 and 7, with `moduleResolution` set to `"bundler"` and `jsxImportSource` set to `"@solidjs/web"`.

### How to use

Slots are props: `children`, and camelCased names like `endText`.

A [Field](https://opui.dev/solid/components/field.md) wraps your own control. Give the control an `id`, set `for` on the field to it, and bind it like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

A prop you pass as `undefined` or `null` counts as not passed, so it never removes an attribute the component sets: `<List role={undefined}>` keeps `role="list"`. Pass another value to change it.

### Reaching the element

Every component hands `ref` to its root element, typed for it: a `Dialog` ref is an `HTMLDialogElement`. Most of the time you need none: a `Button` with `command="show-modal"` and `commandfor` opens a dialog by its `id`, and its click handler can set your state at the same time. When a script opens it, such as after a check, reach the element:

```tsx
import { Button, Dialog, DialogContent } from "opui-css/solid"

export function Confirm() {
  let dialog: HTMLDialogElement | undefined

  return (
    <>
      <Button onClick={() => dialog?.showModal()}>Delete</Button>
      <Dialog
        aria-label="Delete the file?"
        id="confirm"
        ref={(element) => (dialog = element)}
      >
        <DialogContent>The file goes to the bin for 30 days.</DialogContent>
      </Dialog>
    </>
  )
}
```

### Server rendering

Every component renders full HTML on the server and hydrates. Solid 2 renders on the server with the `start` and `ssr` options of `@solidjs/vite-plugin`, which need no setting for the package:

```ts
// vite.config.ts
import solid from "@solidjs/vite-plugin"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [solid({ ssr: true, start: true })],
})
```

With `start`, the plugin builds its entries from `src/App.tsx` instead of `index.html` and `src/index.tsx`, so import the CSS there:

```ts
// src/App.tsx
import "opui-css/css/imports.css"
```

A page with more than one root gives each its own `renderId` in `renderToString` and `hydrate`, so the ids the components generate differ between the roots. Roots hydrated in the same task each claim their server markup. A root hydrated in a later task renders again over its markup, so load the code of every root first and call `hydrate` for all of them in one loop.

The props in the last column need hydration.

A choice the user makes before the page hydrates stays on screen, as on a plain Solid input: Solid doesn't call `onChange` or `onValueChange` for it, and a controlled value misses it. A form that reads its values on submit gets it.

- **76** of 78 need no hydration
- **2** hydrate for `indeterminate`

| Component | Client | Server | Needs hydration |
| --- | --- | --- | --- |
| [`Accordion`](https://opui.dev/solid/components/accordion.md) | Yes | Yes | - |
| [`AccordionActions`](https://opui.dev/solid/components/accordion.md) | Yes | Yes | - |
| [`AccordionSummary`](https://opui.dev/solid/components/accordion.md) | Yes | Yes | - |
| [`Anchor`](https://opui.dev/solid/components/anchor.md) | Yes | Yes | - |
| [`AnchorContent`](https://opui.dev/solid/components/anchor.md) | Yes | Yes | - |
| [`Avatar`](https://opui.dev/solid/components/avatar.md) | Yes | Yes | - |
| [`AvatarGroup`](https://opui.dev/solid/components/avatar.md) | Yes | Yes | - |
| [`Badge`](https://opui.dev/solid/components/badge.md) | Yes | Yes | - |
| [`Breadcrumb`](https://opui.dev/solid/components/breadcrumb.md) | Yes | Yes | - |
| [`BreadcrumbItem`](https://opui.dev/solid/components/breadcrumb.md) | Yes | Yes | - |
| [`Button`](https://opui.dev/solid/components/button.md) | Yes | Yes | - |
| [`Callout`](https://opui.dev/solid/components/callout.md) | Yes | Yes | - |
| [`Card`](https://opui.dev/solid/components/card.md) | Yes | Yes | - |
| [`CardActions`](https://opui.dev/solid/components/card.md) | Yes | Yes | - |
| [`CardHeader`](https://opui.dev/solid/components/card.md) | Yes | Yes | - |
| [`Carousel`](https://opui.dev/solid/components/carousel.md) | Yes | Yes | - |
| [`CharacterCount`](https://opui.dev/solid/components/field.md) | Yes | Yes | - |
| [`Checkbox`](https://opui.dev/solid/components/checkbox.md) | Yes | No | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. |
| [`CheckboxInput`](https://opui.dev/solid/components/checkbox.md) | Yes | No | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. |
| [`Chip`](https://opui.dev/solid/components/chip.md) | Yes | Yes | - |
| [`Combobox`](https://opui.dev/solid/components/combobox.md) | Yes | Yes | - |
| [`ControlGroup`](https://opui.dev/solid/components/control-group.md) | Yes | Yes | - |
| [`Copy`](https://opui.dev/solid/components/copy.md) | Yes | Yes | - |
| [`DescriptionList`](https://opui.dev/solid/components/description-list.md) | Yes | Yes | - |
| [`DescriptionListItem`](https://opui.dev/solid/components/description-list.md) | Yes | Yes | - |
| [`Dialog`](https://opui.dev/solid/components/dialog.md) | Yes | Yes | - |
| [`DialogFooter`](https://opui.dev/solid/components/dialog.md) | Yes | Yes | - |
| [`DialogHeader`](https://opui.dev/solid/components/dialog.md) | Yes | Yes | - |
| [`Divider`](https://opui.dev/solid/components/divider.md) | Yes | Yes | - |
| [`Drawer`](https://opui.dev/solid/components/drawer.md) | Yes | Yes | - |
| [`DrawerFooter`](https://opui.dev/solid/components/drawer.md) | Yes | Yes | - |
| [`DrawerHeader`](https://opui.dev/solid/components/drawer.md) | Yes | Yes | - |
| [`Field`](https://opui.dev/solid/components/field.md) | Yes | Yes | - |
| [`FieldDescription`](https://opui.dev/solid/components/form.md) | Yes | Yes | - |
| [`FieldGroup`](https://opui.dev/solid/components/form.md) | Yes | Yes | - |
| [`FieldLegend`](https://opui.dev/solid/components/form.md) | Yes | Yes | - |
| [`Fieldset`](https://opui.dev/solid/components/form.md) | Yes | Yes | - |
| [`FileUpload`](https://opui.dev/solid/components/file-upload.md) | Yes | Yes | - |
| [`Form`](https://opui.dev/solid/components/form.md) | Yes | Yes | - |
| [`List`](https://opui.dev/solid/components/list.md) | Yes | Yes | - |
| [`ListItem`](https://opui.dev/solid/components/list.md) | Yes | Yes | - |
| [`Menu`](https://opui.dev/solid/components/menu.md) | Yes | Yes | - |
| [`Message`](https://opui.dev/solid/components/message.md) | Yes | Yes | - |
| [`MessageList`](https://opui.dev/solid/components/message.md) | Yes | Yes | - |
| [`Meter`](https://opui.dev/solid/components/meter.md) | Yes | Yes | - |
| [`OneTimeCode`](https://opui.dev/solid/components/one-time-code.md) | Yes | Yes | - |
| [`PasswordToggle`](https://opui.dev/solid/components/text-field.md) | Yes | Yes | - |
| [`Popover`](https://opui.dev/solid/components/popover.md) | Yes | Yes | - |
| [`Progress`](https://opui.dev/solid/components/progress.md) | Yes | Yes | - |
| [`Radio`](https://opui.dev/solid/components/radio.md) | Yes | Yes | - |
| [`RadioInput`](https://opui.dev/solid/components/radio.md) | Yes | Yes | - |
| [`Rating`](https://opui.dev/solid/components/rating.md) | Yes | Yes | - |
| [`Reactions`](https://opui.dev/solid/components/message.md) | Yes | Yes | - |
| [`SelectAll`](https://opui.dev/solid/components/checkbox.md) | Yes | Yes | - |
| [`SelectButton`](https://opui.dev/solid/components/select.md) | Yes | Yes | - |
| [`SortableTable`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`Stat`](https://opui.dev/solid/components/stat.md) | Yes | Yes | - |
| [`StepButton`](https://opui.dev/solid/components/number-field.md) | Yes | Yes | - |
| [`Stepper`](https://opui.dev/solid/components/stepper.md) | Yes | Yes | - |
| [`StepperItem`](https://opui.dev/solid/components/stepper.md) | Yes | Yes | - |
| [`Switch`](https://opui.dev/solid/components/switch.md) | Yes | Yes | - |
| [`SwitchInput`](https://opui.dev/solid/components/switch.md) | Yes | Yes | - |
| [`Table`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`TableCell`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`TableColumn`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`TableColumnGroup`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`TableHeaderCell`](https://opui.dev/solid/components/table.md) | Yes | Yes | - |
| [`Tabs`](https://opui.dev/solid/components/tabs.md) | Yes | Yes | - |
| [`TabsItem`](https://opui.dev/solid/components/tabs.md) | Yes | Yes | - |
| [`TabsLabel`](https://opui.dev/solid/components/tabs.md) | Yes | Yes | - |
| [`TabsPanel`](https://opui.dev/solid/components/tabs.md) | Yes | Yes | - |
| [`Timeline`](https://opui.dev/solid/components/timeline.md) | Yes | Yes | - |
| [`TimelineItem`](https://opui.dev/solid/components/timeline.md) | Yes | Yes | - |
| [`Toaster`](https://opui.dev/solid/components/toast.md) | Yes | Yes | - |
| [`ToggleButton`](https://opui.dev/solid/components/toggle.md) | Yes | Yes | - |
| [`ToggleGroup`](https://opui.dev/solid/components/toggle.md) | Yes | Yes | - |
| [`Tooltip`](https://opui.dev/solid/components/tooltip.md) | Yes | Yes | - |
| [`TooltipContent`](https://opui.dev/solid/components/tooltip.md) | Yes | Yes | - |

### Next steps

#### [Components](https://opui.dev/solid/components.md)

47 components, each with Solid examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/solid/llms.txt)

#### [Concepts](https://opui.dev/solid/guide/concepts.md)

## Svelte

OPUI ships components for Svelte 5.57 and later. Install the package and import what you need.

### Quick start

#### Install and import the CSS

```sh
pnpm add opui-css@next svelte@5
```

```sh
npm install opui-css@next svelte@5
```

```sh
yarn add opui-css@next svelte@5
```

```sh
bun add opui-css@next svelte@5
```

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import "opui-css/css/imports.css"

  let { children } = $props()
</script>

{@render children()}
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/svelte/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework svelte
```

#### Use a component

Each prop renders one class.

```svelte
<script lang="ts">
  import { Button } from "opui-css/svelte"
</script>

<Button color="primary" variant="filled">Save</Button>
```

| You write | It renders |
| --- | --- |
| `<Button>` | `.ui-button` |
| `color="primary"` | `.ui-primary` |
| `variant="filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/svelte/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/svelte/guide/customizing.md#example-themes), loaded the same way:

Same code as in the HTML section.

### Import only what you use

List the files in a CSS file, and import that file in your layout instead of `imports.css`:

```css
/* src/styles/main.css */
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import "../styles/main.css"

  let { children } = $props()
</script>

{@render children()}
```

### Builds

Vite 8, which SvelteKit builds with, rewrites `light-dark()` for older browsers by default. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` still works, but on a part of the page it stops switching after a build. Target browsers that have `light-dark()`:

Same code as in the HTML section.

### TypeScript

The types resolve with `moduleResolution` set to `"bundler"` or `"nodenext"`. `svelte-check` 4.8 runs on TypeScript 6. For TypeScript 7.1, install it next to TypeScript 6 with Svelte's content mapper:

```sh
npm install -D typescript@6 @typescript/native@npm:typescript@7 @sveltejs/ts-content-mapper
```

List the mapper next to `compilerOptions`, and run `svelte-check --tsgo`:

```json
// tsconfig.json
{
  "contentMappers": [{ "package": "@sveltejs/ts-content-mapper" }]
}
```

The types need `skipLibCheck: true` in `tsconfig.json`, as the Svelte and SvelteKit templates set it. Without it, `svelte-check` reports a union type that is too complex to represent.

### How to use

Slots are snippets: `children`, and camelCased names like `endText`.

A [Field](https://opui.dev/svelte/components/field.md) wraps your own control. Give the control an `id`, set `for` on the field to it, and bind it like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

These components bind their own value:

| Binding | Components |
| --- | --- |
| `bind:checked` | [Checkbox](https://opui.dev/svelte/components/checkbox.md), [CheckboxInput](https://opui.dev/svelte/components/checkbox.md), [Switch](https://opui.dev/svelte/components/switch.md), [SwitchInput](https://opui.dev/svelte/components/switch.md), [ToggleButton](https://opui.dev/svelte/components/toggle.md) |
| `bind:group` | [Checkbox](https://opui.dev/svelte/components/checkbox.md), [CheckboxInput](https://opui.dev/svelte/components/checkbox.md), [Radio](https://opui.dev/svelte/components/radio.md), [RadioInput](https://opui.dev/svelte/components/radio.md), [Switch](https://opui.dev/svelte/components/switch.md), [SwitchInput](https://opui.dev/svelte/components/switch.md) |
| `bind:open` | [Accordion](https://opui.dev/svelte/components/accordion.md) |
| `bind:value` | [Rating](https://opui.dev/svelte/components/rating.md), [Tabs](https://opui.dev/svelte/components/tabs.md), [ToggleGroup](https://opui.dev/svelte/components/toggle.md) |

### Reaching the element

Every component spreads its other props on its root element, attachments too, so `{@attach}` on a component reaches the element, typed for it: a `Dialog` attachment gets the `HTMLDialogElement`. Most of the time you need none: a `Button` with `command="show-modal"` and `commandfor` opens a dialog by its `id`, and its click handler can set your state at the same time. When a script opens it, such as after a check, reach the element:

```svelte
<script lang="ts">
  import { Button, Dialog, DialogContent } from "opui-css/svelte"

  let dialog: HTMLDialogElement | undefined
</script>

<Button onclick={() => dialog?.showModal()}>Delete</Button>
<Dialog
  aria-label="Delete the file?"
  id="confirm"
  {@attach (element) => {
    dialog = element
  }}
>
  <DialogContent>The file goes to the bin for 30 days.</DialogContent>
</Dialog>
```

### Server rendering

Every component renders full HTML on the server. The props in the last column need hydration.

- **67** of 78 need no hydration
- **11** hydrate for `bind:checked`, `bind:group`, `bind:open`, `bind:value`, `indeterminate`

| Component | Client | Server | Needs hydration |
| --- | --- | --- | --- |
| [`Accordion`](https://opui.dev/svelte/components/accordion.md) | Yes | No | `bind:open` **Needs hydration** The bound value only updates on the client. The accordion still opens and closes, and one opened before the page hydrates hands `true` to the binding. |
| [`AccordionActions`](https://opui.dev/svelte/components/accordion.md) | Yes | Yes | - |
| [`AccordionSummary`](https://opui.dev/svelte/components/accordion.md) | Yes | Yes | - |
| [`Anchor`](https://opui.dev/svelte/components/anchor.md) | Yes | Yes | - |
| [`AnchorContent`](https://opui.dev/svelte/components/anchor.md) | Yes | Yes | - |
| [`Avatar`](https://opui.dev/svelte/components/avatar.md) | Yes | Yes | - |
| [`AvatarGroup`](https://opui.dev/svelte/components/avatar.md) | Yes | Yes | - |
| [`Badge`](https://opui.dev/svelte/components/badge.md) | Yes | Yes | - |
| [`Breadcrumb`](https://opui.dev/svelte/components/breadcrumb.md) | Yes | Yes | - |
| [`BreadcrumbItem`](https://opui.dev/svelte/components/breadcrumb.md) | Yes | Yes | - |
| [`Button`](https://opui.dev/svelte/components/button.md) | Yes | Yes | - |
| [`Callout`](https://opui.dev/svelte/components/callout.md) | Yes | Yes | - |
| [`Card`](https://opui.dev/svelte/components/card.md) | Yes | Yes | - |
| [`CardActions`](https://opui.dev/svelte/components/card.md) | Yes | Yes | - |
| [`CardHeader`](https://opui.dev/svelte/components/card.md) | Yes | Yes | - |
| [`Carousel`](https://opui.dev/svelte/components/carousel.md) | Yes | Yes | - |
| [`CharacterCount`](https://opui.dev/svelte/components/field.md) | Yes | Yes | - |
| [`Checkbox`](https://opui.dev/svelte/components/checkbox.md) | Yes | No | `bind:checked` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. |
| [`CheckboxInput`](https://opui.dev/svelte/components/checkbox.md) | Yes | No | `bind:checked` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. |
| [`Chip`](https://opui.dev/svelte/components/chip.md) | Yes | Yes | - |
| [`Combobox`](https://opui.dev/svelte/components/combobox.md) | Yes | Yes | - |
| [`ControlGroup`](https://opui.dev/svelte/components/control-group.md) | Yes | Yes | - |
| [`Copy`](https://opui.dev/svelte/components/copy.md) | Yes | Yes | - |
| [`DescriptionList`](https://opui.dev/svelte/components/description-list.md) | Yes | Yes | - |
| [`DescriptionListItem`](https://opui.dev/svelte/components/description-list.md) | Yes | Yes | - |
| [`Dialog`](https://opui.dev/svelte/components/dialog.md) | Yes | Yes | - |
| [`DialogFooter`](https://opui.dev/svelte/components/dialog.md) | Yes | Yes | - |
| [`DialogHeader`](https://opui.dev/svelte/components/dialog.md) | Yes | Yes | - |
| [`Divider`](https://opui.dev/svelte/components/divider.md) | Yes | Yes | - |
| [`Drawer`](https://opui.dev/svelte/components/drawer.md) | Yes | Yes | - |
| [`DrawerFooter`](https://opui.dev/svelte/components/drawer.md) | Yes | Yes | - |
| [`DrawerHeader`](https://opui.dev/svelte/components/drawer.md) | Yes | Yes | - |
| [`Field`](https://opui.dev/svelte/components/field.md) | Yes | Yes | - |
| [`FieldDescription`](https://opui.dev/svelte/components/form.md) | Yes | Yes | - |
| [`FieldGroup`](https://opui.dev/svelte/components/form.md) | Yes | Yes | - |
| [`FieldLegend`](https://opui.dev/svelte/components/form.md) | Yes | Yes | - |
| [`Fieldset`](https://opui.dev/svelte/components/form.md) | Yes | Yes | - |
| [`FileUpload`](https://opui.dev/svelte/components/file-upload.md) | Yes | Yes | - |
| [`Form`](https://opui.dev/svelte/components/form.md) | Yes | Yes | - |
| [`List`](https://opui.dev/svelte/components/list.md) | Yes | Yes | - |
| [`ListItem`](https://opui.dev/svelte/components/list.md) | Yes | Yes | - |
| [`Menu`](https://opui.dev/svelte/components/menu.md) | Yes | Yes | - |
| [`Message`](https://opui.dev/svelte/components/message.md) | Yes | Yes | - |
| [`MessageList`](https://opui.dev/svelte/components/message.md) | Yes | Yes | - |
| [`Meter`](https://opui.dev/svelte/components/meter.md) | Yes | Yes | - |
| [`OneTimeCode`](https://opui.dev/svelte/components/one-time-code.md) | Yes | Yes | - |
| [`PasswordToggle`](https://opui.dev/svelte/components/text-field.md) | Yes | Yes | - |
| [`Popover`](https://opui.dev/svelte/components/popover.md) | Yes | Yes | - |
| [`Progress`](https://opui.dev/svelte/components/progress.md) | Yes | Yes | - |
| [`Radio`](https://opui.dev/svelte/components/radio.md) | Yes | No | `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`RadioInput`](https://opui.dev/svelte/components/radio.md) | Yes | No | `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Rating`](https://opui.dev/svelte/components/rating.md) | Yes | No | `bind:value` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Reactions`](https://opui.dev/svelte/components/message.md) | Yes | Yes | - |
| [`SelectAll`](https://opui.dev/svelte/components/checkbox.md) | Yes | Yes | - |
| [`SelectButton`](https://opui.dev/svelte/components/select.md) | Yes | Yes | - |
| [`SortableTable`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`Stat`](https://opui.dev/svelte/components/stat.md) | Yes | Yes | - |
| [`StepButton`](https://opui.dev/svelte/components/number-field.md) | Yes | Yes | - |
| [`Stepper`](https://opui.dev/svelte/components/stepper.md) | Yes | Yes | - |
| [`StepperItem`](https://opui.dev/svelte/components/stepper.md) | Yes | Yes | - |
| [`Switch`](https://opui.dev/svelte/components/switch.md) | Yes | No | `bind:checked` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`SwitchInput`](https://opui.dev/svelte/components/switch.md) | Yes | No | `bind:checked` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. , `bind:group` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Table`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`TableCell`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`TableColumn`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`TableColumnGroup`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`TableHeaderCell`](https://opui.dev/svelte/components/table.md) | Yes | Yes | - |
| [`Tabs`](https://opui.dev/svelte/components/tabs.md) | Yes | No | `bind:value` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`TabsItem`](https://opui.dev/svelte/components/tabs.md) | Yes | Yes | - |
| [`TabsLabel`](https://opui.dev/svelte/components/tabs.md) | Yes | Yes | - |
| [`TabsPanel`](https://opui.dev/svelte/components/tabs.md) | Yes | Yes | - |
| [`Timeline`](https://opui.dev/svelte/components/timeline.md) | Yes | Yes | - |
| [`TimelineItem`](https://opui.dev/svelte/components/timeline.md) | Yes | Yes | - |
| [`Toaster`](https://opui.dev/svelte/components/toast.md) | Yes | Yes | - |
| [`ToggleButton`](https://opui.dev/svelte/components/toggle.md) | Yes | No | `bind:checked` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`ToggleGroup`](https://opui.dev/svelte/components/toggle.md) | Yes | No | `bind:value` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Tooltip`](https://opui.dev/svelte/components/tooltip.md) | Yes | Yes | - |
| [`TooltipContent`](https://opui.dev/svelte/components/tooltip.md) | Yes | Yes | - |

### Next steps

#### [Components](https://opui.dev/svelte/components.md)

47 components, each with Svelte examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/svelte/llms.txt)

#### [Concepts](https://opui.dev/svelte/guide/concepts.md)

## Vue

OPUI ships components for Vue 3.5.2 and later. Install the package and import what you need.

### Quick start

#### Install and import the CSS

```sh
pnpm add opui-css@next vue@3
```

```sh
npm install opui-css@next vue@3
```

```sh
yarn add opui-css@next vue@3
```

```sh
bun add opui-css@next vue@3
```

```ts
// src/main.ts
import { createApp } from "vue"
import "opui-css/css/imports.css"
import App from "./App.vue"

createApp(App).mount("#app")
```

Nuxt has no `main.ts`: list the file in its config.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ["opui-css/css/imports.css"],
})
```

Unlayered CSS in your project beats every OPUI layer: see [Unlayered or your own layer](https://opui.dev/vue/guide/customizing.md#unlayered-or-your-own-layer).

#### Optional: add the agent skill

```sh
npx opui-css skill --framework vue
```

#### Use a component

Each prop renders one class.

```vue
<script setup lang="ts">
import { Button } from "opui-css/vue"
</script>

<template>
  <Button color="primary" variant="filled">Save</Button>
</template>
```

| You write | It renders |
| --- | --- |
| `<Button>` | `.ui-button` |
| `color="primary"` | `.ui-primary` |
| `variant="filled"` | `.ui-filled` |

#### Make it yours

##### [Theming](https://opui.dev/vue/guide/theming.md)

##### [Theme builder](https://opui.dev/theme-builder.md)

In Nuxt, list `theme.css` in `css` after opui-css:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ["opui-css/css/imports.css", "~/theme.css"],
})
```

Then pass its path to `npx opui-css check`, which finds a misspelled token or a value that does nothing. For ideas, try one of the [example themes](https://opui.dev/vue/guide/customizing.md#example-themes), loaded the same way:

Same code as in the HTML section.

### Import only what you use

List the files in a CSS file, and import that file in `main.ts` instead of `imports.css`:

```css
/* src/styles/main.css */
@import "opui-css/css/layers.css";
@import "opui-css/css/theme.palette.css";
@import "opui-css/css/theme.base.css";
@import "opui-css/css/normalize.css";
@import "opui-css/css/components/button.css";
@import "opui-css/css/components/choice.css";
@import "opui-css/css/components/checkbox.css";
@import "opui-css/css/compat.css";
@import "opui-css/css/utils.css";
```

In Nuxt, add the file to `css` in `nuxt.config.ts` instead.

```ts
// src/main.ts
import "./styles/main.css"
```

### Builds

Vite 8, which Nuxt builds with, rewrites `light-dark()` for older browsers by default. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` still works, but on a part of the page it stops switching after a build. Target browsers that have `light-dark()`:

Same code as in the HTML section.

### TypeScript

Vue needs the TypeScript version `vue-tsc` supports, since it checks the `.vue` files: vue-tsc 3.4 runs on TypeScript 6, not on 7. The types resolve with `moduleResolution` set to `"bundler"` or `"nodenext"`.

### How to use

Named slots take rich content, like `end-text`.

A [Field](https://opui.dev/vue/components/field.md) wraps your own control. Give the control an `id`, set `for` on the field to it, and bind it with `v-model` like any input. For a hint, set the control's `aria-describedby` to `<id>-end-text`.

A `Checkbox`, `Radio`, `Switch`, `Rating`, `Tabs`, `ToggleButton` or `ToggleGroup` binds its value with `v-model` or `:model-value`. Without either, the native element keeps its state, like an unbound input, and `@update:model-value` never fires: listen for the native `@change` instead.

A prop or attribute you pass as `null` or `undefined` counts as not passed, so it never removes an attribute the component sets: `<List :role="null">` keeps `role="list"`. Pass another value to change it.

### Reaching the element

A template ref on a component is the component, and its `$el` is the root element, typed for it: a `Dialog`'s `$el` is an `HTMLDialogElement`. Most of the time you need none: a `Button` with `command="show-modal"` and `commandfor` opens a dialog by its `id`, and its click handler can set your state at the same time. When a script opens it, such as after a check, reach the element:

```vue
<script setup lang="ts">
import { useTemplateRef } from "vue"
import { Button, Dialog, DialogContent } from "opui-css/vue"

const dialog = useTemplateRef("dialog")
</script>

<template>
  <Button @click="dialog?.$el.showModal()">Delete</Button>
  <Dialog ref="dialog" aria-label="Delete the file?" id="confirm">
    <DialogContent>The file goes to the bin for 30 days.</DialogContent>
  </Dialog>
</template>
```

### Server rendering

Every component renders full HTML on the server. The props in the last column need hydration.

- **68** of 78 need no hydration
- **10** hydrate for `indeterminate`, `v-model`

| Component | Client | Server | Needs hydration |
| --- | --- | --- | --- |
| [`Accordion`](https://opui.dev/vue/components/accordion.md) | Yes | Yes | - |
| [`AccordionActions`](https://opui.dev/vue/components/accordion.md) | Yes | Yes | - |
| [`AccordionSummary`](https://opui.dev/vue/components/accordion.md) | Yes | Yes | - |
| [`Anchor`](https://opui.dev/vue/components/anchor.md) | Yes | Yes | - |
| [`AnchorContent`](https://opui.dev/vue/components/anchor.md) | Yes | Yes | - |
| [`Avatar`](https://opui.dev/vue/components/avatar.md) | Yes | Yes | - |
| [`AvatarGroup`](https://opui.dev/vue/components/avatar.md) | Yes | Yes | - |
| [`Badge`](https://opui.dev/vue/components/badge.md) | Yes | Yes | - |
| [`Breadcrumb`](https://opui.dev/vue/components/breadcrumb.md) | Yes | Yes | - |
| [`BreadcrumbItem`](https://opui.dev/vue/components/breadcrumb.md) | Yes | Yes | - |
| [`Button`](https://opui.dev/vue/components/button.md) | Yes | Yes | - |
| [`Callout`](https://opui.dev/vue/components/callout.md) | Yes | Yes | - |
| [`Card`](https://opui.dev/vue/components/card.md) | Yes | Yes | - |
| [`CardActions`](https://opui.dev/vue/components/card.md) | Yes | Yes | - |
| [`CardHeader`](https://opui.dev/vue/components/card.md) | Yes | Yes | - |
| [`Carousel`](https://opui.dev/vue/components/carousel.md) | Yes | Yes | - |
| [`CharacterCount`](https://opui.dev/vue/components/field.md) | Yes | Yes | - |
| [`Checkbox`](https://opui.dev/vue/components/checkbox.md) | Yes | No | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. , `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`CheckboxInput`](https://opui.dev/vue/components/checkbox.md) | Yes | No | `indeterminate` **Needs hydration** A DOM property, which `opui-css/elements/checkbox.js` sets from `data-indeterminate`. The component imports the module, so the box looks unchecked until its script runs. Import `opui-css/elements/checkbox.js` in the page. , `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Chip`](https://opui.dev/vue/components/chip.md) | Yes | Yes | - |
| [`Combobox`](https://opui.dev/vue/components/combobox.md) | Yes | Yes | - |
| [`ControlGroup`](https://opui.dev/vue/components/control-group.md) | Yes | Yes | - |
| [`Copy`](https://opui.dev/vue/components/copy.md) | Yes | Yes | - |
| [`DescriptionList`](https://opui.dev/vue/components/description-list.md) | Yes | Yes | - |
| [`DescriptionListItem`](https://opui.dev/vue/components/description-list.md) | Yes | Yes | - |
| [`Dialog`](https://opui.dev/vue/components/dialog.md) | Yes | Yes | - |
| [`DialogFooter`](https://opui.dev/vue/components/dialog.md) | Yes | Yes | - |
| [`DialogHeader`](https://opui.dev/vue/components/dialog.md) | Yes | Yes | - |
| [`Divider`](https://opui.dev/vue/components/divider.md) | Yes | Yes | - |
| [`Drawer`](https://opui.dev/vue/components/drawer.md) | Yes | Yes | - |
| [`DrawerFooter`](https://opui.dev/vue/components/drawer.md) | Yes | Yes | - |
| [`DrawerHeader`](https://opui.dev/vue/components/drawer.md) | Yes | Yes | - |
| [`Field`](https://opui.dev/vue/components/field.md) | Yes | Yes | - |
| [`FieldDescription`](https://opui.dev/vue/components/form.md) | Yes | Yes | - |
| [`FieldGroup`](https://opui.dev/vue/components/form.md) | Yes | Yes | - |
| [`FieldLegend`](https://opui.dev/vue/components/form.md) | Yes | Yes | - |
| [`Fieldset`](https://opui.dev/vue/components/form.md) | Yes | Yes | - |
| [`FileUpload`](https://opui.dev/vue/components/file-upload.md) | Yes | Yes | - |
| [`Form`](https://opui.dev/vue/components/form.md) | Yes | Yes | - |
| [`List`](https://opui.dev/vue/components/list.md) | Yes | Yes | - |
| [`ListItem`](https://opui.dev/vue/components/list.md) | Yes | Yes | - |
| [`Menu`](https://opui.dev/vue/components/menu.md) | Yes | Yes | - |
| [`Message`](https://opui.dev/vue/components/message.md) | Yes | Yes | - |
| [`MessageList`](https://opui.dev/vue/components/message.md) | Yes | Yes | - |
| [`Meter`](https://opui.dev/vue/components/meter.md) | Yes | Yes | - |
| [`OneTimeCode`](https://opui.dev/vue/components/one-time-code.md) | Yes | Yes | - |
| [`PasswordToggle`](https://opui.dev/vue/components/text-field.md) | Yes | Yes | - |
| [`Popover`](https://opui.dev/vue/components/popover.md) | Yes | Yes | - |
| [`Progress`](https://opui.dev/vue/components/progress.md) | Yes | Yes | - |
| [`Radio`](https://opui.dev/vue/components/radio.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`RadioInput`](https://opui.dev/vue/components/radio.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Rating`](https://opui.dev/vue/components/rating.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Reactions`](https://opui.dev/vue/components/message.md) | Yes | Yes | - |
| [`SelectAll`](https://opui.dev/vue/components/checkbox.md) | Yes | Yes | - |
| [`SelectButton`](https://opui.dev/vue/components/select.md) | Yes | Yes | - |
| [`SortableTable`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`Stat`](https://opui.dev/vue/components/stat.md) | Yes | Yes | - |
| [`StepButton`](https://opui.dev/vue/components/number-field.md) | Yes | Yes | - |
| [`Stepper`](https://opui.dev/vue/components/stepper.md) | Yes | Yes | - |
| [`StepperItem`](https://opui.dev/vue/components/stepper.md) | Yes | Yes | - |
| [`Switch`](https://opui.dev/vue/components/switch.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`SwitchInput`](https://opui.dev/vue/components/switch.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Table`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`TableCell`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`TableColumn`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`TableColumnGroup`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`TableHeaderCell`](https://opui.dev/vue/components/table.md) | Yes | Yes | - |
| [`Tabs`](https://opui.dev/vue/components/tabs.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`TabsItem`](https://opui.dev/vue/components/tabs.md) | Yes | Yes | - |
| [`TabsLabel`](https://opui.dev/vue/components/tabs.md) | Yes | Yes | - |
| [`TabsPanel`](https://opui.dev/vue/components/tabs.md) | Yes | Yes | - |
| [`Timeline`](https://opui.dev/vue/components/timeline.md) | Yes | Yes | - |
| [`TimelineItem`](https://opui.dev/vue/components/timeline.md) | Yes | Yes | - |
| [`Toaster`](https://opui.dev/vue/components/toast.md) | Yes | Yes | - |
| [`ToggleButton`](https://opui.dev/vue/components/toggle.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`ToggleGroup`](https://opui.dev/vue/components/toggle.md) | Yes | No | `v-model` **Needs hydration** The bound value only updates on the client. The native control still changes and submits with its form. Read the value from the form instead. |
| [`Tooltip`](https://opui.dev/vue/components/tooltip.md) | Yes | Yes | - |
| [`TooltipContent`](https://opui.dev/vue/components/tooltip.md) | Yes | Yes | - |

### Next steps

#### [Components](https://opui.dev/vue/components.md)

47 components, each with Vue examples and its API.

#### [Blocks](https://opui.dev/blocks.md)

#### [AI assistants](https://opui.dev/vue/llms.txt)

#### [Concepts](https://opui.dev/vue/guide/concepts.md)
