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

Tokens only, no component CSS. They name their fonts but don't load them. Each borrows the look of a design system or site it isn't affiliated with.

- `bootstrap`: Bootstrap 5. Its `oklch(0.578 0.228 260)` blue, gray secondary buttons, buttons that shade their own color on hover, the danger, warning, info and success colors with the subtle alert palettes, `oklch(0.91 0.007 248)` borders, 38px controls with 20px text and 8px corners when large, regular weight buttons, labels and links, 16px paragraph spacing with 8px under headings, 16px checks and 32px switches, solid blue selected items with white text, 32px dropdown items, bordered list groups, disabled controls that fade, alerts in body text, 350px toasts, white accordion summaries that turn light blue when open, pink inline code, 500px modals near the top with lines under the header and above the footer, bordered cards, 400px offcanvas drawers, tables in body text without column lines or a border around them, the dark `kbd`, the heading scale, 1.5 line height and the wide translucent focus ring. No shadow on dropdowns and modals.
- `brutalist`: neobrutalism. Black 2px borders, hard 4px shadows on cards, dialogs and menus and on buttons that press into them on hover and stay pressed while held, with no change of fill, disabled controls that fade and keep their colors, checkboxes with the Lucide check, filled in the main blue, white fields on the gray-blue page, the main blue also behind tooltips and selected items, black links, 500 weight body text, the 1.75 line height of Tailwind prose in rich text and Lucide icons.
- `govuk`: GOV.UK Design System. Black text on white, the brand blue, regular weight links in the darker link blue and purple once visited, the error red and the success green as they are, 2px black field borders with gray prefix boxes and bold error messages, square corners, green default buttons with a 2px bottom edge in a darker shade of their fill and gray secondary buttons that darken on hover, 40px checkboxes and radios that draw a black check and dot on white, with the gray hover ring, 19px body, label, hint and control text on 25px lines, the bold heading scale up to 48px on a 2px line height step, callouts in body text with a 5px border, blue tags, 24px accordion headings, plain tables in body text without column lines or a border around them and with a bold caption, 45px tabs set apart, 15px to 20px paragraph spacing, headings spaced from their own size, 5px spacing steps, the 3px yellow focus ring on a black edge, 4px on checkboxes, radios and fields, links and buttons that turn yellow with black text when focused, no shadows, and Arial, its font off GOV.UK. GOV.UK has no dark mode, so the theme swaps its black and white.
- `liquid-glass`: Apple's Liquid Glass. Apple's higher contrast blue as the primary, so filled buttons, checkboxes and radios take white text and marks, since white on the system blue falls short of 4.5:1, Apple's grays, with its gray separator for borders and dividers and its gray fills for filled and tonal surfaces, gray avatars and red badges, its red, orange, green and blue for the severities, a light gray page, black in dark mode, translucent dialogs, drawers, menus, the select picker, toasts, toolbars and tab bars that blur and saturate what lies behind them (`--ui-backdrop-filter-overlay`), with a sheen from the top corner and bright inner rims, filled and outlined buttons with a lighter blur (`--ui-backdrop-filter-control`), and none for buttons already on glass, capsule buttons and chips that grow on press with a spring easing, 36px dialogs, 24px menus with concentric 18px items, 14px fields on a gray fill, capsule tabs with a white selected tab, toggle groups as Apple's segmented control, a white selected item floating on a gray track (`--ui-toggle-group-selected-inset`), the 63 by 28px switch of iOS 26 with a capsule thumb (`--ui-switch-thumb-aspect-ratio`), in Apple's green, apart from the blue checkboxes and radios (`--ui-switch-accent`), and the 24 by 20px capsule slider thumb (`--ui-range-thumb-aspect-ratio`), white with a soft shadow, that turn to glass while pressed, a blur under `.ui-layout-scroll-edge` for Apple's scroll edge effect, the system font at Apple's default Dynamic Type sizes, 17px for body text and controls, 44px controls on touch screens, and squircle corners on cards, sheets, menus, fields, lists and toasts (`--ui-corner-shape`), like Apple's continuous corners, at 1.75 times their radii where `corner-shape` works. In Chromium the blur also refracts the edges, around capsule ends and rounded corners, through an SVG lens that `backdrop-filter: url()` applies. More contrast and reduced transparency make every surface opaque, and more contrast switches the primary to Apple's lighter higher contrast blue with black text in dark mode and the switches and severities to its higher contrast colors. For the clear variant over bright media, give a `.ui-scope` with `.ui-dark` an `--ui-surface-overlay` of `oklch(0 0 0 / 35%)`, Apple's dimming layer.
- `material`: Material Design. The baseline purple scheme and its tinted surfaces, the error red, pill buttons with 24px padding that show 8% state layers and lift on hover, outlined ones in the outline gray, 12px cards, centered 28px dialogs on the high surface container with 24px padding and on-surface-variant supporting text, side sheets with 16px inner corners on the low surface container, 4px menus with 48px items, 56px list rows and outlined fields that thicken to 2px when focused, 8px chips, toasts as snackbars on the inverse surface, red badges, 18px checkboxes and 20px radios with 2px borders, 16px field text, switches whose thumb grows to 24px, on-surface text with on-surface-variant secondary text, primary tab labels, 48px line tabs over a divider, 52 by 32px switches, Roboto, the type scale, the emphasized easing, the 3px secondary focus ring over a 32% scrim and Material Symbols icons.
- `shadcn`: shadcn/ui. Neutral grays and foreground text, a near-black primary, the foreground color behind tooltips, 36px controls with 14px text and 16px padding, 32px small and 40px large buttons, light borders with a faint shadow, the accent tint on hover instead of a fill, a 3px gray focus ring over a gray border, 16px checks with 4px corners, a 32px switch with a white thumb, 8px menus with 32px items and a faded select arrow, pill chips, centered 10px dialogs and 14px cards with 24px padding and muted descriptions, 10px callouts with muted descriptions, 32px avatars, 12px tooltips, disabled controls that fade, checkboxes with the Lucide check, muted secondary text, 500 weight links, the 1.75 line height of Tailwind prose in rich text and Lucide icons.
- `vice-city`: the Grand Theft Auto VI site. Sunset pinks and violets. In dark mode a deep violet night page with a violet and pink glow at the top, in light mode a lavender to pink to peach sky over a blush page (`--ui-surface-image`), dialogs, drawers, menus and elevated cards that fade down from mauve or blush (`--ui-surface-image-raised`), the pastel pink primary, a deep magenta in light mode, also on the focus ring, checked checkboxes, radios and switches in that pink with a dark mark, peach default filled buttons with dark violet text, pill buttons and chips, 16px corners with 12px fields and menus and 20px dialogs, lavender borders and secondary text, a pink glow in the shadows, a blurred violet backdrop, Figtree, and GTAArtDeco, the site's font, for headings where it is installed. With more contrast the gradients go flat.

