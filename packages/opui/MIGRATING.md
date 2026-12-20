# Migrating from v5 to v6

v6 has breaking changes for most components. If you only use the Astro or Vue components, most of them are prop renames. If you write the HTML yourself or override component styles, check the class and custom property changes too. Every change is listed in the [changelog](https://github.com/felix-bohlin/ui/blob/main/packages/opui/CHANGELOG.md).

Update in this order:

1. Upgrade Node to 22.12 or later, then update `opui-css`.
2. Fix your imports: `layers.css` first, `theme.base.css` and `theme.palette.css` for `theme.css` and `palette.css`, `css/` for `core/`, `elements/checkbox.js` for `css/js/checkbox.js`, `choice.css` with the checkbox, radio and switch files, `compat.css` after the components, `dist/op.css` if your own CSS reads Open Props, and `libraries` for the `openprops` layer. See [Package and imports](#package-and-imports).
3. Add `ui-` to the theme tokens with the regular expressions in [Theme and tokens](#theme-and-tokens), and rename the tokens in its table.
4. Find and replace the other renames. The [Renames table](https://opui.dev/html/guide/migrating/#renames) lists every one, with its section.
5. Read the sections of the components you use, sorted by name.

Coming from v3, v4 or an earlier v5? The older guides are in [MIGRATING-legacy.md](./MIGRATING-legacy.md). They use the names of the versions they were written for, and the renames in this guide apply on top of them.

## Package and imports

The package needs Node 22.12 or later instead of 22.0. Upgrade Node where you install and build, CI included, before you update `opui-css`.

Import `opui-css/css/layers.css` first when you import single component files, so the layers keep their order:

```css
@import "opui-css/css/layers.css";
@import "opui-css/css/components/button.css";
```

`css/theme.css` is `css/theme.base.css` and `core/palette.css` is `css/theme.palette.css`, named after the `theme.base` and `theme.palette` layers they fill, so `theme.css` names your own theme. `core/` is gone, and `core/normalize.css` and `core/utils.css` are `css/normalize.css` and `css/utils.css`, so every source stylesheet is in `css/`. `css/imports.css` and the `dist` bundles load the new paths. Change them where you import single files, or the import fails:

```diff
  @import "opui-css/css/layers.css";
- @import "opui-css/core/palette.css";
- @import "opui-css/css/theme.css";
- @import "opui-css/core/normalize.css";
+ @import "opui-css/css/theme.palette.css";
+ @import "opui-css/css/theme.base.css";
+ @import "opui-css/css/normalize.css";
  @import "opui-css/css/components.css";
- @import "opui-css/core/utils.css";
+ @import "opui-css/css/utils.css";
```

`css/js/checkbox.js` is `elements/checkbox.js`, next to the other component scripts. Import `opui-css/elements/checkbox.js` for indeterminate checkboxes without a framework:

```diff
- import "opui-css/css/js/checkbox.js"
+ import "opui-css/elements/checkbox.js"
```

`checkbox.css`, `radio.css` and `switch.css` moved their layout, label, end text, sizes and disabled styles into `choice.css`. Import it with them, in any order, or the labels lose their layout:

```diff
  @import "opui-css/css/layers.css";
+ @import "opui-css/css/components/choice.css";
  @import "opui-css/css/components/checkbox.css";
```

Browser fallbacks that take more than the browser default moved out of the component files into the `components.compat` layer. Import `compat.css` after the components, or one component's file from `css/compat/`, or a squircle `Avatar` is a circle in browsers without `corner-shape`:

```diff
  @import "opui-css/css/layers.css";
  @import "opui-css/css/components/avatar.css";
+ @import "opui-css/css/compat.css";
```

`dist/opui.components.css` needs `css/normalize.css`, or another reset that makes every box `border-box`: `Checkbox` and `Radio` no longer set `box-sizing` themselves, like the other components. If you load it with your own reset, make sure the reset sets it:

```css
*,
::before,
::after {
  box-sizing: border-box;
}
```

Deep type imports from `opui-css/components/*` follow one naming scheme: the root is `Props`, its slots `Slots`, and each part is named after the part. `CheckboxProps` and `CheckboxSlots` in `components/Checkbox/types*` are `Props` and `Slots` (likewise `Radio` and `Switch`), `TermProps`, `DescriptionProps` and `ItemProps` are `DescriptionListTermProps`, `DescriptionListDescriptionProps` and `DescriptionListItemProps`, and Table's `SectionProps` and `ColumnProps` are one type per part, such as `TableCellProps`, and `TableColumnProps`. Import the names from the framework entry instead:

```diff
- import type { CheckboxProps } from "opui-css/components/Checkbox/types.astro"
- import type { SectionProps } from "opui-css/components/Table/types.astro"
+ import type { CheckboxProps, TableCellProps } from "opui-css/astro"
```

The Vue type files are `types.vue-props.ts` instead of `types.d.vue.ts`, since TypeScript reads a `*.d.vue.ts` file as a declaration file and `skipLibCheck` skipped it:

```diff
- import type { Props } from "opui-css/components/Button/types.d.vue"
+ import type { ButtonProps } from "opui-css/vue"
```

In Vue, `Checkbox`, `Radio`, `Switch`, `Tabs`, `ToggleButton` and `ToggleGroup` are generic over the ref their `v-model` binds, so the update takes the ref's type and a ref of a union, such as `ref<"basic" | "pro">("basic")`, binds without a cast. The `value` of a `Checkbox`, `Radio` or `Switch` takes only what the ref holds: `value="gold"` on a `Radio` bound to that ref is a type error. `InstanceType` doesn't take a generic component: let `useTemplateRef()` infer a template ref, or type it with `ComponentExposed` from `vue-component-type-helpers`:

```diff
- const agreement = ref<InstanceType<typeof Checkbox>>()
+ const agreement = useTemplateRef("agreement")
```

`open-props` is an optional peer dependency. `theme.base.css` and the example themes no longer read Open Props: the values they took from it (`--size-*`, `--radius-*`, `--border-size-2`, `--ease-in-3`, `--ease-out-3`, `--font-sans`, `--font-mono`, `--font-weight-*`, `--hue-*` and the shadows) are written into `theme.base.css`, with the same results. `dist/opui.css`, `css/imports.css` and the other bundles no longer include Open Props. If your own CSS reads it, such as `var(--size-3)` or `var(--shadow-2)`, load `opui-css/dist/op.css` next to opui-css, from the package or the CDN. It needs no other package, and it holds Open Props in the `libraries` layer, the first one, so it can load before or after opui-css:

```diff
  @import "opui-css/css/imports.css";
+ @import "opui-css/dist/op.css";
```

```diff
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/opui-css@6/dist/opui.css" />
+ <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/opui-css@6/dist/op.css" />
```

`dist/op.css` holds most of Open Props, without its `@custom-media` definitions, its palette (`--palette-*`, `--color-1` to `--color-16`) and the dark shadow values. For only some of it, install `open-props` and import its files with `layer(libraries)`. If nothing of yours reads Open Props, drop the `open-props` package, and replace Open Props values in your theme with plain values or global tokens:

```diff
  @layer theme.custom {
    :where(html) {
-     --border-radius: var(--size-2);
-     --palette-hue: var(--hue-blue);
+     --ui-radius: 0.5rem;
+     --ui-palette-hue: 240;
    }
  }
```

`opui-css/open-props` (`dist/op.css`) no longer includes Open Props' palette (`--palette-*` and `--color-1` to `--color-16`). If you load `op.css` on its own and read those properties, import `opui-css/css/theme.palette.css` with `opui-css/css/theme.base.css`, which sets the palette primitives, and read the `--ui-` names (`--ui-palette-*` and `--ui-color-1` to `--ui-color-16`).

The `openprops` layer is `libraries`, for Open Props and any other library's CSS that every opui layer should beat. Rename it where you import a library into it and where you declare the layer order yourself (see [Typography and rich text](#typography-and-rich-text)), or that library's CSS lands in a layer after `utils` and beats every component:

```diff
- @import "open-props/src/props.sizes.css" layer(openprops);
+ @import "open-props/src/props.sizes.css" layer(libraries);
```

The `types.solid.ts` files type the Solid 2 components in `opui-css/solid` instead of Solid 1 attributes, so they need `solid-js` and `@solidjs/web` 2. Import the props from the barrel:

```diff
- import type { Props } from "opui-css/components/Button/types.solid"
+ import type { ButtonProps } from "opui-css/solid"
```

`env.d.ts` types `Astro.locals.$id` as optional, since it only exists where your middleware sets it, and the Astro components fall back to random ids without it. Where you call it yourself, call `createId` from `opui-css/astro`, which uses your `$id` and falls back the same way:

```diff
+ import { createId } from "opui-css/astro"
- const menuId = Astro.locals.$id("menu")
+ const menuId = createId(Astro.locals)("menu")
```

## Theme and tokens

Every theme token has a `--ui-` prefix, like the classes: `--primary` is `--ui-primary`, `--border-color` is `--ui-border-color`, `--color-1` is `--ui-color-1` and `--gray-1` is `--ui-gray-1`. Open Props tokens keep their names: `--size-*`, `--font-size-0` to `--font-size-8`, `--shadow-1` to `--shadow-6`, `--hue-*`, `--shadow-color` and `--shadow-strength`, but no theme token reads them any more (see [Package and imports](#package-and-imports)). Add `ui-` to every token you set or read. `tokens.json` lists them all with their new names.

```diff
- .sidebar { --primary: var(--green); }
+ .sidebar { --ui-primary: var(--ui-success); }
```

To add the prefix in one pass, search your CSS and markup for each of these regular expressions and replace every match with `--ui-$1`. They match the 5.x theme and palette tokens and leave the Open Props tokens, the tokens in the table below and names that already have the prefix alone. They work in VS Code's search and in `perl -pi -e 's/…/--ui-$1/g'`:

```text
--(critical|info|neutral|primary|success|warning)(?![\w-])
--((?:color|gray)-(?:1[0-6]|[1-9]))(?![\w-])
--((?:gray|palette)-(?:chroma|hue)|palette-(?:hue-rotate-by|source))(?![\w-])
--((?:border|field-border)-(?:color|width)|color-scheme|surface-(?:filled|tonal))(?![\w-])
--((?:button|control|field)-size(?:-x-small|-small|-large)?|focus-ring-(?:color|offset|style|width)|font-size-h[1-6])(?![\w-])
--(anchor-position-area|motion)(?![\w-])
```

These tokens also have a new name, so adding the prefix isn't enough:

| v5                        | v6                                                        |
| ------------------------- | --------------------------------------------------------- |
| `--blue`                  | `--ui-info`                                               |
| `--border-radius`         | `--ui-radius`                                             |
| `--button-border-radius`  | `--ui-button-radius` (unset, falls back to `--ui-radius`) |
| `--field-border-radius`   | `--ui-field-radius` (unset, falls back to `--ui-radius`)  |
| `--green`                 | `--ui-success`                                            |
| `--orange`                | `--ui-warning`                                            |
| `--primary-contrast`      | `--ui-on-primary`                                         |
| `--red`                   | `--ui-critical`                                           |
| `--surface-default`       | `--ui-surface`                                            |
| `--surface-elevated`      | `--ui-surface-raised`                                     |
| `--text-muted`            | `--ui-text`                                               |
| `--text-muted-contrast`   | removed, use `--ui-on-inverse` on `--ui-surface-inverse`  |
| `--text-primary`          | `--ui-text-strong`                                        |
| `--text-primary-contrast` | `--ui-on-inverse`                                         |

`--blue`, `--green`, `--orange` and `--red` only gave the intents their colors, so each maps to its intent. For a color of your own, give that part of the page a palette with `.ui-scope` and `--ui-palette-hue`, see [Any color](https://opui.dev/html/guide/theming/#any-color).

`--ui-on-*` is the text and icon color on a fill, so `--ui-on-primary` goes on `--ui-primary` and `--ui-on-inverse` on `--ui-surface-inverse`. `--primary-dark` and `--primary-light` are gone. Derive a shade from the primary instead, such as `oklch(from var(--ui-primary) calc(l * 0.75) c h)`.

```diff
- .note { color: var(--text-primary); border-radius: var(--border-radius); }
+ .note { color: var(--ui-text-strong); border-radius: var(--ui-radius); }
```

`--font-size-05` is `--ui-font-size-small`, one of the type tokens that replace the Open Props steps in the components: `--ui-font-size-caption`, `--ui-font-size-small`, `--ui-font-size-body`, `--ui-font-size-control` and `--ui-font-size-large`, which default to steps of the new `--ui-font-size-100` to `--ui-font-size-900` scale.

```diff
- .note { font-size: var(--font-size-05); }
+ .note { font-size: var(--ui-font-size-small); }
```

`theme.base.css` sets `--ui-focus-ring-color` to black on light surfaces and white on dark ones instead of `var(--ui-primary)`, and the global focus ring and the component rings read it. To keep the old value, set it in your theme:

```css
@layer theme.custom {
  :where(html, .ui-scope, .ui-contrast-more) {
    --ui-focus-ring-color: var(--ui-primary);
  }
}
```

A theme pins a global token by setting it, and the scope classes `.ui-scope` (`.ui-palette` in 5.x) and `.ui-contrast-more` derive every global token again from the primitive tokens. Set pinned global tokens on `:where(html, .ui-scope, .ui-contrast-more)` so the scopes keep them; plain values such as `--ui-radius` and primitive tokens such as `--ui-palette-hue` can stay on `html`. More contrast tightens primitive tokens and no longer replaces a pinned global token, so a theme that wants its primary darkened under `prefers-contrast: more` sets `--ui-primary-source` instead of `--ui-primary`, and a theme that wants another pinned global token back under more contrast sets it to `revert-layer` there (see Contrast in the theming guide). The example themes do that and leave `--ui-on-primary` and `--ui-primary-text` to derive from it (brutalist pins `--ui-primary-text` to its text color for black links):

```css
@layer theme.custom {
  :where(html, .ui-scope, .ui-contrast-more) {
    --ui-primary-source: oklch(0.578 0.228 260);
  }
}
```

The default palette is blue (hue `222.8`) in both color schemes, and the primary is `oklch(0.499 0.191 222.8)` in light mode. v5 was green in light mode and blue in dark mode; to keep that, set the hues yourself and take the primary from the palette:

```css
@layer theme.custom {
  :where(html) {
    --ui-palette-hue: 145;
  }

  :where(html, .ui-scope, .ui-contrast-more) {
    --ui-primary-source: light-dark(var(--ui-color-9), var(--ui-color-6));
  }

  :where(html.ui-dark) {
    --ui-palette-hue: 240;
  }

  @media (prefers-color-scheme: dark) {
    :where(html:not(.ui-light)) {
      --ui-palette-hue: 240;
    }
  }
}
```

`theme.base.css` is in the `theme.base` layer, and `layers.css` adds an empty `theme.custom` layer after it for your own tokens, then `theme.severity`, where `theme.base.css` puts the palette source of the severity classes so a theme can't override it on the same element. Overrides in `@layer theme` keep working and now beat the defaults wherever they load. If you copied a complete `theme.css` from the v5 Theme generator, build a new one in the [Theme builder](https://opui.dev/theme-builder/): it only lists the example theme you start from and the tokens you change, so it won't miss tokens added in later releases.

`theme.base.css` no longer sets `--ui-button-radius` and `--ui-field-radius`, and buttons and fields follow `--ui-radius` while they're unset, also where you set it on a part of the page. If your own styles read them, add the fallback: `var(--ui-button-radius, var(--ui-radius))`. If you set `--ui-radius` and want buttons and fields to keep their corners, set them back:

```css
@layer theme.custom {
  :where(html) {
    --ui-button-radius: 0.5rem;
    --ui-field-radius: 0.5rem;
  }
}
```

`kbd`, `mark`, `var`, `Tooltip`, `Checkbox`, file inputs outside a `Field` and rounded `Avatar` never get rounder than `--ui-radius` (a file input in a `Field` follows `--ui-field-radius` like other fields).

Component padding, gaps and margins read `--ui-space-1` to `--ui-space-12` instead of the Open Props `--size-*` steps. The steps resolve on `html`, so overriding `--size-*` on a part of the page no longer changes the components in it. Set `--ui-space-scale` on `html` to change the spacing everywhere, or a component's `--_` property to change one.

A select's picker and `Drawer` use `--ui-shadow-overlay` (`--shadow-3`, was `--shadow-2`), and elevated `Accordion` uses `--ui-shadow-elevated`, the elevated `Card` shadow.

`--ui-primary` is derived from `--ui-primary-source` (`oklch(0.499 0.191 222.8)` in light mode and `--ui-color-6` in dark mode), and `--ui-on-primary` is derived from `--ui-primary` with relative color. If you set your own `--ui-primary` on `html` (or on `.ui-scope`), its text color follows it; elsewhere, add `.ui-scope` or set `--ui-on-primary` too.

`theme.palette.css` no longer registers `--color-*`, `--gray-*`, `--palette-source` and `--palette-hue` with `@property`, so they can't be animated as colors anymore.

`--ui-motion` and its `prefers-reduced-motion` default moved from `core/normalize.css` to `theme.base.css`, and the `.ui-motion-*` classes moved to `css/utils.css`. `theme.base.css` also declares `--ui-palette-hue-rotate-by`, `--ui-gray-hue` and `--ui-gray-chroma`. If you import single files, import `theme.base.css` and `utils.css` too.

Component borders read `--ui-border-width` (`Accordion`, `Callout`, `Card`, `Chip`, `ControlGroup`, `DescriptionList`, `List`, `Table`, `ToggleButton`, `ToggleGroup`) and `--ui-field-border-width` (`Checkbox`, `Field`, `Radio`, `Switch`) instead of a hardcoded `1px`. If you set either token, check those components too.

Links (`.ui-link` and rich text links) darken in light mode and lighten in dark mode on hover and focus, and their underline gets `3px` thick.

Local tokens (`--_*`) follow one scheme: `--_accent` for the accent color, `--_text-color` for text, `--_bg-color` for the component's own background (a sub-part keeps a prefix, like `--_thumb-bg-color`), `--_duration` and `--_ease` for motion, `--_size` for a control's size (the height, and the width of a square control) while a part's size takes the part's name (`--_indicator-size`), `--_radius` for corners, and `--_block-size` and `--_inline-size` for one axis of a box that isn't a control. A color says what it paints (`-bg-color`, `-text-color`, `-border-color`), sizes are logical (`-block-size`, `-inline-size`) and names aren't abbreviated. Rename them where you set them. A property the component sets (an output in the Local tokens table) isn't an override: the rows below name the input to set instead:

| Component                   | Old                                               | New                                                                                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accordion                   | `--_transition`                                   | `--_motion` (or `--ui-duration` in a theme), which `--_duration` is derived from                                                                                                                                                      |
| Accordion                   | `--_svg-transition`                               | removed, the chevron uses `--_duration` and `--_ease`                                                                                                                                                                                 |
| Accordion                   | `--_gutter-color` (group)                         | `--_divider-border-color`                                                                                                                                                                                                             |
| Accordion                   | `--_border-radius`                                | `--_radius`                                                                                                                                                                                                                           |
| Anchor                      | `--_anchor-tx`, `--_anchor-ty`                    | `--_shift-x`, `--_shift-y`                                                                                                                                                                                                            |
| Avatar                      | `--_color`                                        | `--_text-color`                                                                                                                                                                                                                       |
| Avatar                      | `--_width`                                        | `--_size`                                                                                                                                                                                                                             |
| Badge                       | `--_badge-inset`                                  | `--_inset`, which the component turns into `--_inset-block` and `--_inset-inline`. It takes one length, so the old `inset` shorthand value doesn't carry over                                                                         |
| Badge                       | `--_anchor-tx`, `--_anchor-ty`                    | removed as overrides, the corner classes set `--_sign-x` and `--_sign-y`                                                                                                                                                              |
| Badge                       | `--_size`                                         | `--_indicator-size`                                                                                                                                                                                                                   |
| Button                      | `--_color`, `--_color-contrast`, `--_color-tonal` | `--_accent`, `--_on-accent`, `--_accent-tonal`                                                                                                                                                                                        |
| Button                      | `--_border-radius`                                | `--_radius`                                                                                                                                                                                                                           |
| Button                      | `--_min-height`                                   | `--_size`                                                                                                                                                                                                                             |
| Button                      | `--_accent-contrast`, `--_accent-tonal-contrast`  | `--_on-accent`, `--_on-accent-tonal`                                                                                                                                                                                                  |
| Button                      | `--_default-hover-bg-color`                       | `--_transparent-hover-bg-color`                                                                                                                                                                                                       |
| Button                      | `--_default-active-bg-color`                      | `--_transparent-active-bg-color`                                                                                                                                                                                                      |
| ButtonGroup                 | `--_border-radius`                                | removed, set `--_radius` on the buttons and fields                                                                                                                                                                                    |
| ButtonGroup                 | `--_min-height`                                   | removed, set `--_size` on the buttons                                                                                                                                                                                                 |
| ButtonGroup                 | `--_divider-color`                                | removed as an override, `--_divider-border-color` follows the group's `--_divider-accent` (`currentColor` in `.ui-filled`, the fill in a primary or a critical `.ui-filled` group), and `--ui-control-border-color-filled` in a theme |
| Callout                     | `--_color`                                        | removed as an override, the severity classes set `--_text-color`: recolor a severity through its intent token (`--ui-info` and the rest), or set `--_outlined-text-color` in `.ui-outlined`                                           |
| Callout                     | `--_outlined-color`                               | `--_outlined-text-color`                                                                                                                                                                                                              |
| Callout                     | `--_surface-bg`                                   | `--_surface-bg-color`                                                                                                                                                                                                                 |
| Callout                     | `--_border-radius`                                | `--_radius`                                                                                                                                                                                                                           |
| Callout                     | `--_icon-color`                                   | removed as an override, the severity classes and `.ui-outlined` set `--_icon-text-color`: without them the icon follows the text                                                                                                      |
| Callout                     | `--_outlined-icon-color`                          | `--_outlined-icon-text-color` in `.ui-outlined`                                                                                                                                                                                       |
| Callout                     | `--_link-hover-color`                             | `--_link-hover-text-color`                                                                                                                                                                                                            |
| Card                        | `--_card-bg-color`                                | `--_surface-bg-color` in default and `.ui-outlined` cards, which `--_bg-color` is derived from                                                                                                                                        |
| Card                        | `--_card-bg-color`                                | `--_tonal-bg-color` in `.ui-tonal`                                                                                                                                                                                                    |
| Card                        | `--_card-bg-color`                                | `--_elevated-bg-color` in `.ui-elevated`                                                                                                                                                                                              |
| Card                        | `--_card-border-color`                            | `--_outlined-border-color`, which `--_border-color` is derived from in `.ui-outlined`                                                                                                                                                 |
| Card                        | `--_card-border-width`                            | removed as an override, the variants set `--_border-width`                                                                                                                                                                            |
| Card                        | `--_card-shadow`                                  | `--_elevated-shadow`, which `--_shadow` is in `.ui-elevated` (`.ui-tonal` and `.ui-outlined` use `--ui-shadow-surface`)                                                                                                               |
| Card                        | `--_border-color` (outlined border)               | `--_outlined-border-color`                                                                                                                                                                                                            |
| Card                        | `--_bg-surface`, `--_bg-tonal`, `--_bg-elevated`  | `--_surface-bg-color`, `--_tonal-bg-color`, `--_elevated-bg-color`                                                                                                                                                                    |
| Card                        | `--_shadow-elevated`                              | `--_elevated-shadow`                                                                                                                                                                                                                  |
| Card                        | `--_shadow-light`, `--_shadow-dark`               | removed, set `--ui-shadow-elevated`, or `--_elevated-shadow` on the card                                                                                                                                                              |
| Checkbox                    | `--_input-size`                                   | `--_size`                                                                                                                                                                                                                             |
| Chip                        | `--_color`                                        | removed as an override, the variant, color and disabled classes set `--_text-color`                                                                                                                                                   |
| Drawer                      | `--_color`                                        | `--_text-color`                                                                                                                                                                                                                       |
| Drawer                      | `--_transition-duration`                          | `--_motion` (or `--ui-duration-slow` in a theme), which `--_duration` is derived from                                                                                                                                                 |
| Drawer                      | `--_transition-timing`                            | removed as an override, the easing follows `--ui-ease-enter` and `--ui-ease-exit`                                                                                                                                                     |
| List                        | `--_bg-color-hover`                               | `--_hover-bg-color`                                                                                                                                                                                                                   |
| normalize.css               | `--_page-bg-color`                                | removed, `html` reads `--ui-surface`                                                                                                                                                                                                  |
| Progress                    | `--_accent-color`                                 | `--_accent`                                                                                                                                                                                                                           |
| Radio                       | `--_input-size`                                   | `--_size`                                                                                                                                                                                                                             |
| Range                       | `--_thumb-bg`                                     | `--_accent`, which `--_thumb-bg-color` is derived from                                                                                                                                                                                |
| Range                       | `--_thumb-highlight-color`                        | `--_accent`, which `--_thumb-ripple-bg-color` is derived from                                                                                                                                                                         |
| Range                       | `--_thumb-highlight-size`                         | `--_thumb-ripple-size`                                                                                                                                                                                                                |
| Range                       | `--_track-color`, `--_track-fill-color`           | `--_track-base-bg-color` and `--_accent`, which `--_track-bg-color` and `--_track-fill-bg-color` are derived from                                                                                                                     |
| Range                       | `--_track-fill`                                   | removed as an override, `--_track-fill-fraction` is animated from the thumb position                                                                                                                                                  |
| Range                       | `--_track-height`                                 | `--_track-block-size`                                                                                                                                                                                                                 |
| Switch                      | `--_accent-color`                                 | `--_accent`                                                                                                                                                                                                                           |
| Switch                      | `--_transition-time`                              | `--_motion` (or `--ui-duration` in a theme), which `--_duration` is derived from                                                                                                                                                      |
| Switch                      | `--_transition-tf`                                | `--_ease`                                                                                                                                                                                                                             |
| Switch                      | `--_track-height`, `--_track-width`               | `--_track-block-size`, `--_track-inline-size`                                                                                                                                                                                         |
| Switch                      | `--_accent-contrast`                              | `--_on-accent`                                                                                                                                                                                                                        |
| Switch                      | `--_dot-bg-color`                                 | `--_thumb-bg-color`                                                                                                                                                                                                                   |
| Switch                      | `--_dot-inset`                                    | `--_thumb-inset`, one length computed from `--_thumb-size` and `--_track-block-size`: set those instead, the old `inset` shorthand doesn't carry over                                                                                 |
| Switch                      | `--_dot-outline-size`                             | `--_thumb-outline-width`                                                                                                                                                                                                              |
| Switch                      | `--_dot-size`                                     | `--_thumb-size`                                                                                                                                                                                                                       |
| Table                       | `--_table-border-radius`                          | `--_radius`                                                                                                                                                                                                                           |
| TextField, Textarea, Select | `--_accent-color`                                 | `--_accent`                                                                                                                                                                                                                           |
| TextField, Textarea, Select | `--_height`                                       | `--_size`                                                                                                                                                                                                                             |
| TextField, Textarea, Select | `--_label-color`                                  | removed as an override, `--_affix-text-color` reads `--ui-text` and the invalid state sets it                                                                                                                                         |
| TextField, Textarea, Select | `--_end-text-color`                               | `--ui-field-helper-text-color`, which `--_helper-text-color` is derived from                                                                                                                                                          |
| ToggleButton                | `--_button-bg-color`                              | `--_selected-bg-color` for the checked button; the hover and selected states set `--_bg-color`                                                                                                                                        |
| ToggleButton                | `--_svg-size`                                     | `--_icon-size` (direct child `svg`s only)                                                                                                                                                                                             |
| ToggleGroup                 | `--_border-radius`                                | `--_radius`                                                                                                                                                                                                                           |
| Tooltip                     | `--_tooltip-bg`, `--_tooltip-color`               | `--_bg-color`, `--_text-color`                                                                                                                                                                                                        |
| Tooltip                     | `--_tooltip-offset`                               | `--_offset`                                                                                                                                                                                                                           |

`--ui-info` uses hue 240, the same blue as the `.ui-info` palette, so info badges and callouts match. If you relied on the old cyan-ish blue (hue 210), set `--ui-info` in your theme.

Dark mode shadows are darker: every shadow token (`--ui-shadow-elevated`, `--ui-shadow-overlay`, `--ui-shadow-scroll`, `--ui-shadow-selected`) builds its layers from `--ui-shadow-source`, `light-dark(oklch(0.268 0.003 265 / 1%), oklch(0.11 0.01 259 / 20%))`, so it darkens under `.ui-dark`, also on a part of the page, and the OS dark preference. 5.x cards picked a lighter and a darker Open Props shadow per scheme (`--_shadow-light` and `--_shadow-dark`, in the table above); now one `--ui-shadow-elevated` serves both schemes, so set `--ui-shadow-source` to change the color in each scheme, or `--ui-shadow-elevated` to replace the shadow:

```css
@layer theme.custom {
  :where(html, .ui-scope, .ui-contrast-more) {
    --ui-shadow-source: light-dark(
      oklch(0.28 0.055 290 / 2%),
      oklch(0 0 0 / 30%)
    );
    --ui-shadow-elevated: 0 0.125rem 0.25rem oklch(0 0 0 / 0.075);
  }
}
```

The Open Props bundle no longer sets the dark values of `--shadow-color` and `--shadow-strength`. If your own CSS reads `--shadow-1` to `--shadow-6` and should darken in dark mode, set those two yourself under `.ui-dark` and the OS dark preference. The bundle no longer contains Open Props' `@custom-media` definitions (`--OSdark`, `--md-n-above` and so on); import `open-props/media` if your PostCSS setup used them.

Components read global tokens, not palette steps or Open Props values, and the global tokens are computed on `html`. Overriding a step such as `--ui-gray-4` or an Open Props value such as `--size-3` on a part of the page no longer changes the components there. Override the global token, or add `.ui-scope` so the part derives its global tokens again from its own palette:

```diff
- .sidebar { --gray-4: oklch(0.928 0.006 265); }
+ .sidebar { --ui-surface-filled: oklch(0.928 0.006 265); }
```

`--ui-control-size-large` is `3rem` (48px) instead of 46px, so large buttons, fields, toggles and selects grow by 2px. Set `--ui-control-size-large: calc(2.875rem * var(--ui-density))` to keep the old height.

## Accordion

`.ui-card` is no longer needed on `.ui-accordion`, and Astro and Vue no longer render it. `card.css` styles the accordion itself. Style accordions with `.ui-accordion`.

```diff
- <details class="ui-accordion ui-card">
+ <details class="ui-accordion">
```

Only the `svg` with `.ui-marker` is the marker. Add `.ui-marker` to the chevron to keep it rotating, or add `.ui-marker-animation-flip` or `.ui-marker-animation-turn` to `details` for another animation (`markerAnimation` in Astro and Vue). Other icons in the `summary` no longer rotate.

```diff
  <details class="ui-accordion">
    <summary>
-     Title <svg>…</svg>
+     Title <svg class="ui-marker">…</svg>
    </summary>
```

In Astro and Vue the regions are parts instead of slots. The root no longer wraps its children in `.ui-content`, so put them in `AccordionContent`.

```diff
  <Accordion>
-   <Fragment slot="summary">Title</Fragment>
-   <p>Text</p>
-   <Button slot="actions">Agree</Button>
+   <AccordionSummary>Title</AccordionSummary>
+   <AccordionContent><p>Text</p></AccordionContent>
+   <AccordionActions><Button>Agree</Button></AccordionActions>
  </Accordion>
```

`types.ts` no longer exports a `Slots` type.

`AccordionSummary` renders a chevron marker by default. If you put your own chevron in the summary, you get two: move it to the `marker` slot on `AccordionSummary` and give it `.ui-marker` (in Vue, `<template #marker>`).

```diff
- <AccordionSummary>Title <svg>…</svg></AccordionSummary>
+ <AccordionSummary>
+   Title
+   <svg slot="marker" class="ui-marker">…</svg>
+ </AccordionSummary>
```

An accordion without a variant has the page surface with padding and no border, like a `Card` (`plain`, the new default), and a group card without a variant pads its accordions too. `variant` no longer accepts `"default"`. For the previous look, with no surface or inline padding, use `variant="transparent"` (`.ui-transparent`).

```diff
- <Accordion>
+ <Accordion variant="transparent">
```

```diff
- <details class="ui-accordion ui-card">
+ <details class="ui-accordion ui-transparent">
```

In Astro and Vue the content no longer has `role="region"` and `aria-labelledby`, and the `summary` no longer has `aria-controls`. `details` and `summary` announce the disclosure on their own. Add the attributes yourself only where the content should be a named region.

## Anchor

`Anchor` with `trigger="hover"` no longer wraps the trigger in a `<span interestfor>`, and `trigger` is gone. Give `AnchorContent` `popover="hint"` and an `id` (the types require the `id` with `popover`), and add `interestfor` with that id to the trigger, like `Tooltip`. The `id` is no longer generated.

```diff
- <Anchor trigger="hover">
-   <a href="/repo">opui</a>
-   <Card slot="anchored">…</Card>
+ <Anchor>
+   <a href="/repo" interestfor="repo-card">opui</a>
+   <AnchorContent id="repo-card" popover="hint"><Card>…</Card></AnchorContent>
  </Anchor>
```

In Astro and Vue the floating content goes in `AnchorContent` instead of the `anchored` slot.

```diff
  <Anchor>
    <Button>Profile</Button>
-   <Card slot="anchored">…</Card>
+   <AnchorContent><Card>…</Card></AnchorContent>
  </Anchor>
```

`types.ts` no longer exports a `Slots` type.

`alignment` is `positionArea`, named after the CSS `position-area` value it takes.

```diff
- <Anchor alignment="inline-end">
+ <Anchor positionArea="inline-end">
```

`Anchor` and `AnchorContent` render a `div` instead of a `span`. In a paragraph, a button or a label, which only hold inline content, pass `as="span"` to both, and keep the floating content inline: a card there ends the paragraph.

```diff
  <p>
    Menus open in the
-   <Anchor>
+   <Anchor as="span">
      <a href="/glossary/top-layer" interestfor="top-layer">top layer</a>
-     <AnchorContent id="top-layer" popover="hint">…</AnchorContent>
+     <AnchorContent as="span" id="top-layer" popover="hint">…</AnchorContent>
    </Anchor>
  </p>
```

The floating content is `.ui-floating` instead of `.ui-anchor-floating`, also inside `Badge` and `Tooltip`. An `AnchorContent` without `popover` always shows, so leave `trigger` out instead of `trigger="always"`.

```diff
- <Anchor trigger="always">
+ <Anchor>
```

```diff
- <span class="ui-anchor-floating">
+ <span class="ui-floating">
```

## Avatar

`alt` is `label`, the name of the person or thing. With `src` it is still the `alt` of the image. Without `src`, the letters or icon sit in a `<span aria-hidden="true">` and `label` is visually hidden text after them, so select `.ui-avatar svg` where a selector matched a direct child. Leave `label` out when the name is shown next to the avatar: the avatar is then decorative, with `alt=""` on the image.

```diff
- <Avatar alt="Kinga Headstock" src="/kinga.jpg" />
+ <Avatar label="Kinga Headstock" src="/kinga.jpg" />
- <Avatar aria-label="Kinga Headstock" role="img">KH</Avatar>
+ <Avatar label="Kinga Headstock">KH</Avatar>
- <Avatar as="button"><span aria-label="Kinga Headstock" role="img">KH</span></Avatar>
+ <Avatar as="button" label="Kinga Headstock">KH</Avatar>
```

The content is hidden from assistive technology, so a name inside it is no longer read: move it to `label`. A link or button avatar needs `label`, `aria-label` or `aria-labelledby` (types in Astro, React, Solid and Svelte, and a warning in development).

A button avatar needs `as="button"`, and `disabled` only goes with it or with `href` (types).

`Avatar` with `as="button"` renders `type="button"` by default in Astro and Vue, so it no longer submits a form. Pass `type="submit"` if it should.

Text uses `--ui-on-primary`, and sizes follow `--ui-control-size` and `--ui-control-size-*`.

`isGroup` is removed. Wrap the avatars in `AvatarGroup`, which renders `.ui-avatar-group` with `role="group"` and overlaps the avatars by `--ui-space-2` (8px) instead of 16px. It doesn't take `src`, `size` or `variant`.

```diff
- <Avatar aria-label="Team" isGroup>
+ <AvatarGroup aria-label="Team">
    <Avatar label="Kinga Headstock" src="/kinga.jpg" />
- </Avatar>
+ </AvatarGroup>
```

`variant` is `shape`, since it picks the shape. The classes are unchanged.

```diff
- <Avatar variant="rounded">
+ <Avatar shape="rounded">
```

## Badge

`.ui-anchor` is no longer needed on `.ui-badge`, and the components no longer render it. `badge.css` positions the badge itself, without `anchor.css`.

```diff
- <span class="ui-anchor ui-badge">
+ <span class="ui-badge">
```

Text uses `--ui-on-primary`.

`alignment` is `corner`. The classes are unchanged.

```diff
- <Badge alignment="end-end">
+ <Badge corner="end-end">
```

The indicator is `.ui-indicator` instead of `.ui-badge-indicator`. For a count with words for screen readers, put the whole sentence in a `.ui-sr-only` element and hide the short visible text, so a translation can put the number wherever its language needs it:

```diff
- <span class="ui-anchor-floating">
-   <span class="ui-badge-indicator">5</span>
+ <span class="ui-floating">
+   <span class="ui-indicator">
+     <span aria-hidden="true">5</span>
+     <span class="ui-sr-only">5 unread messages</span>
+   </span>
  </span>
```

`label` is a `string`. Pass a number as a string (`label="5"`). A `dot` badge requires `label`, the text screen readers get.

## Button

`.ui-icon-only` is removed. A `Button` whose only child is an `svg` is square, so drop the class.

```diff
- <button class="ui-button ui-icon-only" aria-label="Edit">
+ <button class="ui-button" aria-label="Edit">
```

Icon styles only apply to a direct child `svg`. An icon nested in another element is no longer sized, so move it out. Button padding changed too: `x-small` is `1ex`, `small` `1.25ex` and `large` `2.5ex` (was `0.5ex`, `0.75ex` and `4ex`). Override `--_padding-inline` to restore the old values.

```diff
- <button class="ui-button"><span><svg>…</svg></span> Save</button>
+ <button class="ui-button"><svg>…</svg><span class="ui-text">Save</span></button>
```

Wrap the label in `<span class="ui-text">` when a `Button` has an icon. CSS can't see text nodes, so `<button class="ui-button"><svg>…</svg>Save</button>` has an `svg` as its only element and is styled as icon-only (square, no inline padding).

```diff
- <button class="ui-button"><svg>…</svg>Save</button>
+ <button class="ui-button"><svg>…</svg><span class="ui-text">Save</span></button>
```

In Astro and Vue, `Button` no longer adds `.ui-disabled` to a disabled `<button>`. It sets `disabled`, and `aria-disabled="true"` on links. Target `:disabled` (or `[aria-disabled="true"]` for links) in your own styles.

```diff
- .ui-button.ui-disabled { /* override */ }
+ .ui-button:disabled { /* override */ }
```

In Astro and Vue, `Button` renders `type="button"` by default, so it no longer submits a form. Pass `type="submit"` for submit buttons.

```diff
- <Button>Save</Button>
+ <Button type="submit">Save</Button>
```

Colors changed: critical buttons keep light text on their fill, tonal primary and critical buttons use dark text on a light container in light mode and light text on a dark container in dark mode, and text and outlined buttons use a lighter accent for text in dark mode.

`Button` takes link attributes only with `href` (types).

A disabled link has no `href`. The components drop it for you. In HTML, remove `href` from links with `aria-disabled="true"`, because the CSS doesn't block clicks on them. The same goes for `Chip` links.

```diff
- <a href="/x" class="ui-button" aria-disabled="true">…</a>
+ <a class="ui-button" aria-disabled="true">…</a>
```

## Callout

In Astro and Vue the regions are parts instead of slots. The root no longer renders the severity icon or wraps its children in `.ui-content`: add `CalloutIcon` and `CalloutContent`. The `title` slot (a fixed `h3`) is gone: write the title as a plain heading first in `CalloutContent`. A custom icon is an `svg` placed first in `Callout` instead of the `icon` slot.

```diff
- <Callout severity="info">
-   <Fragment slot="title">Heads up</Fragment>
-   Text
- </Callout>
+ <Callout severity="info">
+   <CalloutIcon />
+   <CalloutContent>
+     <h3>Heads up</h3>
+     Text
+   </CalloutContent>
+ </Callout>
```

The `Slots` type in `types.ts` drops `icon` and `title`, and has `closeIcon` for the close button's icon.

The root is a `<div>` instead of an `<article>`, and in Astro and Vue it no longer has `role="note"`, so screen readers read the callout as part of the content around it. Pass `role="note"` to keep the old announcement, and select `.ui-callout` where a selector or a test matched the `article`. The CSS still styles an `<article class="ui-callout">`, so HTML can stay as it is.

```diff
- <Callout>…</Callout>
+ <Callout role="note">…</Callout>
- article.ui-callout { … }
+ .ui-callout { … }
```

## Card

Tonal and elevated cards have a border in the page background color, so they stay visible on tonal surfaces. Actions stick to the bottom of stretched cards and wrap.

In Astro and Vue the regions are parts instead of slots. `actionsAlign` is `align` on `CardActions`.

```diff
- <Card actionsAlign="end">
-   <h3 slot="header">Title</h3>
-   <p slot="content">Text</p>
-   <Button slot="actions">Open</Button>
- </Card>
+ <Card>
+   <CardHeader><h3>Title</h3></CardHeader>
+   <CardContent><p>Text</p></CardContent>
+   <CardActions><Button>Open</Button></CardActions>
+ </Card>
```

Actions sit at the end, like in `Dialog`, `Accordion` and `Drawer`. Drop `.ui-align-end` from `.ui-actions` in a card, and add `.ui-align-start` (`align="start"` on `CardActions`) to keep actions lined up with the content.

```diff
- <div class="ui-actions">
+ <div class="ui-actions ui-align-start">
```

`types.ts` no longer exports a `Slots` type.

The text card is the transparent card, so `.ui-text` only names a text part.

```diff
- <Card variant="text">
+ <Card variant="transparent">
```

```diff
- <div class="ui-card ui-text">
+ <div class="ui-card ui-transparent">
```

## Checkbox

Internal variables are private. `--_ripple-size` and `--_size` are the inputs to override: set `--_size` through `style`, and `--_ripple-size` on the `<input>` with a class or CSS, since the input declares it:

| v5                   | v6                                                                              |
| -------------------- | ------------------------------------------------------------------------------- |
| `--isLTR`, `--isRTL` | removed, the halo centers itself                                                |
| `--highlight-size`   | `--_ripple-size`                                                                |
| `--thumb-scale`      | removed as an override, `--_ripple-scale` is set by the hover and active states |
| `--_input-size`      | `--_size`                                                                       |

The root selector is wrapped in `:where()`, like other components, so your own selectors win more easily. The input lines up with the first line of the label. In dark mode the marker stays light on a darkened fill.

Without a visible label the checkbox aligns to the middle, so it centers in table cells. Give it a hidden label (`hideLabel`, or `.ui-sr-only` in HTML). Astro and Vue no longer render an empty `.ui-label` without a default slot, and warn in dev when there's no accessible name.

`aria-invalid="true"` on the `<input>` replaces `data-invalid` on `.ui-checkbox`.

In Astro, `type` is no longer a typed prop. Remove it, the component sets it.

In Astro and Vue, `style` goes to the root `<label>` instead of the `<input>`, like `class`. Set `--_` properties through `style`, and style the input itself with a class or CSS.

Deep type imports from `opui-css/components/*` are renamed, see [Package and imports](#package-and-imports).

In Vue, the component is generic over the ref its `v-model` binds, see [Package and imports](#package-and-imports).

`stack` (`.ui-stack`) is `orientation="vertical"` (`.ui-vertical`).

```diff
- <Checkbox stack>Label</Checkbox>
+ <Checkbox orientation="vertical">Label</Checkbox>
```

## Chip

The hover and press ripple is removed. Delete any `--ripple` overrides.

`Chip` with `as="button"` renders `type="button"` by default in Astro and Vue. Pass `type="submit"` if it should submit a form.

Chips use `--ui-radius` (8px) instead of Open Props `--radius-2` (5px), small chips are `--ui-chip-size-small` (28px) instead of 24px, and labels truncate with an ellipsis unless the chip is `multiline`.

A button chip needs `as="button"` and a link chip needs `href` (types). `disabled` works on both: a link chip renders `aria-disabled="true"`. The same applies to `Avatar`, and `Button` takes link attributes only with `href`.

```diff
- <Chip disabled label="Archived" />
+ <Chip as="button" disabled label="Archived" />
```

In Astro and Vue, a tonal `Chip` no longer renders `.ui-tonal`. Target `.ui-chip:not(.ui-outlined)` in your CSS instead. In HTML the class adds nothing and can go.

```diff
- .ui-chip.ui-tonal { --_bg-color: var(--surface-tonal); }
+ .ui-chip:not(.ui-outlined) { --_bg-color: var(--ui-surface-tonal); }
```

The default slot is gone. Pass the text as `label`, or rich content in the `label` slot.

```diff
- <Chip><span class="ui-text">Open now</span></Chip>
+ <Chip label="Open now" />
```

## Classic select

`ClassicSelect` is removed. Use a `Field` with your `<select>` inside, as in [Select](#select), with the same `label`, `endText`, `size` and `variant`. Browsers without customizable select show the native picker.

```diff
- <ClassicSelect label="Fruit" items={items} />
+ <Field for="fruit" label="Fruit">
+   <select id="fruit">
+     <SelectButton />
+     <option value="apple">Apple</option>
+   </select>
+ </Field>
```

In HTML, add `<button><selectedcontent></selectedcontent></button>` inside the `<select>`, before the options.

## Control group

`ButtonGroup` is `ControlGroup`, and `.ui-button-group` is `.ui-control-group`. `button-group.css` is `control-group.css`.

```diff
- <ButtonGroup variant="outlined">
+ <ControlGroup variant="outlined">
```

```diff
- <div role="group" class="ui-button-group">
+ <div role="group" class="ui-control-group">
```

Variants apply to the whole group. Move a variant from a button inside a group to the group.

```diff
- <div role="group" class="ui-button-group">
-   <button class="ui-button ui-outlined">One</button>
+ <div role="group" class="ui-control-group ui-outlined">
+   <button class="ui-button">One</button>
```

The buttons keep their own borders and the group joins their edges, so a text field, select, number field or textarea can join them too. Groups wrap onto more rows when they don't fit, instead of overflowing. Use `overflow="scroll"` (`.ui-overflow-scroll`) or `overflow="shrink"` (`.ui-overflow-shrink`) to keep them on one row. Small buttons are `--ui-button-size-small` (32px) instead of 30px.

The group styles its direct child `.ui-button`s instead of every `button`, so `Button` links get the group styles and a `Menu` in a split button keeps its own. A plain `<button>` without `.ui-button` gets no group styles, so add the class.

```diff
  <div role="group" class="ui-control-group">
-   <button>One</button>
+   <button class="ui-button">One</button>
```

## Description list

In Vue, the description part is exported as `DescriptionListDescription` instead of `Description`, like Astro.

```diff
- import { Description } from "opui-css/vue"
+ import { DescriptionListDescription } from "opui-css/vue"
```

In Astro, import the parts by their flat names. The `DescriptionList.Item`, `DescriptionList.Term` and `DescriptionList.Description` aliases are gone.

```diff
- <DescriptionList.Item>
+ <DescriptionListItem>
```

The part files are renamed to `DescriptionListDescription.*`, `DescriptionListItem.*` and `DescriptionListTerm.*`. Only the Vue `Description` export is renamed (above); the Astro entry now also exports the parts by their flat names. Update deep `opui-css/components/*` imports.

```diff
- import Item from "opui-css/components/DescriptionList/Item.astro"
+ import DescriptionListItem from "opui-css/components/DescriptionList/DescriptionListItem.astro"
```

`.ui-term` is gone, and the parts no longer render `.ui-term` or `.ui-description`. Drop the classes from `dt` and `dd`, and select `dt` and `dd` in your own CSS.

```diff
- <dt class="ui-term">Name</dt>
- <dd class="ui-description">Scott</dd>
+ <dt>Name</dt>
+ <dd>Scott</dd>
```

`leader` sets the style of the leader, the line between a term and its description, `"solid"` or `"dotted"`, and the list draws none without it. In Astro and Vue, `bordered` is `leader="solid"` and `bordered="dotted"` is `leader="dotted"`.

```diff
- <DescriptionList bordered>
+ <DescriptionList leader="solid">
```

```diff
- <DescriptionList bordered="dotted">
+ <DescriptionList leader="dotted">
```

In HTML, `.ui-bordered` is `.ui-leader-solid`, and `.ui-bordered.ui-dotted` is `.ui-leader-dotted`. `.ui-dotted` is gone.

```diff
- <dl class="ui-description-list ui-bordered ui-dotted">
+ <dl class="ui-description-list ui-leader-dotted">
```

The items are plain `div`s without `.ui-item`.

```diff
  <dl class="ui-description-list ui-leader-dotted">
-   <div class="ui-item">
+   <div>
```

Deep type imports from `opui-css/components/*` are renamed, see [Package and imports](#package-and-imports).

## Dialog

`.ui-card` is no longer needed on `.ui-dialog`, and the components no longer render it. `card.css` styles the dialog itself. Style dialogs with `.ui-dialog`.

```diff
- <dialog class="ui-dialog ui-card ui-elevated">
+ <dialog class="ui-dialog ui-elevated">
```

Dialogs have a maximum height. The header and footer stay in place and the content scrolls. Dialogs also get a border in the page background color.

In Astro and Vue the regions are parts instead of slots, like `Drawer`: `DialogHeader`, `DialogTitle`, `DialogContent` and `DialogFooter` (`align` on `DialogFooter` replaces `actionsAlign`). `aria-labelledby` points at the `DialogTitle` unless you pass `aria-label` or `aria-labelledby`, so a dialog without a `DialogTitle` needs `aria-label`.

```diff
- <Dialog actionsAlign="end">
-   <h2 slot="header">Title</h2>
-   <p slot="content">Text</p>
-   <Button slot="actions">Close</Button>
- </Dialog>
+ <Dialog>
+   <DialogHeader><DialogTitle>Title</DialogTitle></DialogHeader>
+   <DialogContent><p>Text</p></DialogContent>
+   <DialogFooter><Button>Close</Button></DialogFooter>
+ </Dialog>
```

In HTML the header is a `div.ui-header` row instead of an `hgroup`, and `.ui-footer` replaces `.ui-actions` at the end. Point `aria-labelledby` at the title heading. It needs no `.ui-h4`, since the dialog sizes it with `--_title-font-size` (`--ui-font-size-h4`). End alignment is the default, so `.ui-align-end` can go.

```diff
- <hgroup>
-   <h2 class="ui-h4" id="dialog-title">Title</h2>
- </hgroup>
+ <div class="ui-header">
+   <h2 id="dialog-title">Title</h2>
+ </div>
  <div class="ui-content">…</div>
- <div class="ui-actions ui-align-end">…</div>
+ <div class="ui-footer">…</div>
```

The footer holds buttons, text or anything else. Wrap the buttons in `.ui-actions` to keep them together at the end when other content comes first.

`types.ts` no longer exports a `Slots` type.

The page scroll lock behind a modal dialog moved to `css/utils.css`. If you import single files, import `utils.css` too.

A dialog takes only `.ui-elevated` from `card.css`. `.ui-tonal`, `.ui-outlined` and `.ui-text`, which a 5.x dialog took through `.ui-card`, no longer change it.

## Divider

A divider that is a direct child of a card has no margin, since the card's gap spaces it.

The variant classes drop the `border-` prefix.

```diff
- <hr class="ui-divider ui-border-tonal" />
+ <hr class="ui-divider ui-tonal" />
```

`.ui-border-filled` and `.ui-border-primary` are `.ui-filled` and `.ui-primary`.

The primary line is a color, not a variant.

```diff
- <Divider variant="primary" />
+ <Divider color="primary" />
```

## Drawer

The backdrop dims and blurs like `Dialog`, through `--ui-backdrop-bg-color` and `--ui-backdrop-blur`. `.ui-backdrop-transparent` still removes it. Header headings take the free space, so several header actions line up at the end.

In Astro and Vue the regions are parts instead of slots. `DrawerTitle` replaces the `DrawerHeader` `heading` prop, and `aria-labelledby` points at it. A drawer is named by `DrawerTitle` or `aria-label` (5.x set no name itself). `DrawerHeader` closes its drawer with `command="close"` (Invoker Commands) instead of a click handler, so older browsers need a polyfill. A `DrawerHeader` outside a `Drawer` no longer closes the nearest `<dialog>` on its own: set `commandfor` to the dialog's id. `DrawerHeader` renders its close button only with `closeButton`, like `DialogHeader`, so add `closeButton` to keep it. `closeLabel` or `commandfor` alone renders no button, and the types reject them without `closeButton`.

```diff
  <Drawer id="filters">
-   <DrawerHeader slot="header" heading="Filters" />
-   <Fragment slot="content">…</Fragment>
-   <DrawerFooter slot="footer">…</DrawerFooter>
+   <DrawerHeader closeButton>
+     <DrawerTitle>Filters</DrawerTitle>
+   </DrawerHeader>
+   <DrawerContent>…</DrawerContent>
+   <DrawerFooter>…</DrawerFooter>
  </Drawer>
```

The footer content sits at the end on every side, also in an `inline-end` drawer, and `align="start"` on `DrawerFooter` (`.ui-align-start`) moves it to the start. Wrap the buttons in `.ui-actions` to keep them together at the end when other content comes first.

The title is `--ui-font-size-h4`, like the `Dialog` title, instead of `--font-size-3` (1.25rem). `--_header-font-size` is `--_title-font-size`.

```diff
- .ui-drawer { --_header-font-size: 1.25rem; }
+ .ui-drawer { --_title-font-size: 1.25rem; }
```

A modal drawer locks page scrolling, like a modal `Dialog`, also without `.ui-scroll-lock`, except with a transparent backdrop on screens `31.25rem` and wider. In Astro and Vue `scrollLock` is off by default, so a drawer that `show()` opens no longer locks the page: set `scrollLock` on it to keep the lock. `id` is required, since the trigger's `commandfor` points at it.

```diff
- <Drawer>
+ <Drawer id="filters">
```

`types.ts` no longer exports a `Slots` type, and the Vue types no longer export `DrawerSlots` or `DrawerFooterSlots`.

In Astro and Vue, a drawer that opens from the inline start no longer renders `.ui-inline-start`. Target `.ui-drawer:not(.ui-block-end, .ui-block-start, .ui-inline-end)` in your CSS instead. In HTML the class adds nothing and can go.

```diff
- .ui-drawer.ui-inline-start { --_inline-size: 20rem; }
+ .ui-drawer:not(.ui-block-end, .ui-block-start, .ui-inline-end) { --_inline-size: 20rem; }
```

The header, content and footer rules, the backdrop and the closed state live in `card.css`, shared with `Dialog`. If you import single files, import `card.css` too. The footer spaces its items by `--ui-space-2`, like `Dialog`, instead of `--ui-space-4`.

```diff
- .ui-drawer { }
+ .ui-drawer { --_footer-gap: var(--ui-space-4); }
```

## Field group and fieldset

`FieldGroup` no longer sets `role="group"`. Inside a fieldset nothing changes. A `FieldGroup` without a fieldset can take `role` and `aria-label` itself. In HTML, drop `role="group"` from `.ui-field-group`.

```diff
  <fieldset class="ui-fieldset">
    <legend>Notifications</legend>
-   <div class="ui-field-group" role="group">…</div>
+   <div class="ui-field-group">…</div>
  </fieldset>
```

`Fieldset` with another element in `as` gets `role="group"`.

`FieldSet` is `Fieldset`, and `FieldDescription` renders `.ui-description` instead of `.ui-field-description`.

```diff
- <FieldSet>
+ <Fieldset>
```

```diff
- <p class="ui-field-description">There are no wrong answers.</p>
+ <p class="ui-description">There are no wrong answers.</p>
```

`data-invalid` on `.ui-fieldset` no longer colors the fields inside. Put `aria-invalid="true"` on each control (Astro and Vue: `error` on each `Checkbox`, `Radio` or `Switch`). The fieldset's own `.ui-end-text` (a direct child) turns red when a control inside has `aria-invalid="true"` or is `:user-invalid`. A checked invalid switch turns its track red, like Checkbox and Radio.

`FieldGroup` `direction` is `orientation`, like `ControlGroup`, `ToggleGroup` and `Carousel`. `.ui-row` and `.ui-column` are `.ui-horizontal` and `.ui-vertical`.

```diff
- <FieldGroup direction="row">
+ <FieldGroup orientation="horizontal">
```

```diff
- <div class="ui-field-group ui-row">
+ <div class="ui-field-group ui-horizontal">
```

`FieldGroup` no longer takes `name`. Set `name` on each field in the group, as on a native `<input>`. The HTML is the same.

```diff
- <FieldGroup name="plan">
-   <Radio value="basic">Basic</Radio>
-   <Radio value="gold">Gold</Radio>
+ <FieldGroup>
+   <Radio name="plan" value="basic">Basic</Radio>
+   <Radio name="plan" value="gold">Gold</Radio>
  </FieldGroup>
```

## Icon button

`IconButton` is removed. `Button` covers it: a button whose only child is an `svg` is square, `round` makes it a circle. The hover halo is gone: icon-only buttons get the button's hover background. The old default size (28px) is `size="x-small"`. The old `small` (20px) has no preset: use `x-small` with `--_size: 1.25rem`.

```diff
- <IconButton aria-label="Edit">
+ <Button round size="x-small" aria-label="Edit">
```

```diff
- <button class="ui-icon-button">
+ <button class="ui-button ui-round ui-x-small">
```

Icons are smaller than before. Set `--_icon-size: 1.5rem` to get the old 24px back. The icon color is the button's accent instead of the inherited text color.

`icon-button.css` is gone, so drop its import if you import single component files.

## List

`List` no longer takes `divided`. Use `bordered` (`.ui-bordered`).

```diff
- <List divided>
+ <List bordered>
```

Only direct `li`/`option` children (and options in a `[role="group"]`) are styled as rows, so nested lists inside a row stay normal lists. Headings and paragraphs in `.ui-text` have no margin. Dense rows keep the default inline padding, sizes follow `--ui-control-size`, and rich text links in a list read `--ui-primary-text`.

`variant="default"` (`.ui-default`, the page surface) is gone. On the page, `transparent` looks the same. The default look is named `filled`.

```diff
- <List variant="default" />
+ <List variant="transparent" />
```

```diff
- <ul class="ui-list ui-default">
+ <ul class="ui-list ui-transparent">
```

`.ui-end` only sizes an `svg` that is its direct child. An icon wrapped in another element inside `.ui-end` keeps its own size.

`.ui-start` and `.ui-end` are only styled as direct children of a row, or of the `a`, `button` or `label` directly in it. Move one that sits deeper, such as inside your own wrapper, up to that level.

```diff
  <li>
-   <div class="row-content"><span class="ui-start">…</span><span class="ui-text">Inbox</span></div>
+   <span class="ui-start">…</span><span class="ui-text">Inbox</span>
  </li>
```

Rows are no longer styled by `aria-selected="true"` on a `li`, `a`, `button` or `label`, where ARIA doesn't allow it. Mark the current row with `aria-current="page"`. Options (`option` and `[role="option"]`) keep the selected style.

```diff
- <a aria-selected="true" href="/inbox">
+ <a aria-current="page" href="/inbox">
```

`gutterless` (`.ui-gutterless`) is `flush` (`.ui-flush`).

```diff
- <List gutterless>
+ <List flush>
```

## List item

`as` only accepts `"a"` or `"button"` (types). A static item leaves `as` out and renders its content straight in the `<li>`.

`type` is `choice`, and it can't be combined with `as` or `href` (types). An item with `as="button"` takes the native button `type` instead.

```diff
- <ListItem type="checkbox">
+ <ListItem choice="checkbox">
```

`headline` is `label`, and the `text` slot is gone. Use the `label` and `description` props, or the slots of the same name for rich content (the snippet is Astro; in Vue, `<template #label>`).

```diff
- <ListItem headline="Inbox" description="3 new" />
+ <ListItem label="Inbox" description="3 new" />
```

```diff
- <Fragment slot="text">Checkbox 1</Fragment>
+ <Fragment slot="label">Checkbox 1</Fragment>
```

## Progress

The progress bar aligns to the middle of the line (was baseline). Give it an accessible name (`aria-label` or a `.ui-sr-only` label).

In Astro and Vue, `style` goes to the root `<div>` instead of the `<progress>`, like `class`. Set `--_` properties through `style`, and style the `<progress>` itself with a class or CSS.

`variant="default"` (`.ui-default`, the page surface) is gone. Use `tonal` (the default) or `filled`.

```diff
- <Progress variant="default" />
+ <Progress variant="tonal" />
```

```diff
- <div class="ui-progress ui-default">
+ <div class="ui-progress">
```

No variant matches the page-surface track. `tonal` is the closest; set `--_bg-color: var(--ui-surface)` on the progress for the old look.

In Astro and Vue, a tonal `Progress` no longer renders `.ui-tonal`. Target `.ui-progress:not(.ui-filled)` in your CSS instead. In HTML the class adds nothing and can go.

```diff
- .ui-progress.ui-tonal { --_bg-color: var(--surface-tonal); }
+ .ui-progress:not(.ui-filled) { --_bg-color: var(--ui-surface-tonal); }
```

## Radio

Internal variables are private. `--_ripple-size` and `--_size` are the inputs to override: set `--_size` through `style`, and `--_ripple-size` on the `<input>` with a class or CSS, since the input declares it:

| v5                   | v6                                                                              |
| -------------------- | ------------------------------------------------------------------------------- |
| `--isLTR`, `--isRTL` | removed, the halo centers itself                                                |
| `--highlight-size`   | `--_ripple-size`                                                                |
| `--thumb-scale`      | removed as an override, `--_ripple-scale` is set by the hover and active states |
| `--_input-size`      | `--_size`                                                                       |

Radios are `--ui-choice-size` (20px) like `Checkbox`, instead of 18px. The root selector is wrapped in `:where()`, the input lines up with the first line of the label, and the marker stays light on a darkened fill in dark mode.

Without a visible label the radio aligns to the middle. Give it a hidden label (`hideLabel`, or `.ui-sr-only` in HTML). Astro and Vue no longer render an empty `.ui-label` without a default slot.

`aria-invalid="true"` on the `<input>` replaces `data-invalid` on `.ui-radio`. For an invalid group, put it on every radio in the group.

In Astro, `type` and the native `size` are no longer typed props. Remove `type`, the component sets it.

In Astro and Vue, `style` goes to the root `<label>` instead of the `<input>`, like `class`. Set `--_` properties through `style`, and style the input itself with a class or CSS.

Deep type imports from `opui-css/components/*` are renamed, see [Package and imports](#package-and-imports).

In Vue, the component is generic over the ref its `v-model` binds, see [Package and imports](#package-and-imports).

`stack` (`.ui-stack`) is `orientation="vertical"` (`.ui-vertical`).

```diff
- <Radio stack>Label</Radio>
+ <Radio orientation="vertical">Label</Radio>
```

## Range

`Range` is gone from every framework. A range is a `Field` with your own `<input type="range">` in it, its `id` set to the required `for` (`htmlFor` in React), which the types enforce. `label`, `startText`, `endText` and `spread` are Field's props of the same name, and `id`, `name`, `list`, `min`, `max`, `step` and the value go on the input: bind it with your framework's own `value`, `bind:value` or `v-model`. Point the input's `aria-describedby` at `x-start-text` and `x-end-text` for `for="x"` when they have something to read, and keep it in step with an end text that comes and goes. Import `field.css` with `range.css`, or use `components.css`.

```diff
- <Range endText="Quieter after 22:00." label="Volume" max="11" v-model="volume" />
+ <Field endText="Quieter after 22:00." for="volume" label="Volume">
+   <input aria-describedby="volume-end-text" id="volume" max="11" type="range" v-model="volume" />
+ </Field>
```

In HTML, `.ui-range` is gone. The root is `<div class="ui-field">` with a `<label class="ui-label" for>` inside, the input sits directly in `.ui-field-container`, and `.ui-start-text` and `.ui-end-text` are the field's own, before and after the container. `range.css` styles `.ui-field:has(> .ui-field-container > input[type="range"])`, so target that instead of `.ui-range` in your CSS.

```diff
- <label class="ui-range">
-   <span class="ui-label">Volume</span>
-   <input type="range" />
- </label>
+ <div class="ui-field">
+   <label class="ui-label" for="volume">Volume</label>
+   <span class="ui-field-container">
+     <input id="volume" type="range" />
+   </span>
+ </div>
```

`options` is gone. For tick marks, write a `<datalist>` after the input, link it with `list` and hide it with `aria-hidden="true"`, so screen readers don't find an unnamed listbox next to the slider. The `label` of each option shows under its mark.

```diff
- <Range list="quality-ticks" options={ticks}>Quality</Range>
+ <Field for="quality" label="Quality">
+   <input id="quality" list="quality-ticks" max="2" type="range" />
+   <datalist aria-hidden="true" id="quality-ticks">
+     <option label="Low" value="0"></option>
+     <option label="Medium" value="1"></option>
+     <option label="High" value="2"></option>
+   </datalist>
+ </Field>
```

The value readout is gone, with `valueSuffix`, the `value` slot, `<output class="ui-value">` and `opui-css/css/js/range.js`. Show the value yourself: an `<output>` in the end text, updated on `input` in HTML and Astro or rendered from the value you bind. When the number alone doesn't say it, like with a unit or a word, set `aria-valuetext` on the input to match.

```diff
- <Range label="Opacity" valueSuffix="%" v-model="opacity" />
+ <Field for="opacity" label="Opacity">
+   <input :aria-valuetext="`${opacity}%`" id="opacity" type="range" v-model="opacity" />
+   <template #end-text><output for="opacity">{{ opacity }}%</output></template>
+ </Field>
```

`variant="default"` (`.ui-default`, the page surface) and `variant="tonal"` (`.ui-tonal`) are gone. The Field's `variant` takes `outlined` (the default) or `filled` (`.ui-filled`) for the track. No variant matches the page-surface track; set `--_track-base-bg-color: var(--ui-surface)` on the field for the old look.

```diff
- <Range label="Volume" variant="default" />
+ <Field for="volume" label="Volume"><input id="volume" type="range" /></Field>
```

`aria-invalid="true"` on the `<input type="range">` replaces `data-invalid` on `.ui-range`, and the invalid state uses `--ui-invalid`.

`--_track-fill` is gone. The track fill is a scroll-driven animation in CSS, so remove any code of yours that sets it.

With `spread`, the label and the range split the container into equal columns, and the fixed `25ch` minimum is gone.

## Select

Same as Text field: the root is `.ui-field` instead of `.ui-select`, and the box around the select `.ui-field-container` instead of `.ui-field`.

The picker is `--ui-surface-raised` with a `--ui-border-color` edge, like `Menu`, instead of `--ui-surface-filled` with the field border. Set `--_bg-color` on `.ui-field select::picker(select)` to keep the old fill, or `--ui-border-color-raised` in your theme to outline every raised surface at once.

`Select` is `Field`, which takes your `<select>` instead of rendering one, and a required `for` (`htmlFor` in React) with the select's `id`. Write the options in it after a `SelectButton`, instead of passing `items`, and move `name`, `required`, `disabled`, `multiple` and the bound value onto the select: bind it with your framework's own `value`, `bind:value` or `v-model`, and set `aria-invalid="true"` on it instead of `error`. Point its `aria-describedby` at the parts with something to read, as for Text field. `SelectItem` is gone. Attributes that aren't Field's props go to the root, `style` included.

```diff
- <Select label="Country" items={countries} v-model="country" />
+ <Field for="country" label="Country">
+   <select id="country" v-model="country">
+     <SelectButton />
+     <option v-for="item in countries" :key="item.value" :value="item.value">{{ item.label }}</option>
+   </select>
+ </Field>
```

In HTML, the select starts with `<button><selectedcontent></selectedcontent></button>`, the `SelectButton` part. Remove the `<div class="ui-list">` around the options and write them straight in the `<select>`. `.ui-dense` moves from that wrapper to the `.ui-field` root.

```diff
- <label class="ui-select">
-   <span class="ui-label">Fruit</span>
-   <span class="ui-field">
-     <select>
+ <div class="ui-field ui-dense">
+   <label class="ui-label" for="fruit">Fruit</label>
+   <span class="ui-field-container">
+     <select id="fruit">
        <button><selectedcontent></selectedcontent></button>
-       <div class="ui-list ui-dense">
-         <option>Apple</option>
-       </div>
+       <option>Apple</option>
      </select>
    </span>
- </label>
+ </div>
```

Same as Text field: the root is a `<div>` with a `<label for>` inside, instead of a `<label>`, the label alone names the select, and the start and end text, the affixes and the `top` and `bottom` parts describe it. A click on those parts no longer opens the select. Target `.ui-field` instead of `label.ui-select`, and in HTML give the select an `id` for the label's `for`.

With `spread`, label and field split the container into equal columns. Selects keep a `12ch` minimum width in table cells, and the arrow is a chevron instead of a triangle.

Same as Text field: `aria-invalid="true"` on the `<select>` replaces `data-invalid` on `.ui-select`.

`description` is `startText` (the `start-text` slot in Astro and Vue), like Text field.

The slots inside the field's border are `start` and `end` instead of `prefix` and `suffix`, and `top` and `bottom` instead of `header` and `footer`. In HTML, the classes are `.ui-start`, `.ui-end`, `.ui-top` and `.ui-bottom`.

```diff
- <span class="ui-prefix">€</span>
+ <span class="ui-start">€</span>
```

```diff
- <Select label="Price" items={items}><span slot="prefix">€</span></Select>
+ <Field for="price" label="Price"><select aria-describedby="price-start" id="price"><SelectButton /><option>EUR</option></select><span slot="start">€</span></Field>
```

In Vue, use `<template #start>€</template>`.

## Switch

`Switch` takes `size="small"` instead of `small`.

```diff
- <Switch small>Notifications</Switch>
+ <Switch size="small">Notifications</Switch>
```

The switch lines up with the first line of its label, keeps a light marker in dark mode and uses `--ui-invalid` for the invalid state. Without a visible label it aligns to the middle, so give it a hidden label (`hideLabel`, or `.ui-sr-only` in HTML).

`aria-invalid="true"` on the `<input role="switch">` replaces `data-invalid` on `.ui-switch`.

In Astro, `type` and `role` are no longer typed props. Remove them, the component sets them.

In Astro and Vue, `style` goes to the root `<label>` instead of the `<input>`, like `class`. Set `--_` properties through `style`, and style the input itself with a class or CSS.

Deep type imports from `opui-css/components/*` are renamed, see [Package and imports](#package-and-imports).

In Vue, the component is generic over the ref its `v-model` binds, see [Package and imports](#package-and-imports).

`stack` (`.ui-stack`) is `orientation="vertical"` (`.ui-vertical`).

```diff
- <Switch stack>Label</Switch>
+ <Switch orientation="vertical">Label</Switch>
```

## Table

Dense cells have less block padding.

`variant` is `density`, since it sets the cell padding. The classes are unchanged.

```diff
- <Table variant="dense">
+ <Table density="dense">
```

In Astro, import the parts by their flat names, such as `TableHead`, `TableRow` and `TableCell`. The `Table.Head`-style aliases are gone.

```diff
- import { Table } from "opui-css/astro"
- <Table.Head>
+ import { Table, TableHead } from "opui-css/astro"
+ <TableHead>
```

The part files are renamed to `TableBody.*`, `TableCell.*`, `TableColumn.*`, `TableColumnGroup.*`, `TableHead.*`, `TableHeaderCell.*` and `TableRow.*`. The Vue exports are unchanged, and Astro adds the flat names above; update deep `opui-css/components/*` imports.

```diff
- import Head from "opui-css/components/Table/Head.astro"
+ import TableHead from "opui-css/components/Table/TableHead.astro"
```

`TableColumn` `width` takes a CSS length. A declaration string is no longer parsed and renders invalid CSS without a warning, so pass it as `style`.

```diff
- <TableColumn width="min-width: 10rem" />
+ <TableColumn style="min-width: 10rem" />
```

Deep type imports from `opui-css/components/*` are renamed, see [Package and imports](#package-and-imports).

## Tabs

In Vue, the component is generic over the ref its `v-model` binds, see [Package and imports](#package-and-imports).

In Astro, import the parts by their flat names: `TabsItem`, `TabsLabel` and `TabsPanel` replace `Tabs.Item`, `Tabs.Tab` and `Tabs.Panel`.

```diff
- <Tabs.Item>
+ <TabsItem>
```

Tabs look like segmented controls: the tabs sit on a rounded track and the selected tab is a raised pill. `--_accent-color` and `--_bg-color` are gone: use `--_selected-bg-color`, `--_selected-text-color`, `--_indicator-bg-color` and `--_track-bg-color`, or a `variant` (`filled`, `line`, `outlined`). The open panel has a `--ui-space-2` top margin, so remove any spacing you added above it.

```diff
- .ui-tabs { --_accent-color: var(--critical); }
+ .ui-tabs { --_selected-text-color: var(--ui-critical); }
```

`TabsItem` takes `id` and `TabsLabel` takes `for` (`htmlFor` in React) instead of `tabId`; when both are omitted the item still generates the id and hands it to its label.

Tabs are radios without tab roles. Remove `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-controls` and `aria-labelledby` from HTML tabs, and `panelId` (and `tabId` on the panel) from Astro and Vue. Tabs with panels take no role, since the root holds the panels and a radio group holds only radios; screen readers still announce each tab as one of the set. Styles that target `[role="tab"]` or `[role="tabpanel"]` need `.ui-label` and `.ui-panel`.

```diff
- <div class="ui-tabs" role="tablist">
-   <input type="radio" name="tabs" id="tab-1" class="ui-tab-input" aria-controls="panel-1" checked />
-   <label for="tab-1" class="ui-tab-label" role="tab">Profile</label>
-   <div id="panel-1" class="ui-tab-panel" role="tabpanel" aria-labelledby="tab-1">…</div>
+ <div class="ui-tabs">
+   <input type="radio" name="tabs" id="tab-1" class="ui-input" checked />
+   <label for="tab-1" class="ui-label">Profile</label>
+   <div class="ui-panel">…</div>
```

Tabs without panels are a radio group: put `role="radiogroup"` and an `aria-label` on `.ui-tabs`, or pass them to `Tabs`.

```diff
- <div class="ui-tabs" role="tablist">
+ <div class="ui-tabs" role="radiogroup" aria-label="Show in the feed">
```

The parts are `.ui-input`, `.ui-label` and `.ui-panel` instead of `.ui-tab-input`, `.ui-tab-label` and `.ui-tab-panel`, and `TabsTab` is `TabsLabel`.

```diff
- <input type="radio" name="tabs" id="tab-1" class="ui-tab-input" />
- <label for="tab-1" class="ui-tab-label">Profile</label>
- <div class="ui-tab-panel">…</div>
+ <input type="radio" name="tabs" id="tab-1" class="ui-input" />
+ <label for="tab-1" class="ui-label">Profile</label>
+ <div class="ui-panel">…</div>
```

```diff
- <TabsTab>Profile</TabsTab>
+ <TabsLabel>Profile</TabsLabel>
```

Tabs that don't fit stay on one row and scroll sideways instead of wrapping onto more rows. Tabs with panels are a scroll container that sizes to its container, so give them a width inside flex and grid layouts that size to their content. Tabs without panels size to their labels. Add `overflow="wrap"` (`.ui-overflow-wrap`) to wrap them as before.

```diff
- <Tabs>
+ <Tabs overflow="wrap">
```

`TabsItem` `open` is `checked`, the attribute it sets on the radio.

```diff
- <TabsItem open>
+ <TabsItem checked>
```

## Text field

The root is `.ui-field` instead of `.ui-text-field`, and the box around the input and the `top`, `start`, `end` and `bottom` parts is `.ui-field-container` instead of `.ui-field`. `Textarea` and `Select` share both classes, and the control inside picks the rest of the styles. In HTML, rename the wrapper first, then the root, so the old `.ui-field` doesn't end up on both. In your CSS, target one kind of field with `.ui-field:has(> .ui-field-container > input)`, `textarea` or `select`.

```diff
- <div class="ui-text-field">
+ <div class="ui-field">
    <label class="ui-label" for="name">Name</label>
-   <span class="ui-field">
+   <span class="ui-field-container">
      <input id="name" />
    </span>
  </div>
```

`TextField` is `Field`, which takes your `<input>` instead of rendering one, and a required `for` (`htmlFor` in React) with the input's `id`, which the types enforce. Move the input's attributes, `type`, `name`, `value`, `placeholder`, `required`, `disabled` and the rest, onto the input, bind it with your framework's own `value`, `bind:value` or `v-model`, and set `aria-invalid="true"` on it instead of `error`. Point its `aria-describedby` at the parts with something to read, in this order: `x-start-text`, `x-top`, `x-start`, `x-end`, `x-bottom` and `x-end-text` for `for="x"`. Leave out a part that only holds buttons, an output or hidden content, like a send button in `end`, and keep the list in step with parts that come and go, like an end text that only shows an error. `checkHtml` from `opui-css/check` finds the fields that don't follow this in a rendered page. `id` on the component is gone, and attributes that aren't its props go to the root, as in 5.x, so set `aria-describedby` and `aria-invalid` on the input, not the Field. Inside a `FieldGroup`, name the input yourself.

```diff
- <TextField endText="Use your work email." error label="Email" type="email" v-model="email" />
+ <Field endText="Use your work email." for="email" label="Email">
+   <input aria-describedby="email-end-text" aria-invalid="true" id="email" type="email" v-model="email" />
+ </Field>
```

`Field` takes a `size` prop instead of `small`, with `x-small`, `small` and `large`.

```diff
- <TextField small label="Name" />
+ <Field for="name" size="small" label="Name"><input id="name" /></Field>
```

The root is a `<div>` with a `<label for>` inside, instead of a `<label>` around the whole field, so the field can hold buttons. The label alone names the input. The start and end text, the `start` and `end` affixes and the `top` and `bottom` parts describe it through `aria-describedby`, read after the name, where the affixes used to join the name. A click on the start or end text, an affix or the `top` or `bottom` part no longer focuses the input, since only the label is a `<label>`. Target `.ui-field` instead of `label.ui-text-field` in your CSS, and give a field without `label` an `aria-label` or `aria-labelledby`. In HTML, the input needs an `id` for the label's `for`, and an affix or a hint an `id` for `aria-describedby`. Put `.ui-top` and `.ui-start` before the input, in the order they're drawn, so Tab reaches them there in every browser.

```diff
- <label class="ui-text-field">
-   <span class="ui-label">Price</span>
+ <div class="ui-field">
+   <label class="ui-label" for="price">Price</label>
    <span class="ui-field-container">
-     <input />
-     <span class="ui-start">€</span>
+     <span class="ui-start" id="price-start">€</span>
+     <input aria-describedby="price-start" id="price" />
    </span>
- </label>
+ </div>
```

```diff
- <TextField startText="Search the docs" />
+ <Field for="search" startText="Search the docs">
+   <input aria-describedby="search-start-text" aria-label="Search" id="search" />
+ </Field>
```

`description` is `startText` (the `start-text` slot in Astro and Vue), matching `endText`. `supportingText` (the `supporting-text` slot) is gone. Use `endText`.

```diff
- <TextField label="Name"><Fragment slot="supporting-text">Required</Fragment></TextField>
+ <Field endText="Required" for="name" label="Name">
+   <input aria-describedby="name-end-text" id="name" />
+ </Field>
```

With `spread`, label and field split the container into equal columns. Fields keep a `12ch` minimum width in table cells, the invalid state uses `--ui-invalid`, and the auto-suggest arrow is a chevron with a select's arrow size.

The boolean `filled` is gone. Use `variant="filled"` on `Field`. The class is still `.ui-filled`.

```diff
- <TextField filled label="Name" />
+ <Field for="name" variant="filled" label="Name"><input id="name" /></Field>
```

`data-invalid` on `.ui-text-field` no longer does anything. Put `aria-invalid="true"` on the `<input>`. Styles that targeted `[data-invalid]` should target `:has([aria-invalid="true"])`.

```diff
- <label class="ui-text-field" data-invalid> … <input>
+ <div class="ui-field"> … <input aria-invalid="true">
```

`text-field.css` is `field.css`, and `text-input.css` is gone, its styles are in `field.css` too. Replace both imports:

```diff
- @import "opui-css/css/components/text-field.css";
- @import "opui-css/css/components/text-input.css";
+ @import "opui-css/css/components/field.css";
```

The slots inside the field's border are `start` and `end` instead of `prefix` and `suffix`, and `top` and `bottom` instead of `header` and `footer`. In HTML, the classes are `.ui-start`, `.ui-end`, `.ui-top` and `.ui-bottom`.

```diff
- <span class="ui-prefix">€</span>
+ <span class="ui-start">€</span>
```

```diff
- <TextField label="Amount"><span slot="prefix">€</span><span slot="suffix">EUR</span></TextField>
+ <Field for="amount" label="Amount"><input aria-describedby="amount-start amount-end" id="amount" /><span slot="start">€</span><span slot="end">EUR</span></Field>
```

In Vue, use `<template #start>€</template>` and `<template #end>EUR</template>`.

`type="numeric"` is gone. Pass `inputmode="numeric" pattern="[0-9]*"`, the two attributes it set on the text input, or a `Field` with `StepButton` parts for an amount you count or step.

```diff
- <TextField label="Card number" type="numeric" />
+ <Field for="card" label="Card number">
+   <input id="card" inputmode="numeric" pattern="[0-9]*" />
+ </Field>
```

## Textarea

Same as Text field: the root is `.ui-field` instead of `.ui-textarea`, and the box around the textarea `.ui-field-container` instead of `.ui-field`.

Same as Text field: `Textarea` is `Field`, which takes your `<textarea>` instead of rendering one, and a required `for` (`htmlFor` in React) with its `id`. Move `name`, `required`, `disabled`, `maxlength` and the rest onto the textarea, write its value as its content or bind it with your framework's own `value`, `bind:value` or `v-model`, and set `aria-invalid="true"` on it instead of `error`. Point its `aria-describedby` at the parts with something to read, as for Text field: `x-start-text`, `x-top`, `x-start`, `x-end`, `x-bottom` and `x-end-text` for `for="x"`, in that order. `id` on the component is gone, and attributes that aren't its props go to the root, as in 5.x.

```diff
- <Textarea endText="Up to 160 characters." label="Bio" name="bio" value="Bassist." />
+ <Field endText="Up to 160 characters." for="bio" label="Bio">
+   <textarea aria-describedby="bio-end-text" id="bio" name="bio">Bassist.</textarea>
+ </Field>
```

`Field` takes a `size` prop instead of `small`.

```diff
- <Textarea small label="Message" />
+ <Field for="message" size="small" label="Message"><textarea id="message"></textarea></Field>
```

`description` is `startText` (the `start-text` slot), like Text field. `supportingText` (the `supporting-text` slot) is gone. Use `endText`.

Same as Text field: the root is a `<div>` with a `<label for>` inside, the label alone names the textarea, and the start and end text, the affixes and the `top` and `bottom` parts describe it. A click on those parts no longer focuses the textarea. Give a textarea without `label` an `aria-label` or `aria-labelledby`, target `.ui-field` instead of `label.ui-textarea`, and in HTML give the textarea an `id` for the label's `for`.

The minimum height is three lines plus padding at every size (small was a fixed 64px), or the lines in `rows` where the browser reads typed `attr()`. With `spread`, the fixed `30ch` minimum is gone and label and field split the container into equal columns. Textareas keep a `12ch` minimum width in table cells.

The boolean `filled` is gone. Use `variant="filled"` on `Field`. The class is still `.ui-filled`.

```diff
- <Textarea filled label="Name" />
+ <Field for="name" variant="filled" label="Name"><textarea id="name"></textarea></Field>
```

Same as Text field: `aria-invalid="true"` on the `<textarea>` replaces `data-invalid` on `.ui-textarea`.

The slots inside the field's border are `start` and `end` instead of `prefix` and `suffix`, and `top` and `bottom` instead of `header` and `footer`. In HTML, the classes are `.ui-start`, `.ui-end`, `.ui-top` and `.ui-bottom`.

```diff
- <span class="ui-prefix">€</span>
+ <span class="ui-start">€</span>
```

```diff
- <Textarea label="Bio"><span slot="footer">0 / 160</span></Textarea>
+ <Field for="bio" label="Bio"><textarea aria-describedby="bio-end-text" id="bio" maxlength="160"></textarea><CharacterCount slot="end-text" /></Field>
```

A count like `0 / 160` is a `CharacterCount` part in the end text. It counts against the textarea's `maxlength`. In Vue, use `<template #end-text><CharacterCount /></template>`.

## Toast

`Toast` is removed. `toast.css` and `css/js/toast.js` are gone, so drop their imports and the `initToastManager()` and `showToast()` calls. `Toaster` replaces it: give it an `id` and an `aria-label`, and point a button at it with `commandfor` and `command="--toast"` instead of `--show-toast`, with the message in `data-toast` and the severity in `data-toast-severity`. A toast has one message, so fold a title and a description into it. From a script, call `toast(message, { severity })` from `opui-css/elements/toaster.js` (or `opui-css/vue`) instead of `showToast({ title, description, severity })`.

```diff
- <Toast />
- <button commandfor="toast-manager" command="--show-toast" data-title="Saved" data-severity="success">Save</button>
+ <Toaster aria-label="Notifications" id="toaster" />
+ <button commandfor="toaster" command="--toast" data-toast="Saved" data-toast-severity="success">Save</button>
```

In HTML, replace the `<output id="toast-manager">` and its `<template>` with `<opui-toaster class="ui-toaster" role="region" aria-label="Notifications">`, holding an `<ol popover="manual">`, a `<div class="ui-sr-only" role="status">` and a `<div class="ui-sr-only" role="alert">`.

## Toggle button and toggle group

Text shrinks with the size like `Button`: `--ui-font-size-small` when small and `--ui-font-size-caption` when x-small. Groups wrap onto more rows when they don't fit; use `overflow="scroll"` or `overflow="shrink"` to keep them on one row.

`ToggleButton` in Astro and Vue no longer generates an input `id`. Pass `id` when something outside the component references the input.

In Astro and Vue, `style` on a `ToggleButton` goes to the root `<label>` instead of the `<input>`, like `class`. Set `--_` properties through `style`, and style the input itself with a class or CSS.

`ToggleGroup` no longer exports the unused `ToggleContext` type.

In Vue, `ToggleButton` and `ToggleGroup` are generic over the ref their `v-model` binds, see [Package and imports](#package-and-imports).

`ToggleButton` no longer supports `.ui-disabled`, and Astro and Vue no longer add it. Set `disabled` on the input, the toggle is styled through `:has(input:disabled)`.

```diff
- <label class="ui-toggle-button ui-disabled"><input type="checkbox" />Bold</label>
+ <label class="ui-toggle-button"><input type="checkbox" disabled />Bold</label>
```

`ToggleGroup` `size="default"` is now `size="medium"`, like every sized component.

```diff
- <ToggleGroup size="default">
+ <ToggleGroup size="medium">
```

`ToggleGroup` `selection` is `multiple`, and a group is single-select by default. Add `multiple` where the group was multi-select, which was the default, and drop `selection="single"`.

```diff
- <ToggleGroup>
+ <ToggleGroup multiple>
- <ToggleGroup selection="single">
+ <ToggleGroup>
```

`ToggleButton` `value` no longer falls back to `label`. Pass `value` when the input needs one.

```diff
- <ToggleButton label="Bold" />
+ <ToggleButton label="Bold" value="bold" />
```

`ToggleButton` icon styles only apply to a direct child `svg`, sized with `--_icon-size`. An `svg` nested in another element is no longer sized, so move it out of its wrapper:

```diff
- <label class="ui-toggle-button"><input type="checkbox" /><span><svg>…</svg></span></label>
+ <label class="ui-toggle-button"><input type="checkbox" /><svg>…</svg></label>
```

`ToggleButton` `pressed` is `checked`, the attribute it sets on the input.

```diff
- <ToggleButton pressed value="bold">
+ <ToggleButton checked value="bold">
```

## Tooltip

`.ui-anchor` is no longer needed on `.ui-tooltip`, and the components no longer render it. `anchor.css` positions the tooltip itself.

```diff
- <span class="ui-anchor ui-tooltip">
+ <span class="ui-tooltip">
```

The floating content is `.ui-floating` instead of `.ui-anchor-floating`.

```diff
- <span class="ui-anchor-floating">
+ <span class="ui-floating">
```

`Tooltip` no longer wraps the trigger in a `<span interestfor>`. Give `TooltipContent` the `id` (required in the types) and add `interestfor` with that id to the trigger.

In Astro and Vue the text goes in `TooltipContent` instead of `label` or the `content` slot.

```diff
- <Tooltip label="Save your changes">
-   <Button>Save</Button>
+ <Tooltip>
+   <Button interestfor="save-tooltip">Save</Button>
+   <TooltipContent id="save-tooltip">Save your changes</TooltipContent>
  </Tooltip>
```

`types.ts` no longer exports a `Slots` type.

Tooltips use `--ui-surface-inverse` and `--ui-on-inverse`, and shift along the viewport edge instead of squeezing, with or without an arrow.

`alignment` is `positionArea`, and `.ui-with-arrow` is `.ui-arrow`, like the `arrow` prop.

```diff
- <Tooltip alignment="block-end">
+ <Tooltip positionArea="block-end">
```

```diff
- <span class="ui-anchor ui-tooltip ui-with-arrow">
+ <span class="ui-tooltip ui-arrow">
```

## Typography and rich text

`del`, `ins`, `abbr` and `dfn` are no longer severity scopes. `del` text reads `--ui-critical-text`, `ins` text `--ui-success-text` and the `abbr` and `dfn` underline `--ui-info`, and content inside them keeps the page palette. Wrap content that read a `--ui-palette-*` shade inside them in `.ui-critical`, `.ui-success` or `.ui-info`.

Rich text (`.ui-rich-text`) only styles headings without a class, like lists. Add a `.ui-h1`–`.ui-h6` class to a heading that has another class. Component parts such as the `Callout` title keep their own styles.

```diff
- <h2 class="intro">Title</h2>
+ <h2 class="intro ui-h2">Title</h2>
```

`--ui-font-size-h1` to `--ui-font-size-h4` grow over one shared viewport window, `--ui-fluid-min-inline-size` (20rem) to `--ui-fluid-max-inline-size` (48rem), with `progress()`. `--ui-font-size-h3` has a higher minimum (`--ui-font-size-500`), `--ui-font-size-h4` scales between `--ui-font-size-400` and `--ui-font-size-500` instead of a fixed size, and `--ui-font-size-h6` is `--ui-font-size-300`, so check pages that rely on the old heading sizes. Set the two window tokens to move the breakpoints, or pin a heading to a step.

Rich text styles live in a new `components.prose` layer, below `components.root`, so component styles inside rich text win over prose styles. If you declare the layer order yourself, add it:

```diff
- @layer openprops, theme, normalize, components.root, components.extended, utils;
+ @layer libraries, theme, normalize, components.prose, components.root, components.extended, components.compat, utils;
+ @layer theme.palette, theme.base, theme.custom, theme.severity;
```

Spacing changed, so rich text pages look a bit different:

- Spacing derives from one flow space (`1.25em` of the body text) and snaps to `--ui-rhythm-step`. Headings get more space above than below.
- Headings share one line height, `1em + 0.5rem` rounded to `--ui-rhythm-step`, in rich text and in the `.ui-h1`–`.ui-h6` classes. Heading group subtitles snap to `--ui-rhythm-step` too.
- Headings, `pre` and `small` scale with the inherited font size.
- List gutters are measured in `ch`, and bulleted and numbered list text starts at the same position.
- `sup` and `sub` are `0.75em` and no longer change the line height.
- Figure captions are muted and start-aligned under quotes, code blocks and tables.
