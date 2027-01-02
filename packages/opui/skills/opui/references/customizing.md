# Customizing

Your theme is one CSS file: load it after opui-css and check it with one command. For one component, or for anything a theme doesn't reach, write your own CSS.

## Your theme

A theme sets only what you change. Save it as `theme.css`:

```css
@layer theme.custom {
  :where(html) {
    --ui-font-family-body: "Inter", system-ui, sans-serif;
    --ui-font-family-heading: "Fraunces", serif;
    --ui-palette-chroma: 0.35;
    --ui-palette-hue: 265;
  }
}
```

Load it after opui-css, as [Getting started](https://opui.dev/html/guide/getting-started.md#make-it-yours) shows for your framework.

`npx opui-css check src/theme.css` finds a misspelled token or a value that does nothing: see [Checking your theme](#check).

The [Theme builder](https://opui.dev/theme-builder.md) is the visual way in, and writes this file for you. Paste any `theme.css` into it, including one an agent wrote, to look at it, adjust it and export it again.

### Example themes

Ideas for your theme, made of tokens only, with no component CSS. Each borrows the look of a design system or site it isn't affiliated with, and names its fonts without loading them. The [Theme builder](https://opui.dev/theme-builder.md) starts from any of them and shows it on every component.

- `bootstrap`: Bootstrap 5
- `brutalist`: neobrutalism
- `govuk`: GOV.UK Design System
- `material`: Material Design
- `shadcn`: shadcn/ui
- `vice-city`: the Grand Theft Auto VI site

```css
@import "opui-css/css/imports.css";
@import "opui-css/themes/brutalist.css";
```

### Where to set a token

Most tokens work on `html`, as above. Put pinned global tokens, like `--ui-primary`, on `:where(html, .ui-scope, .ui-contrast-more)`, since the scopes derive them again. [Theme tokens](https://opui.dev/html/guide/theme-tokens.md#overriding) lists where each kind takes effect.

The components test a switch token with `@container style()`, which reads the value of the parent element. Set it on an ancestor, as a theme does on `html`: set on the component itself, it does nothing. A checkbox, radio or switch tests it on its label.

```css
/* Works: the toolbar is an ancestor of its buttons */
.toolbar {
  --ui-button-edge: shade;
}

/* Does nothing: no query reads the button's own value */
.toolbar .ui-button {
  --ui-button-edge: shade;
}
```

Give properties your own CSS reads a prefix of their own, like `--brand-`.

## Checking your theme

Run the check on your theme:

```sh
npx opui-css check src/theme.css
```

It reads your theme with the facts `tokens.json` lists for each token, prints each problem with its line and its rule, and links each rule it names to its section under [Check rules](#check-rules). An error is a line that doesn't reach what it sets, and fails the command. A warning is a line that drops something the token does by default, which you may mean to do, and doesn't fail it.

```sh
src/theme.css:4: --ui-buton-hover is no opui token: (...) [unknown-token]
src/theme.css:9: warning: --ui-kbd-font-size: 12px (...) [em-unit]

em-unit: https://opui.dev/html/guide/customizing/#check-em-unit
unknown-token: https://opui.dev/html/guide/customizing/#check-unknown-token

1 problem and 1 warning in 12 tokens in 1 stylesheet.
```

A problem several tokens share is explained once, followed by the other tokens and their lines. `--format full` prints each one in full, and `--format json` prints them as JSON for a script or an agent.

Run it in CI too, like your tests: an error fails the job, and the warnings show in its log.

```json
{
  "scripts": {
    "check:theme": "opui-css check src/theme.css"
  }
}
```

To keep a line a rule flags, list it with the reason in a JSON file and pass it with `--exceptions`. The command warns about an exception no stylesheet needs any more.

```json
{
  "contrast-revert": {
    "--ui-on-primary": "14.2:1 or more on our --ui-primary"
  }
}
```

```sh
npx opui-css check src/theme.css --exceptions theme-exceptions.json
```

The [Theme builder](https://opui.dev/theme-builder.md) writes this file for the colors its contrast report measures: the Exceptions button in its export downloads `theme-exceptions.json`, with an [unmeasured-contrast](#check-unmeasured-contrast) entry for each color your theme pins that keeps its ratio in light and dark mode at both contrast levels, and the lowest ratio it measured as the reason. A color that fails gets none, so the check keeps warning about it.

A theme that builds on another, such as one of the [example themes](#example-themes), passes it with `--base`, and [restated-fallback](#check-restated-fallback) then compares each line with the base's line instead of the default.

```sh
npx opui-css check src/theme.css --base node_modules/opui-css/themes/material.css
```

`checkTheme(css, { base, exceptions })` from `opui-css/check` runs the same rules on a string of CSS and returns the `problems`, each with its `line`, `rule`, `severity`, `token`, `message` and `url`, and the `excepted` ones with their `reason`. `base` is the CSS of the base theme.

## Local tokens

Each component page lists its `--_*` properties. Button reads these, among others:

- `--_accent`: the accent color, which every state derives from.
- `--_bg-color` and `--_text-color`: the current background and text color.
- `--_duration` and `--_ease`: the transition duration and easing.
- `--_icon-size`: the size of a direct child `svg`.
- `--_size`: the control size.
- `--_motion`: the motion multiplier.
- `--_padding-inline`: the inline padding.

Set them on the component, not on a parent:

```css
/* Does nothing: every .ui-button declares its own --_icon-size */
.toolbar {
  --_icon-size: 1.25em;
}

/* Works */
.toolbar .ui-button {
  --_icon-size: 1.25em;
}

/* Theme tokens inherit, so a parent is fine */
.toolbar {
  --ui-button-radius: var(--ui-radius-round);
}
```

Prefer inputs like `--_accent` over outputs like `--_bg-color`, which freezes every state.

## Unlayered or your own layer

Unlayered CSS beats every [layer](https://opui.dev/html/guide/concepts.md#cascade-layers). With your own layers, add one after `utils`.

```css
@layer libraries, theme, normalize, components.prose, components.root, components.extended, components.compat, utils, overrides;
@layer theme.palette, theme.base, theme.custom, theme.severity;

@layer overrides {
  .ui-badge {
    --_indicator-size: var(--ui-space-6);
  }
}
```

## From token files

You only need token files if a token tool, such as Terrazzo or Style Dictionary, writes your theme. Otherwise write the CSS variables as above. The names are the same either way: `ui-card-padding` in a token file is `--ui-card-padding` in CSS.

[Token files](https://opui.dev/html/guide/theme-tokens.md#token-files) on Theme tokens has the files and a Terrazzo setup that writes only the tokens you change.

## Check rules

Each problem [the check](#check) prints links to its rule here.

The rules follow the selectors and at-rules a value sits in: `html` and `:root`, `.ui-scope`, `.ui-contrast-more` and `.ui-dark`, `@media` with `prefers-color-scheme` or `prefers-contrast`, `@layer`, `@scope`, `@supports not` and nesting. Where a rule can't tell what a line does, such as a `var()` of your own property, it stays quiet, so a warning it prints is one to read.

### contrast-revert

Warning. A token whose value more contrast changes, which `tokens.json` marks `followsContrast`, such as `--ui-border-color` or `--ui-focus-ring-width`, or a color token with a `promise`, such as `--ui-text-strong`, or one that stands in for it, such as `--ui-button-on-accent` for `--ui-palette-on-strong`, is set to a literal: a color with no `var()`, or a relative color with a fixed lightness, or for another type any value with no `var()`. More contrast, `@media (prefers-contrast: more)` and `.ui-contrast-more`, changes what `theme.base.css` sets for the token, or what it reads, and a literal keeps its value there. Set it again, or to `revert-layer`, or `initial` for an optional token ([inherited-revert](#check-inherited-revert)), under both, as the example themes do. The line under each has to win the cascade over the literal: in a later layer, or later in the same layer at the same or a higher specificity, and the message names a line that loses. The rule stays quiet for `transparent` and `none`, which have nothing for more contrast to strengthen, and for a length or number at least as strong as the more-contrast value in `modes`, such as a 3px focus ring where more contrast sets 2px: it compares only values in the same unit as the default, and reads which way is stronger from the default and the more-contrast value. A color and what it sits on go together: for a token with a promise it stays quiet when the colors the token promises contrast against are literals your theme keeps under more contrast too, and for a fill, such as `--ui-primary-tonal`, when the literal color your theme sets on it promises contrast against it, since the pair you measured doesn't change.

### deprecated-token

Warning. A token a 6.x release renamed, which `tokens.json` keeps under its old name with `status: "deprecated"`, the new name in `renamedTo` and the release that removes the old one in `removeIn`. Within a major, a rename never breaks a theme: `theme.base.css` and the stylesheets read the old name as the fallback of the new one, so your line keeps working. The next major drops the old name, and the check then reports it as [`renamed-token`](#check-renamed-token). Set the name in `renamedTo`.

### em-unit

Warning. A token with `unit: "em"` in `tokens.json`, `--ui-kbd-font-size`, sizes text inside other text, and a `px` or `rem` length, or a token that holds one like `--ui-font-size-caption`, gives it the same size in a heading and in a caption. Write a multiple of `em`, like `0.875em`.

### every-scope

Warning. A token with `scopes` in `tokens.json` is derived again on `.ui-scope` and `.ui-contrast-more`, so a value set on `html` or `:root` alone doesn't reach inside them. Set it on `:where(html, .ui-scope, .ui-contrast-more)`, as the Theme builder does. The rule compares the selectors under the same conditions, so a dark block on `:root` alone is flagged too. A line under more contrast counts toward `.ui-contrast-more`, so a theme that sets the token on `html` and `.ui-scope`, and again under `.ui-contrast-more`, passes. It leaves alone a CSS-wide keyword, such as `revert-layer`, and a token set on other elements.

### inherited-revert

Warning. An optional or opt-in token, one `theme.base.css` only lists in a comment, is set to `revert-layer` under `.ui-contrast-more`. `revert-layer` rolls the token back to `theme.base.css`, which doesn't set it, so the token takes the value its element inherits. On the root element under `@media (prefers-contrast: more)` that is nothing, but a `.ui-contrast-more` section inherits your theme's value from the page and keeps it. Write `initial`, which unsets the token on the section too, so the components read their fallback. Keep `revert-layer` for the tokens `theme.base.css` declares, which it sets again under more contrast.

### renamed-token

Error. A deprecated token whose `removeIn` major has come: `tokens.json` keeps the old name with `status: "renamed"`, and no stylesheet reads it any more. Set the one in `renamedTo`.

### restated-fallback

Warning. An optional or switch token is set to what the components read when it is unset: its `fallback` chain in `tokens.json`, or a later step of it, such as `--ui-chip-text-color: var(--ui-text-strong)`. Drop the line: it repeats the default, and set on `html` alone it stops following `--ui-text-strong` inside a `.ui-scope`. The rule stays quiet when your theme sets the token to another value elsewhere, such as a reset inside a section, or sets an earlier step of the chain, and when dropping the line would change another one that reads the token, such as `--ui-drawer-block-side-radius: var(--ui-dialog-radius)`. It reads one file at a time, so before you drop a line, look for the token in your other stylesheets. With `--base`, a token the base theme sets is flagged when your line repeats the base's line in the same scope, since the base's value applies without it.

### scaled-size

Warning. `tokens.json` gives a length token the primitive its default reads as `scaledBy`: `--ui-density`, `--ui-font-scale` or `--ui-space-scale`, directly or through another scaled token. A `px` or `rem` length that reads neither, nor another scaled token, keeps its size when they change. Write `calc(2rem * var(--ui-density))`, the size at a density of 1, since the page sets the density, or `calc(1rem * var(--ui-space-scale) / 1.25)` for 1rem at the space scale of 1.25 your theme sets. A font size that reads a step, such as `--ui-font-size-400`, is flagged too, since the steps don't follow the font scale: write `calc(var(--ui-font-size-400) * var(--ui-font-scale))`. A length in `em` or `ex` follows the text and passes. A token whose default is relative, in `em`, `ex`, `lh`, a viewport or container unit or a percentage, is flagged too when your theme sets a `px` or `rem` length, since it stops following what the default follows. `ch` is left out: a width in characters, such as the dialog's `60ch`, is a measure a theme may fix. The lengths that follow neither, such as the icon sizes, the drawer's panel and the safe-area insets, have no `scaledBy`.

### scope-hue

Warning. `--ui-palette-source` is set on `.ui-scope` to a color that doesn't read `--ui-palette-hue`, such as `oklch(0.5 0.13 294)`. A `.ui-scope` that sets `--ui-palette-hue`, as in [Any color](https://opui.dev/html/guide/theming.md#any-color), then keeps your color, and its palette doesn't change. Write the hue as `oklch(0.5 0.13 var(--ui-palette-hue))` and set `--ui-palette-hue: 294` on `:where(html)`, as the example themes and the Theme builder do: the page keeps your color, and a scope changes its hue. The rule leaves alone a source set on `html` alone, which [every-scope](#check-every-scope) flags, and a source on a severity scope, such as `.ui-critical`.

### switch-ancestor

Error. A switch token with `queriedBy` in `tokens.json` is set on one of those components itself, such as `.toolbar .ui-button`. They test it with [`@container style()`](#where-to-set), which reads the parent's value, so the line does nothing for them. Set it on an ancestor. The rule follows nesting, `&` and `@scope` to the element a rule sets, and leaves alone a child or a pseudo-element of the component.

### switch-value

Error. A switch token, such as `--ui-button-hover`, is set to a value none of its `options` in `tokens.json` matches. `theme.base.css` registers each switch with `@property`, so such a value computes to what unset means, or inside an element to the value it inherits. It takes one of them, a CSS-wide keyword, such as `revert-layer`, or a `var()`.

### unknown-token

Error. A `--ui-*` property `tokens.json` doesn't list, such as a misspelled one, which no stylesheet reads. The message names up to three tokens that share the most words with it, with small typos allowed, such as `--ui-button-hover` for `--ui-buton-hover`, and none when no token is close.

### unmeasured-contrast

Warning. A color token with a `promise` in `tokens.json`, such as `--ui-text` or `--ui-on-primary`, or one that stands in for it, such as `--ui-button-on-accent`, is set to a literal color, a color with no `var()` or a relative color with a fixed lightness. `theme.base.css` derives these colors from what they sit on, so the ratio holds in every mode. A literal replaces that. When the theme also sets what the color sits on to a plain color (`oklch()`, `rgb()`, `hsl()`, a hex color or `light-dark()` of them), the check measures the ratio in light and dark mode at both contrast levels, and warns only when it is too low, with the ratio and the mode. Otherwise it can't measure: paste the theme into the [Theme builder](https://opui.dev/theme-builder.md), whose contrast report measures each promise in light and dark mode at both contrast levels, and whose export writes the [exceptions file](#check) for the tokens that pass. A stand-in sits on something the report doesn't measure, such as a button's own fill, so measure it in the browser and except it with the ratio you measured. Brand colors such as `--ui-primary` have no promise of their own and pass: `--ui-on-primary` and `--ui-primary-text` follow them and keep their ratios. The rule names a token once, at its first literal line.
