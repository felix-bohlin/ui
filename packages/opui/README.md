# Open Props UI

Design system. Components. Modern HTML & CSS.

HTML, [Astro](https://astro.build/), [Nunjucks](https://mozilla.github.io/nunjucks/), [React](https://react.dev/), [Solid](https://www.solidjs.com/), [Svelte](https://svelte.dev/) and [Vue](https://vuejs.org/) components alongside framework-agnostic CSS. The theme tokens started from [Open Props](https://open-props.style/), and the components don't need it: it ships as an optional companion for your own CSS.

- Docs: [opui.dev](https://opui.dev/)
- Source: [github.com/felix-bohlin/ui](https://github.com/felix-bohlin/ui)

## Install

```bash
pnpm add opui-css
```

It needs Node 22.12 or later. Peer dependencies:

- `astro` `^7` (only required if you use the Astro components)
- `nunjucks` `^3.2.4` (only required if you use the Nunjucks macros)
- `open-props` `^1.7.23` (only required if you import `opui-css/css/open-props.css`, the Open Props source, see [Open Props](#open-props))
- `react` and `react-dom` `^19` (only required if you use the React components)
- `solid-js` and `@solidjs/web` `^2.0.0` (only required if you use the Solid components)
- `svelte` `^5.57` (only required if you use the Svelte components)
- `vue` `^3.5.2` (only required if you use the Vue components)

## Usage

Each framework has a Getting started guide: [HTML](https://opui.dev/html/guide/getting-started/), [Astro](https://opui.dev/astro/guide/getting-started/), [Nunjucks](https://opui.dev/nunjucks/guide/getting-started/), [React](https://opui.dev/react/guide/getting-started/), [Solid](https://opui.dev/solid/guide/getting-started/), [Svelte](https://opui.dev/svelte/guide/getting-started/) and [Vue](https://opui.dev/vue/guide/getting-started/).

### Astro components

Import the CSS once, in the layout every page uses, and the components where you need them:

```astro
---
import "opui-css/css/imports.css"
import { Button, Card } from "opui-css/astro"
---

<Card>
  <Button color="primary" variant="filled">Click me</Button>
</Card>
```

### Nunjucks macros

Add the Eleventy plugin, or pass your environment to `configure` from `opui-css/nunjucks`, and link the CSS in your layout:

```js
// eleventy.config.mjs
import opui from "opui-css/nunjucks/eleventy"

export default (eleventyConfig) => {
  eleventyConfig.addPlugin(opui)
}
```

```njk
{% from "opui/index.njk" import Button, Card %}

{% call Card() %}
  {% call Button({ color: "primary", variant: "filled" }) %}Click me{% endcall %}
{% endcall %}
```

Each macro takes one dict of props. The default slot is the body of `{% call %}`, and named slots go in `slots` under their camelCase name, such as `endText`. The macros render markup only, so load the scripts in `opui-css/elements/` as in plain HTML.

### React components

React components ship markup only, so import the CSS once in your app entry: a CSS file that `main.tsx` imports in Vite, or `app/globals.css`, which the root layout imports, in Next.js:

```css
@import "opui-css/css/imports.css";
```

```tsx
import { Button, Card } from "opui-css/react"

export default function App() {
  return (
    <Card>
      <Button color="primary" variant="filled">
        Click me
      </Button>
    </Card>
  )
}
```

Containers take parts, such as `CardHeader` and `DialogFooter`. Other slots are props: `children`, and camelCased names such as `endText`. Form controls take the native `value`/`defaultValue`, `checked`/`defaultChecked` and `onChange` props, and Rating, Tabs and ToggleGroup report a choice with `onValueChange(value)`. Components that need context, state or effects (Callout, CharacterCount, Combobox, Copy, Dialog, Drawer, FieldLegend, Fieldset, FileUpload, Menu, PasswordToggle, Rating, Reactions, SelectAll, SortableTable, StepButton, Tabs, Toaster, ToggleButton and ToggleGroup, and the CheckboxInput part) are marked `"use client"`; the rest also render as React Server Components.

### Solid components

Solid components ship markup only, so import the CSS once in your app entry: a CSS file that `src/index.tsx` imports in Vite:

```css
@import "opui-css/css/imports.css";
```

```tsx
import { Button, Card } from "opui-css/solid"

export default function App() {
  return (
    <Card>
      <Button color="primary" variant="filled">
        Click me
      </Button>
    </Card>
  )
}
```

Containers take parts, such as `CardHeader` and `DialogFooter`. Other slots are props: `children`, and camelCased names such as `endText`. Form controls take the native `value` or `checked`, which set the state and follow it when it changes, and report changes with `onInput` and `onChange`. `Rating`, `Tabs` and `ToggleGroup` take `value`, `defaultValue` and `onValueChange`.

### Svelte components

Svelte components ship markup only, so import the CSS once in your app entry: a CSS file that `src/routes/+layout.svelte` imports in SvelteKit, or that `main.ts` imports in Vite:

```css
@import "opui-css/css/imports.css";
```

```svelte
<script lang="ts">
  import { Button, Card } from "opui-css/svelte"
</script>

<Card>
  <Button color="primary" variant="filled">Click me</Button>
</Card>
```

### Vue components

Vue components ship markup only, so import the CSS once in your app entry: a CSS file that `main.ts` imports in Vite, or add `"opui-css/css/imports.css"` to the `css` array of `nuxt.config` in Nuxt:

```css
@import "opui-css/css/imports.css";
```

```vue
<script setup lang="ts">
import { Button, Card } from "opui-css/vue"
</script>

<template>
  <Card>
    <Button color="primary" variant="filled">Click me</Button>
  </Card>
</template>
```

### Plain HTML + CSS

With a bundler that resolves CSS `@import`s (Vite, Astro, webpack, …), import the source so you only ship what you use, and use the documented class names:

```css
@import "opui-css/css/imports.css"; /* everything in dist/opui.css */
@import "opui-css/css/components/button.css"; /* or pick à la carte */
```

```html
<button class="ui-button ui-primary">Click me</button>
```

No build step? Copy `dist/opui.css` from the package into your project, or link it from the CDN:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/opui-css@6/dist/opui.css"
/>
```

`dist/opui.css` is a single self-contained file (palette + theme + normalize + every component + browser fallbacks + utils, in the correct cascade layers). `dist/opui.components.css` has only the layer order, the component styles, their browser fallbacks and the `Layout` classes. The components need `css/theme.palette.css` and `css/theme.base.css` to look right and `css/normalize.css`, or a reset that makes every box `border-box`, to size right, and `css/utils.css` holds `.ui-sr-only` and the motion and contrast classes, so load those yourself when you use it. Nothing in the package reads Open Props, and only `dist/op.css` includes it ([Open Props](#open-props)).

The browser fallbacks are the `components.compat` layer and the `@supports not` blocks of `theme.base.css` and `css/normalize.css`: the `clamp()` heading sizes for browsers without `progress()`, and smooth page scrolling that follows `prefers-reduced-motion` for browsers without `if()`. A feature test only applies in browsers without the feature, and an engine fix, like the iOS submenu anchor, applies in that engine until it's removed. `dist/opui.no-compat.css` is `dist/opui.css` without them, and `dist/opui.baseline-<year>.css` keeps only the ones that browsers of that Baseline year need ([Compat layer](https://opui.dev/html/guide/browser-support/#compat)).

### Open Props

The tokens started from [Open Props](https://open-props.style/), and the components don't read it. If your own CSS does, load `dist/op.css` next to opui-css. It needs no other package and holds Open Props in the `libraries` layer, the first one, so it can load before or after opui-css:

```css
@import "opui-css/css/imports.css";
@import "opui-css/dist/op.css";
```

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/opui-css@6/dist/opui.css"
/>
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/opui-css@6/dist/op.css"
/>
```

For only some of it, install `open-props` and import its files into the same layer:

```css
@import "open-props/src/props.sizes.css" layer(libraries);
```

## AI assistants

Optional, for working with an AI agent. The package ships an agent skill in `skills/opui`, with one reference per component for every framework, matching the installed version. Agents don't load skills from `node_modules` on their own, so copy it into your project:

```bash
npx opui-css skill
```

It writes `.agents/skills/opui`, which most agents read (Codex, Cursor, GitHub Copilot and Gemini CLI among them), and prints the version it copied. Claude Code reads only `.claude/skills`, so in a project with a `.claude` folder or a `CLAUDE.md` it writes `.claude/skills/opui` too. Pass `--framework react` (or `astro`, `html`, `nunjucks`, `solid`, `svelte` or `vue`) to leave out the sections, props and notes of the other frameworks, which cuts the skill nearly in half, `--dir <path>` to copy it into another agent's skills folder (`<path>/opui`) instead, and `--force` to replace an older copy after an upgrade. Without the command: `mkdir -p .agents/skills && cp -r node_modules/opui-css/skills/opui .agents/skills/opui`. With pnpm 12, skip the command and allow the package's skill in `permissions` in `pnpm-workspace.yaml` instead (`opui-css: { skills: true }`): pnpm links it itself, and a copy next to it loads as a second `opui` skill.

The docs are also available as [llms.txt](https://opui.dev/llms.txt), and every docs page has a Markdown version, e.g. [/html/components/button.md](https://opui.dev/html/components/button.md).

## Make it yours

Start with a few broad settings: the main color (`--ui-palette-hue` and `--ui-palette-chroma`, or `--ui-palette-source` with any color), the corners (`--ui-radius`), the fonts (`--ui-font-family-body`, `--ui-font-family-heading` and `--ui-font-family-code`) and the spacing (`--ui-space-scale`). Set them in a `theme.css` that loads after opui-css, in `@layer theme.custom`, which beats the defaults and loses to everything else:

```css
@layer theme.custom {
  :where(html) {
    --ui-palette-hue: 265;
    --ui-radius: 4px;
    --ui-font-family-body: "Inter", system-ui, sans-serif;
  }
}
```

The broad settings keep the contrast the colors promise in light and dark mode and with more contrast. Prefer them to pinning a color, such as `--ui-primary`: [the check](#check-your-theme) can only measure the contrast of a pinned color when the theme also pins what it sits on.

Example themes ship in `themes/`: `bootstrap` (Bootstrap 5), `brutalist` (neobrutalism), `govuk` (GOV.UK Design System), `material` (Material Design), `shadcn` (shadcn/ui) and `vice-city` (the Grand Theft Auto VI site). They borrow those looks and aren't affiliated with the projects behind them. They name their fonts (DM Sans, Figtree, GTAArtDeco, Roboto and Geist) but don't load them.

```css
@import "opui-css/css/imports.css";
@import "opui-css/themes/brutalist.css";
```

### Check your theme

Check the tokens your theme sets:

```bash
npx opui-css check src/theme.css
```

It reads the `.css` files you name, and those in the folders you name, with the facts `tokens.json` lists for each token, and prints each problem with the file, line and rule. It fails on an error, a line that doesn't reach what it sets: a `--ui-*` property that is no opui token, such as a misspelled one, a name an earlier major removed, with its new name, and a switch token, such as `--ui-button-hover`, set to a value that no style query in the components matches or set on a component itself. It warns, and passes, on a name a 6.x release changed, which keeps working until the next major, and on a line that drops what a token does by default: a token `theme.base.css` derives again on `.ui-scope` and `.ui-contrast-more` set on `html` alone, a literal that more contrast keeps on a token whose value more contrast changes, or on a color with a contrast promise, `revert-layer` under `.ui-contrast-more` on a token `theme.base.css` doesn't set, which a `.ui-contrast-more` section then inherits from the page, a literal color on a token whose contrast `theme.base.css` derives, unless the theme also sets what it sits on to a plain color and the check measures enough contrast between the two in every mode, a `px` or `rem` size on a token in `em`, a line that repeats what the components read when the token is unset, and a `px` or `rem` length that drops the `--ui-density` or `--ui-space-scale` its default reads, or the relative unit of its default. A problem several tokens share is explained once, with the other tokens and their lines after it: `--format full` prints each one in full, and `--format json` prints them as JSON for a script or an agent. `--exceptions <file>` skips the problems a JSON file lists by rule and token, with the reason, `--base <file>` compares a theme with the theme it builds on, such as an example theme, and `checkTheme` from `opui-css/check` runs the same rules on a string of CSS. [Checking your theme](https://opui.dev/html/guide/customizing/#check) explains each rule. A switch token also takes a CSS-wide keyword, such as `revert-layer`, or a `var()`. The components test it with `@container style()`, which reads the parent's value, so set it on an ancestor, such as `html`, never on the component itself. Give the properties your own CSS reads a prefix of their own, like `--brand-`. The check needs no other package.

### Theme builder

The [Theme builder](https://opui.dev/theme-builder/) starts from a preset, a mood, a pasted color or image, or a shuffle, shows your theme on every component in light and dark mode and with more contrast, with a contrast report, and exports it as one `theme.css`. It also reviews a theme you or your agent wrote: paste the `theme.css` into its "Paste a color, a theme.css or an image" field, adjust it, and export it back. Give your agent a `theme.css` from the Theme builder to use it in your project.

## Check your HTML

After a build, check the fields in the HTML it wrote:

```bash
npx opui-css check dist
```

It reads the `.html` files you name, and those in the folders you name, where it also checks the `.css` files as [themes](#check-your-theme), and lists each field whose label, part ids, `aria-describedby` or step and password buttons don't follow its control's `id`, and each button with bare text beside a lone `svg` or `aria-hidden` element, which takes the icon-only shape without padding, with the file and line, and fails when it finds one. It also lists the scripts in `opui-css/elements/` the HTML needs, which plain HTML and the Nunjucks macros don't load on their own, and passes, since it can't tell what your page loads. It reads HTML with `parse5`, an optional peer dependency: `npm install --save-dev parse5`. A page that renders in the browser has no fields in its HTML file, and the fields that matter most, those showing an error, only render after a failed submit. Check them in an end-to-end test with `checkHtml` from `opui-css/check`, which takes HTML and returns the problems the command prints:

```ts
import { checkHtml } from "opui-css/check"

expect(checkHtml(await page.content()).problems).toEqual([])
```

## Upgrading

Breaking changes and how to update your code are in [MIGRATING.md](https://github.com/felix-bohlin/ui/blob/main/packages/opui/MIGRATING.md) (also on the docs site: [Migrating to v6](https://opui.dev/html/guide/migrating/)), with every change listed in [CHANGELOG.md](https://github.com/felix-bohlin/ui/blob/main/packages/opui/CHANGELOG.md). Moving from one release candidate to the next? [CANDIDATES.md](https://github.com/felix-bohlin/ui/blob/main/packages/opui/CANDIDATES.md) lists only what changed between the two.

## Setup details

### Compiled files

`opui-css/react` and `opui-css/vue` export compiled JavaScript with `.d.ts` types, so they load in any bundler and in Node without extra configuration, on the server too, Next.js and Nuxt included. `opui-css/svelte` exports the `.svelte` files with their `.d.ts` types, which `@sveltejs/vite-plugin-svelte` compiles through the package's `svelte` export condition, in SvelteKit and in Vite alike. `opui-css/solid` exports `.jsx` files with their `.d.ts` types, which `@solidjs/vite-plugin` compiles through the package's `solid` export condition, on the server too: its `start` and `ssr` options, the server layer Solid 2 ships, need no setting for the package. `opui-css/astro` exports the `.astro` sources, which Astro compiles.

The compiled React, Svelte and Vue files are ES modules for ES2022, and Node can also `require()` them. A test runner that loads `node_modules` as CommonJS, such as Jest in its default setup, has to transform `opui-css` (Jest: leave it out of `transformIgnorePatterns`). Source maps and declaration maps point at the sources the package ships in `components/`, so stack traces and Go to Definition open the `.tsx`, `.vue` or `.svelte` file. The Vue components are compiled in production mode, so Vue doesn't warn at runtime when a prop has the wrong type; your type checker does.

### One component at a time

`opui-css/components/Dialog/DialogTitle.react`, `opui-css/components/Dialog/DialogTitle.solid`, `opui-css/components/Dialog/DialogTitle.svelte` and `opui-css/components/Dialog/DialogTitle.vue` import one component or part as the default export (`import DialogTitle from "opui-css/components/Dialog/DialogTitle.react"`). Use them when your bundler keeps the components you don't use from `opui-css/react` in the build, as Metro did in an Expo app, whose JavaScript went from 344 kB to 235 kB with them. Vite and Next.js drop those components, so the entry point is fine there. They resolve to the same files and types as `opui-css/react`, `opui-css/solid`, `opui-css/svelte` and `opui-css/vue`, so a part imported on its own and its container imported from the entry point share one module and one context. Everything else in `opui-css/components/*`, the `.astro` files and the type files such as `types` and `types.astro`, is the source.

### TypeScript

`opui-css/react`, `opui-css/solid`, `opui-css/svelte` and `opui-css/vue` ship `.d.ts` files, so `skipLibCheck` skips them and your `compilerOptions` only apply to your own code. They resolve with `moduleResolution: "bundler"`, `"node16"` or `"nodenext"` (not `"node10"`). The Svelte types need `skipLibCheck: true`, as the Svelte and SvelteKit templates set it: without it, `svelte-check` reports a union type that is too complex to represent.

The `.d.ts` files work with TypeScript 6 and 7. The TypeScript version a project can use depends on the checker its framework needs:

- Astro: `astro check` (`@astrojs/check` 0.9) runs on TypeScript 6, not on 7. On TypeScript 7.1, the experimental `@astrojs/ts-content-mapper` lets `tsc --noEmit --runExternalCode` check `.astro` files, and the components' server code then needs `@types/node` with `"node"` in `types`.
- React: `tsc` on TypeScript 6 or 7.
- Solid: `tsc` on TypeScript 6 or 7, with `jsxImportSource: "@solidjs/web"`.
- Svelte: `svelte-check` 4.8 runs on TypeScript 6. For TypeScript 7.1, install it next to TypeScript 6 with Svelte's content mapper (`npm install -D typescript@6 @typescript/native@npm:typescript@7 @sveltejs/ts-content-mapper`), list the mapper in `tsconfig.json` (`"contentMappers": [{ "package": "@sveltejs/ts-content-mapper" }]`) and run `svelte-check --tsgo`.
- Vue: `vue-tsc` checks the `.vue` files, and vue-tsc 3.4 runs on TypeScript 6, not on 7. Vue needs the TypeScript version vue-tsc supports.

The Astro components import their `.ts` sources, which your `tsconfig.json` type-checks with your own `compilerOptions`. They are checked with `strict: true`, `verbatimModuleSyntax` and `isolatedModules`. `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` aren't checked, so they can report errors in the package, and `skipLibCheck` doesn't skip its `.ts` files. They need `moduleResolution: "bundler"`, which Astro's `tsconfig.json` presets set: the sources import without file extensions, so with `"node16"` or `"nodenext"` the props aren't checked.

In a script, import the CSS by a path that ends in `.css`, such as `opui-css/css/imports.css` or `opui-css/dist/opui.css`, not `opui-css` or `opui-css/themes/material`. TypeScript 6 and later check side-effect imports (`noUncheckedSideEffectImports`), and a `*.css` module declaration, like the one in `vite/client`, only matches paths that end in `.css`.

### Ids in Astro

Callout, FileUpload, Tabs, ToggleGroup, the Dialog title and the Fieldset legend generate the ids they need, numbered per request (`tabs-1`, `tabs-2`), so a page renders the same ids on every build. Form fields don't generate ids: `Field` takes your control's `id` through `for`. Components a trigger points at (Anchor, Copy, Dialog, Drawer, Menu, Toaster and Tooltip) need an `id` prop. A server island renders in a request of its own and counts from 1 again, so give the components inside one an `id`.

For ids in your own components, call `createId` from `opui-css/astro`, which uses the same counter:

```astro
---
import { createId } from "opui-css/astro"

const menuId = createId(Astro.locals)("menu")
---
```

For another scheme, like random ids that stay unique across requests, set `Astro.locals.$id` in a middleware:

```ts
// src/middleware.ts
import { defineMiddleware } from "astro:middleware"

export const onRequest = defineMiddleware((context, next) => {
  context.locals.$id = (prefix) =>
    `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  return next()
})
```

Add `/// <reference types="opui-css/env.d.ts" />` to `src/env.d.ts` to type `$id` and the `interestfor` attribute on `<a>` and `<button>`. New Astro projects don't have that file, so create it; the `tsconfig.json` of a new project already includes it. `$id` is optional in those types, since it only exists once your middleware or `createId` sets it.

### Astro runtime

The Astro components pass settings to their parts with `AsyncLocalStorage` (`node:async_hooks`), so they run on Node, Deno and Bun. On Cloudflare, enable the `nodejs_compat` compatibility flag.

### Cascade layers

The library defines this layer order:

```css
@layer libraries, theme, normalize, components.prose, components.root, components.extended, components.compat, utils;
@layer theme.palette, theme.base, theme.custom, theme.severity;
```

Import `opui-css/css/layers.css` first to set this order when you import single files, and `opui-css/css/compat.css` after the components for the browser fallbacks.

`libraries` holds Open Props when you load `dist/op.css` ([Open Props](#open-props)). Import another library's CSS into it, with `layer(libraries)`, and every layer after it wins.

Put your theme tokens in `@layer theme.custom`, which beats the defaults in `theme.base`. `theme.severity` comes after it and only holds the palette source of the severity classes, so a theme that sets `--ui-palette-source` doesn't recolor a `.ui-critical` on the same element. Wrap other overrides in a layer above `utils` (or unlayered).

### Builds that rewrite `light-dark()`

With their default browser targets, Vite 8 (also in Astro, SvelteKit and Nuxt) and Next 16 rewrite every `light-dark()` for browsers that lack it, and set the scheme from each plain `color-scheme` in the CSS. The colors still follow the OS, and `.ui-light` or `.ui-dark` on `html` forces a scheme. The `--ui-color-scheme` primitive token and `.ui-light` or `.ui-dark` on an element inside the page only work with `light-dark()` itself. Vite only rewrites it when it minifies a build, so a part of the page that switches in `vite dev` stops switching after `vite build`. For those, target browsers that have it:

```js
// vite.config, or under `vite` in astro.config or nuxt.config
build: {
  cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"]
}
```

```js
// next.config
experimental: {
  lightningCssFeatures: {
    exclude: ["light-dark"]
  },
  useLightningcss: true
}
```

Expo (Metro) rewrites it for the targets in `browserslist`, so list browsers that have it in `package.json`, and clear Metro's cache once with `npx expo export --clear`:

```json
{
  "browserslist": [
    "chrome >= 123",
    "edge >= 123",
    "firefox >= 121",
    "ios_saf >= 17.5",
    "safari >= 17.5"
  ]
}
```

Turbopack applies `lightningCssFeatures` on its own, but Next 16 then warns that it has no effect, and a `next build --webpack` ignores it: `useLightningcss` covers both.

Vite 8's lightningcss also prints warnings such as `'scroll-button' is not recognized as a valid pseudo-element` for the Carousel's `::scroll-button()`, `::scroll-marker`, `::scroll-marker-group` and `:target-current`, once per CSS bundle and also when a page has no Carousel. It keeps the rules in the output, so the warnings are harmless, and they stop once lightningcss knows the selectors ([parcel-bundler/lightningcss#1321](https://github.com/parcel-bundler/lightningcss/pull/1321)).

## Entry points

| Import                                   | What it gives you                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `opui-css`                               | Pre-bundled: everything in one file (default)                                                                                                                                                                                                                                                                                              |
| `opui-css/open-props`                    | Pre-bundled: Open Props tokens only, for your own CSS (the components don't read them)                                                                                                                                                                                                                                                     |
| `opui-css/css/open-props.css`            | Source: the Open Props imports (needs `open-props` installed)                                                                                                                                                                                                                                                                              |
| `opui-css/dist/opui.css`                 | Same as default - explicit path                                                                                                                                                                                                                                                                                                            |
| `opui-css/dist/opui.baseline-<year>.css` | Pre-bundled: everything, with only the browser fallbacks that browsers of that Baseline year need                                                                                                                                                                                                                                          |
| `opui-css/dist/opui.components.css`      | Pre-bundled: components only (no palette, theme, reset or utils)                                                                                                                                                                                                                                                                           |
| `opui-css/dist/opui.no-compat.css`       | Pre-bundled: everything but the browser fallbacks                                                                                                                                                                                                                                                                                          |
| `opui-css/dist/op.css`                   | Same as `opui-css/open-props` - explicit path                                                                                                                                                                                                                                                                                              |
| `opui-css/css/imports.css`               | Source: everything in `dist/opui.css` (resolved by your bundler)                                                                                                                                                                                                                                                                           |
| `opui-css/css/layers.css`                | `@layer` order only                                                                                                                                                                                                                                                                                                                        |
| `opui-css/css/compat.css`                | All browser fallbacks, in the `components.compat` layer                                                                                                                                                                                                                                                                                    |
| `opui-css/css/compat/*.css`              | The browser fallbacks of one component                                                                                                                                                                                                                                                                                                     |
| `opui-css/css/components.css`            | All component styles (no palette, theme, reset or utils)                                                                                                                                                                                                                                                                                   |
| `opui-css/css/components/*.css`          | One component at a time                                                                                                                                                                                                                                                                                                                    |
| `opui-css/css/theme.base.css`            | Theme tokens (colors, sizes, motion, state)                                                                                                                                                                                                                                                                                                |
| `opui-css/css/theme.palette.css`         | OKLCH palette (required by the components)                                                                                                                                                                                                                                                                                                 |
| `opui-css/css/normalize.css`             | CSS reset                                                                                                                                                                                                                                                                                                                                  |
| `opui-css/css/utils.css`                 | Utility classes                                                                                                                                                                                                                                                                                                                            |
| `opui-css/elements/*.js`                 | Custom elements, one module per component that needs one, like `step-button.js`, which exports `StepButtonElement`. `close-on-navigate.js` defines no element: importing it closes open menus and `[data-close-on-navigate]` drawers when the page navigates. The modules in `internal/` are internal, and the package doesn't export them |
| `opui-css/elements/checkbox.js`          | Defines no element: importing it sets `indeterminate` on every checkbox with `data-indeterminate`, now and as the page changes. It exports `activateIndeterminate()`, `initCheckbox()` and `syncIndeterminate()`                                                                                                                           |
| `opui-css/icons/*`                       | Icon sets for the `--ui-icon-*` tokens (`fluent`, `lucide`, `material-symbols`, `phosphor`, `tabler`), with or without `.css`                                                                                                                                                                                                              |
| `opui-css/themes/*`                      | Example themes (`bootstrap`, `brutalist`, `govuk`, `material`, `shadcn`, `vice-city`), with or without `.css`                                                                                                                                                                                                                              |
| `opui-css/tokens.json`                   | Every theme token as a Design Tokens Community Group 2025.10 file, with the default theme's light values                                                                                                                                                                                                                                   |
| `opui-css/tokens/*`                      | The values of the default theme and each example theme in light, dark and more contrast, as a DTCG 2025.10 Resolver document (`default.resolver.json`, or `default`)                                                                                                                                                                       |
| `opui-css/check`                         | `checkHtml` and `checkTheme`, the checks of `npx opui-css check`, on a string of HTML or CSS                                                                                                                                                                                                                                               |
| `opui-css/regroup`                       | `regroup`, which `npx opui-css tokens` runs: the opui tokens of a token file in a group per section, or back at the top level                                                                                                                                                                                                              |
| `opui-css/astro`                         | All Astro components                                                                                                                                                                                                                                                                                                                       |
| `opui-css/nunjucks`                      | `configure(env)`, which adds the Nunjucks macros under `opui/`, their filters and the `opui` global to an environment, with its types                                                                                                                                                                                                      |
| `opui-css/nunjucks/eleventy`             | The Eleventy plugin, which runs `configure` on Eleventy's Nunjucks environment                                                                                                                                                                                                                                                             |
| `opui-css/react`                         | All React components, compiled, with their types                                                                                                                                                                                                                                                                                           |
| `opui-css/solid`                         | All Solid components, with their types                                                                                                                                                                                                                                                                                                     |
| `opui-css/svelte`                        | All Svelte components, with their types                                                                                                                                                                                                                                                                                                    |
| `opui-css/vue`                           | All Vue components, compiled, with their types                                                                                                                                                                                                                                                                                             |
| `opui-css/components/*.react`            | One React component or part, such as `opui-css/components/Dialog/DialogTitle.react`: the compiled file `opui-css/react` exports, with its types                                                                                                                                                                                            |
| `opui-css/components/*.solid`            | One Solid component or part: the file `opui-css/solid` exports, with its types. The `context.solid` and `types.solid` modules next to them are internal                                                                                                                                                                                    |
| `opui-css/components/*.svelte`           | One Svelte component or part: the file `opui-css/svelte` exports, with its types                                                                                                                                                                                                                                                           |
| `opui-css/components/*.vue`              | One Vue component or part: the compiled file `opui-css/vue` exports, with its types                                                                                                                                                                                                                                                        |
| `opui-css/components/*`                  | The Astro component sources, the Nunjucks macros (`.njk`) and the type files, such as `types` and `types.astro`. The files at the top of `components/` (`cx.ts`, `dev.ts`, `group.ts`, `id.ts`, `solid.ts`, `style.ts`, `tag.ts`, `vue.ts`, `context.astro.ts` and `content.svelte`) are internal helpers that can change in any release   |
| `opui-css/env.d.ts`                      | Astro types for `Astro.locals.$id` and `interestfor` (see [Ids in Astro](#ids-in-astro))                                                                                                                                                                                                                                                   |
| `opui-css/package.json`                  | The package manifest, for tools that read it                                                                                                                                                                                                                                                                                               |

Importing a React component from `opui-css/components/*.react` skips the type augmentation in `opui-css/react`, which adds `command`, `commandfor` and `interestfor` to React's element types. `Menu` and `DrawerHeader` need it, so add `import type {} from "opui-css/react"` once in your app. A Solid component imported from `opui-css/components/*.solid` likewise skips the augmentation in `opui-css/solid`, which types `interestfor` and the `opui-*` elements, so add `import type {} from "opui-css/solid"`. A Vue component imported from `opui-css/components/*.vue` skips the augmentation in `opui-css/vue`, which adds `command`, `commandfor`, `focusgroup`, `interestfor`, `popover`, `popovertarget` and `popovertargetaction` to Vue's element types for templates checked with `checkUnknownProps` or Vue Language Tools 4, so add `import type {} from "opui-css/vue"` there too.

## Design tokens for agents and tools

`opui-css/tokens.json` lists every theme token as a [Design Tokens Community Group](https://www.designtokens.org/) 2025.10 file: its `$type`, description and `$value`, and under `$extensions["dev.opui"]` what that format has no field for: its CSS (`css`), CSS variable, kind, fallback, section, tier (`primitive`, `scale`, `global` or `component`, and none on a local token), contrast promise and the CSS `theme.base.css` sets for it in dark mode and with more contrast (`modes`), whose resolved values are in the token export. A `$value` is what the default theme gives the token in light mode at normal contrast, as `opui-css/tokens/default.resolver.json` holds it (`0.87` for a strength of `87%`, `{"unit": "px", "value": 8}` for `0.5rem`, a color in OKLCH with an sRGB `hex`), or the alias of the token its default or first fallback reads (`{ui-space-4}`), so a design token tool reads it as it is. A token without one fixed value has no `$value`: a switch, an opt-in, `presence`, per-component or local token, one with no type, and one whose value is a keyword, a percentage or relative to the font or the viewport. `kind` says how a theme sets each token (`declared`, `optional`, `opt-in`, `switch`, `local` or `palette`), an optional token has its `fallback`, the tokens and the value it falls back to in order, unless each component that reads it has a default of its own (`perComponent: true`), and those, opt-in and local tokens have an `example`. An optional token that a style query tests for being set has `presence: true`. Opt-in and `presence` tokens change the output just by being set, so a tool must never write them out with a default. A switch token lists its `options` and the components that test it with `@container style()` in `queriedBy`, a token `theme.base.css` derives again on `.ui-scope` and `.ui-contrast-more` lists them in `scopes`, a size in `em` has `unit: "em"`, and the first token of a size scale lists its steps in `sizes`. A token's path is its CSS variable without the dashes (`ui-card-padding`), and `section` names its group. A renamed token keeps an entry under its old name with `$deprecated` and the new name in `renamedTo`: `status: "deprecated"`, with `since`, `removeIn` and the alias of the new token, for a name a 6.x release changed, which keeps working until the next major and which `npx opui-css check` warns on, and `status: "renamed"` once that major removes it, which the check fails on. The root `$extensions["dev.opui"]` holds the package `version` and the file `format`, which goes up only when a field changes its meaning or shape or goes away. `opui-css/tokens/<theme>.resolver.json` holds the values of each theme in every mode. Terrazzo 2.11 builds CSS from either with its default settings and writes each token under its own name, such as `--ui-card-padding: var(--ui-space-4)` from `tokens.json`, and so does Style Dictionary 5.8 from `tokens.json`, which keeps that alias with `outputReferences: true`. A theme a design token tool writes from them should set only the tokens you change: a resolved value, such as `--ui-control-size: 40px`, stops following `--ui-density`, `--ui-space-scale` and more contrast, and `npx opui-css check` flags it. `npx opui-css tokens --grouped <file>` puts the opui tokens of a token file or Resolver document, yours included, in a group per section (`spacing.ui-space-4`) and rewrites every alias to them, `--flat` puts them back, and `-o <file>` writes the result to a file. `regroup(document, "grouped", { tokens })` from `opui-css/regroup` does the same in a script, with the parsed `tokens.json` as `tokens`.

## License

[MIT](https://github.com/felix-bohlin/ui/blob/main/packages/opui/LICENSE) © Felix Bohlin