```css
@import "opui-css/css/imports.css";
@import "opui-css/themes/brutalist.css";
```

The bootstrap, brutalist, govuk, material and vice-city themes derive their primary color and their tinted surfaces, text and borders from `--ui-palette-source`, so setting it recolors them, on the page or in a [`.ui-scope`](https://opui.dev/html/guide/theming.md#scopes) scope. The shadcn theme stays black, white and gray. The gray ramp keeps `--ui-gray-hue`, so set it too. `theme.palette.css` derives the source again on `.ui-scope`, so set both on the scopes as well as on `html`:

```css
:where(html, .ui-scope, .ui-contrast-more) {
  --ui-palette-source: oklch(0.65 0.15 30);
  --ui-gray-hue: 30;
}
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

Warning. An optional or switch token is set to what the components read when it is unset: its `fallback` chain in `tokens.json`, or a later step of it, such as `--ui-chip-text-color: var(--ui-text-strong)`. Drop the line: it repeats the default, and set on `html` alone it stops following `--ui-text-strong` inside a `.ui-scope`. The rule stays quiet when your theme sets the token to another value elsewhere, such as a reset inside a section, or sets an earlier step of the chain. With `--base`, a token the base theme sets is flagged when your line repeats the base's line in the same scope, since the base's value applies without it.

### scaled-size

Warning. `tokens.json` gives a length token the primitive its default reads as `scaledBy`: `--ui-space-scale` or `--ui-density`, directly or through another scaled token. A `px` or `rem` length that reads neither, nor another scaled token, keeps its size when they change. Write `calc(2rem * var(--ui-density))`, the size at a density of 1, since the page sets the density, or `calc(1rem * var(--ui-space-scale) / 1.25)` for 1rem at the space scale of 1.25 your theme sets. A length in `em` or `ex` follows the text and passes. A token whose default is relative, in `em`, `ex`, `lh`, a viewport or container unit or a percentage, is flagged too when your theme sets a `px` or `rem` length, since it stops following what the default follows. `ch` is left out: a width in characters, such as the dialog's `60ch`, is a measure a theme may fix. The lengths that follow neither, such as the icon sizes, the drawer's panel and the safe-area insets, have no `scaledBy`.

### switch-ancestor

Error. A switch token with `queriedBy` in `tokens.json` is set on one of those components itself, such as `.toolbar .ui-button`. They test it with [`@container style()`](#where-to-set), which reads the parent's value, so the line does nothing for them. Set it on an ancestor. The rule follows nesting, `&` and `@scope` to the element a rule sets, and leaves alone a child or a pseudo-element of the component.

### switch-value

Error. A switch token, such as `--ui-button-hover`, is set to a value none of its `options` in `tokens.json` matches. `theme.base.css` registers each switch with `@property`, so such a value computes to what unset means, or inside an element to the value it inherits. It takes one of them, a CSS-wide keyword, such as `revert-layer`, or a `var()`.

### unknown-token

Error. A `--ui-*` property `tokens.json` doesn't list, such as a misspelled one, which no stylesheet reads. The message names up to three tokens that share the most words with it, with small typos allowed, such as `--ui-button-hover` for `--ui-buton-hover`, and none when no token is close.

### unmeasured-contrast

Warning. A color token with a `promise` in `tokens.json`, such as `--ui-text` or `--ui-on-primary`, or one that stands in for it, such as `--ui-button-on-accent`, is set to a literal color, a color with no `var()` or a relative color with a fixed lightness. `theme.base.css` derives these colors from what they sit on, so the ratio holds in every mode. A literal replaces that, and the check doesn't measure contrast: paste the theme into the [Theme builder](https://opui.dev/theme-builder.md), whose contrast report measures each promise in light and dark mode at both contrast levels, and whose export writes the [exceptions file](#check) for the tokens that pass. A stand-in sits on something the report doesn't measure, such as a button's own fill, so measure it in the browser and except it with the ratio you measured. Brand colors such as `--ui-primary` have no promise of their own and pass: `--ui-on-primary` and `--ui-primary-text` follow them and keep their ratios. The rule names a token once, at its first literal line.
