---
name: opui
description: Build UI with Open Props UI (the opui-css package). Use when a project depends on opui-css, imports from opui-css/astro, opui-css/nunjucks, opui-css/react, opui-css/solid, opui-css/svelte or opui-css/vue, or uses ui-* classes such as .ui-button or .ui-card, and you need correct markup, classes, props or CSS imports for its components.
---

# Open Props UI

A CSS UI library whose tokens started from [Open Props](https://open-props.style/); the components don't need it. It ships framework-agnostic CSS plus Astro, Nunjucks, React, Solid, Svelte and Vue components that render matching markup; a parity test suite keeps them in step.

## Setup

Install with `npm install opui-css`, or `npm install opui-css@next` for a prerelease. The components don't read Open Props, and `dist/opui.css` doesn't include it: if your own CSS reads it, load `opui-css/dist/op.css` too, or install `open-props` and import its files with `layer(libraries)`.

- With a bundler, import everything with `@import "opui-css/css/imports.css"`, or import `opui-css/css/layers.css` first, then `opui-css/css/theme.palette.css`, `opui-css/css/theme.base.css`, `opui-css/css/normalize.css`, the components from `opui-css/css/components/<name>.css` (`choice.css` with `checkbox.css`, `radio.css` or `switch.css`), the browser fallbacks from `opui-css/css/compat.css`, and `opui-css/css/utils.css` last. `references/getting-started.md` has the full list.
- Without a bundler, link `https://cdn.jsdelivr.net/npm/opui-css@6/dist/opui.css`, with `@next` instead of `@6` for a prerelease. It includes the browser fallbacks of the `components.compat` layer: `dist/opui.no-compat.css` leaves them out, and `dist/opui.baseline-<year>.css` keeps only the ones browsers of that Baseline year need.
- Astro: `import { Button } from "opui-css/astro"`. Nunjucks: `{% from "opui/index.njk" import Button %}` once the environment is set up as in `references/getting-started.md`. React: `import { Button } from "opui-css/react"`. Solid: `import { Button } from "opui-css/solid"`. Svelte: `import { Button } from "opui-css/svelte"`. Vue: `import { Button } from "opui-css/vue"`. All still need the CSS imported once. In Expo, whose Metro bundler can keep every component of `opui-css/react` in the build, import each one on its own instead, such as `import Button from "opui-css/components/Button/Button.react"`. Vite and Next.js drop the ones you don't use.
- `npx opui-css skill` copies this skill, matching the installed version, into `.agents/skills/opui`, and into `.claude/skills/opui` too in a project with a `.claude` folder or a `CLAUDE.md`. Pass `--framework <name>` (`astro`, `html`, `nunjucks`, `react`, `solid`, `svelte` or `vue`) to leave out the other frameworks, `--dir <path>` for another agent's skills folder and `--force` to replace an older copy after an upgrade.
- After building a page, run `npx opui-css check <files or folders>` on its HTML. It lists each field whose label, part ids, `aria-describedby` or step and password buttons don't follow its control's `id`, and each button with bare text beside a lone `svg` or `aria-hidden` element, which takes the icon-only shape (put the text in `<span class="ui-text">`), and fails. It also lists the scripts in `opui-css/elements/` the HTML needs: in plain HTML and with the Nunjucks macros, check that the page imports each one. It needs `parse5` (`npm install --save-dev parse5`). For a page that renders in the browser, and for fields showing an error, run `checkHtml(await page.content())` from `opui-css/check` in an end-to-end test: it returns the same problems.
- Upgrading from one release candidate to the next: read `node_modules/opui-css/CANDIDATES.md`, which lists only what changed between the two.
- Upgrading from 5.x: read `node_modules/opui-css/MIGRATING.md` before changing code. Its regular expressions add the `--ui-` prefix to theme tokens in one pass, its tables list the renamed tokens, classes, props and imports, and a section per component covers the changes a rename can't make, such as fields, slots that became parts and token overrides that no longer reach the components. Run `npx opui-css check` on the HTML afterwards.

## Conventions

- Every class is prefixed with `ui-`: a base class (`.ui-button`) plus modifiers (`.ui-filled`, `.ui-small`, `.ui-primary`).
- Component props mirror the modifiers without the prefix: `<Button variant="filled" size="small" color="primary">`, or `Button({ variant: "filled" })` in Nunjucks.
- Slots: Astro fills a named slot with `slot="end-text"` on a child and Vue with `<template #end-text>`. React and Solid take slots as props and Svelte as snippets, camelCased (`endText`), with the default slot as `children`. Nunjucks takes them in `slots` (`slots.endText`) and the default slot as the `{% call %}` body. Containers take parts instead, such as `CardHeader`.
- Common modifiers: sizes `.ui-x-small`, `.ui-small`, `.ui-large` (not every component has all three), variants `.ui-filled`, `.ui-outlined`, `.ui-tonal`, colors `.ui-primary`, `.ui-critical`, severities `.ui-info`, `.ui-success`, `.ui-warning`, `.ui-critical`. The reference lists which apply.
- Buttons: give `<button>` a `type`. When a button has an icon, wrap the label in `<span class="ui-text">` (also inside `<Button>`); a button whose only element is an `svg` is styled as icon-only. For a character, such as ✕, give the button an `aria-label` and put the character in a `<span aria-hidden="true">` as its only child: it turns square too.
- Components lean on native HTML: `<dialog>`, `popover`, invoker commands (`commandfor` / `command`), `<details>`. Prefer these over custom JavaScript.
- Styles live in cascade layers (`libraries, theme, normalize, components.prose, components.root, components.extended, components.compat, utils`), and `theme` has the sublayers `theme.palette, theme.base, theme.custom, theme.severity`. Put theme tokens in `@layer theme.custom`. Put other overrides in a layer after `utils` or leave them unlayered.

## Make it yours

Most changes are a few broad settings. Start with this table, and set theme tokens in `@layer theme.custom` for the whole site, listing only the ones you change:

| To change                          | Set                                                                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Main color                         | `--ui-palette-hue` and `--ui-palette-chroma`, or `--ui-palette-source` with any color                                                           |
| Main color in one part of the page | `.ui-scope` and `--ui-palette-hue` on that element                                                                                              |
| Corners                            | `--ui-radius` (buttons and fields follow it)                                                                                                    |
| Fonts                              | `--ui-font-family-body`, `--ui-font-family-heading`, `--ui-font-family-code`                                                                    |
| Text size                          | `--ui-font-scale`, on the page or a `.ui-scope`: it multiplies every font size but the `--ui-font-size-100` to `900` steps                      |
| Control height                     | `--ui-density`, on the page or a `.ui-scope`: a theme writes its sizes for a density of 1, like `calc(2.25rem * var(--ui-density))`             |
| Spacing in and between containers  | `--ui-space-scale`                                                                                                                              |
| Shadows                            | `--ui-shadow-source` (light and dark), `--ui-shadow-elevated`, `--ui-shadow-overlay`                                                            |
| Space between components           | `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid` and `.ui-layout-container` (see `references/layout.md`), not your own flex or grid CSS |
| Transitions                        | `--ui-motion` (`0` turns them off), `--ui-duration`, `--ui-ease`                                                                                |
| One component's color              | `--_accent` on it, or `.ui-primary`/`.ui-critical`                                                                                              |
| A severity color for a section     | `.ui-critical`, `.ui-info`, `.ui-success`, `.ui-warning`, `.ui-neutral`                                                                         |

```css
@layer theme.custom {
  :where(html) {
    --ui-radius: 4px;
    --ui-font-family-body: "Inter", system-ui, sans-serif;
    --ui-palette-hue: 265;
  }
}
```

Prefer the broad settings (`--ui-palette-hue`, `--ui-palette-chroma`, `--ui-palette-source`, the fonts, `--ui-radius`, `--ui-space-scale`) over pinning a color, such as `--ui-primary: oklch(0.55 0.2 265)`: they keep the contrast the tokens promise in light, dark and more contrast, and the check only measures the contrast of a pinned color when the theme also pins what it sits on.

Example themes ship in `opui-css/themes/` (`bootstrap.css`, a Bootstrap 5 look, `brutalist.css`, a neobrutalism look, `govuk.css`, a GOV.UK Design System look, `material.css`, a Material Design look, `shadcn.css`, a shadcn/ui look, and `vice-city.css`, a Grand Theft Auto VI site look), to import or copy as a starting point. They borrow those looks and aren't affiliated with the projects behind them. They name their fonts (DM Sans, Figtree, GTAArtDeco, Roboto, Geist) but don't load them. They start with the layer order, so they work wherever they load. A theme file you write should load after the library, or start with the two `@layer` statements from `css/layers.css`.

After writing a theme or token overrides, run `npx opui-css check <css files or folders>`. It fails on an error: a `--ui-*` property that is no opui token, such as a misspelled one, an old name a major removed, and a switch token, such as `--ui-button-hover`, set to a value none of its options match or set on the component itself. It warns about an old name a 6.x release changed, a derived token set on `html` alone instead of `:where(html, .ui-scope, .ui-contrast-more)`, a literal that more contrast keeps, a literal color on a token whose contrast `theme.base.css` derives, unless what it sits on is a plain color in the theme too and the ratio it measures is high enough, a `px` or `rem` size on a token in `em`, a line that repeats the token's fallback and a length that drops `--ui-density` or `--ui-space-scale`: fix each one, or list it with the reason in a JSON file passed with `--exceptions <file>` when it is meant. Each problem names its rule, and the command links each rule's fix. A problem several tokens share is explained once, with the other tokens after it: pass `--format json` to read them all as data. Set a switch token on an ancestor, such as `html`: `@container style()` reads the parent's value, so on the component itself it does nothing. Name properties your own CSS reads with a prefix of their own, like `--brand-`.

Then suggest the person review the theme in the Theme builder at https://opui.dev/theme-builder/: pasted into its "Paste a color, a theme.css or an image" field, it shows on every component in light, dark and more contrast, with a contrast report, and they can adjust it there and export it back. A person may also hand you a `theme.css` from the Theme builder, with the `theme-exceptions.json` its export writes for the colors its contrast report measured passing: load the theme after opui-css as it is, and run the check on it with `--exceptions theme-exceptions.json`.

## Customizing further

Change the least specific thing that does the job, in this order:

1. A theme token in `@layer theme.custom`, for the whole site. Only list the tokens you change.
2. A component's `--_` input, set on the component itself (inline or in your own CSS), for one component or one instance.
3. Your own CSS in a layer after `utils`, or unlayered, for anything else.

Never override a component's outputs (`--_bg-color`, `--_text-color`, `--_border-color`): hover, active and disabled set them, so an override freezes them in every state. Change the input they derive from, such as `--_accent`. Don't add `!important` or long selectors: the layers already let your CSS win.

`tokens.json` at the package root (`node_modules/opui-css/tokens.json`, or `import tokens from "opui-css/tokens.json"`) lists every theme token as a Design Tokens Community Group 2025.10 file: its `$type`, description and the default theme's light value as `$value`, or the alias of the token it reads, and under `$extensions["dev.opui"]` what that format has no field for: its CSS, CSS variable, section, tier, contrast promise and the CSS for dark mode and more contrast (`modes`). A token's path is its CSS variable without the dashes (`{ui-space-4}`), and `npx opui-css tokens --grouped <file>` puts the opui tokens of a token file in a group per section, `--flat` back. A token without one fixed value has no `$value`: `kind` says how a theme sets each one, an optional token has its `fallback` chain unless each component that reads it has a default of its own (`perComponent: true`), those, opt-in and local tokens have an `example`, an optional token a style query tests for being set has `presence: true`, a switch token has its `options`, and an old name has an entry with the new name in `renamedTo`: `status: "deprecated"` for one a 6.x release changed, which works until `removeIn`, and `status: "renamed"` once that major removes it, which no stylesheet reads. Write the new name. Opt-in and `presence` tokens change the output just by being set, so never write one into a theme with its default.

## References

1. Read `references/getting-started.md` for setup, with a section per framework, `references/theming.md` for colors, scopes, density, spacing, corners, fonts, elevation, motion and contrast, and `references/customizing.md` for the `theme.custom` layer, the rules of `npx opui-css check` for a theme and component properties.
2. Find the component in `references/index.md`.
3. Read `references/<component>.md` before writing markup. One file covers every framework. It starts with the stylesheets to import and links to the full docs page per framework, with every example and the Under the hood walkthrough. Then it lists each component on the page: its parts with their selectors, its props with the class or attribute they render, their values and defaults, its slots, model and notes. The page's accessibility notes and keyboard support, the stylesheets' component properties and the theme tokens they read follow, and a section per framework (HTML, Astro, Nunjucks, React, Solid, Svelte and Vue) with its import line, slot syntax, hydration notes and the page's first example. A prop marked with frameworks, such as `onValueChange` (React), only exists there, and a modifier marked HTML has no prop.
4. After the first icon in a reference, repeated icon SVGs in the examples are shortened to `<svg aria-hidden="true" viewBox="..."></svg>`: put any inline SVG icon there.
5. For exact selectors, read `node_modules/opui-css/css/components/<component>.css`.
6. For a whole screen or section, such as an empty state, a sign-in form or a data table, start from a block: the Blocks section of https://opui.dev/llms.txt lists each one with a link to its Markdown page and the code in every framework.

Full docs: https://opui.dev/llms.txt
