# Token spec pilot: Card, Dialog and Drawer, then every token

Branch `feat/token-spec-pilot`, from `feat/new-components-and-fixes` at `2a0a63bb9`. The question: should theme tokens come from a per-component spec instead of being written by hand in several places? The pilot moved the 34 theme tokens of Card, Dialog and Drawer to a spec (`bbd679561`) and recommended extending it. The catalog work that followed moves all 574 tokens into one catalog in `src/tokens/`. The public changes are the `tokens.json` format, `npx opui-css check` reading switch options from it, 61 reworded descriptions and eight renames of tokens that are new in 6.0 (section 6). A last round (section 14) gives the token files flat paths, leaves density to the page, caps the intent fills with a public primitive and registers the switches with `@property`.

## 1. Verdict

Extended to every token before 6.0. Every fact about a theme token has one home now, and every copy of it is generated or checked against that home:

- the name: derived from the naming fields in a component section, and written as the entry key and parsed in a global, primitive or scale section
- the description, kind, tier, type, fallback chain, switch options, contrast promise and size step: in the spec
- the declared value and the optional line: hand-written in `theme.css`, and checked against the spec both ways
- the fallback: written in the spec and in each CSS read, and checked equal
- the reads: in the stylesheets, found by one scanner

The pilot's stop condition, size suffixes and modes needing escape hatches on most entries, didn't come up. A size step is a naming field (45 tokens), a mode is a `switch` with its `options` (7), and 7 of 542 entries carry a per-entry override, each with its reason.

## 2. What landed

- **The reads module**: `packages/opui/bin/stylesheet.mjs`, with no dependencies, scans a stylesheet once into its `var()` and `style()` reads (the token, its fallback and fallback chain, the value a style query tests, the line), its declarations (property, value, line, and the scope: dark, more contrast, print, rtl and the `@supports not` conditions around it) and its comments. It replaces the scanners and declaration parsers in `build-tokens.mjs`, `check-css-vars.mjs`, the custom properties tables, the theme check in `npx opui-css check`, `package-source.js` and the unit tests, and `pnpm build-tokens` no longer needs PostCSS.
- **Naming**: `src/tokens/token-names.ts` derives a component token's name from its part, state, property, axis and size step (`tokenName`), parses any `--ui-*` or `--_*` name (`parseTokenName`) and gives a token its design token type (`tokenType`). Every name follows the written rules, with no exception list (section 6).
- **The catalog**: one spec module per `theme.css` section in `src/tokens/sections/`, 52 of them, under the fixed keys `src/tokens/sections.ts` lists, each with its default tier and its entries in `theme.css` order. `src/tokens/spec.ts` types them. `specTokens()` and `tokenCatalog()` in `src/tokens/catalog.ts` return every token with all its facts, `src/tokens/theme-css.ts` reads `theme.css`, and the modules in `src/tokens/checks/` hold the checks (section 3). The spec modules import nothing from `api.ts`, and `ComponentApi.tokens` is gone.
- **The build**: `buildTokens()` in `src/tokens/build.ts` is one pure function: the catalog, `theme.css` and the stylesheets in, the generated files and the problems out. `scripts/build-tokens.mjs` (`pnpm build-tokens`) writes `packages/opui/tokens.json`, `src/utils/theme-builder-tokens.json`, the name, type, promise, kind and fallback of each token for the Theme builder and the token export, and `src/component-api/local-defaults.json`, the default fallback chains of the `--_*` locals that the Local tokens tables and the skill references show. `pnpm check-tokens` fails on a problem or a stale file.
- **The template**: an optional or opt-in token, or a switch with a fallback, describes itself as `{ what, unset?, effect?, note? }`, which renders as "`what`. When unset, the value. `note`". Without `unset`, the fallback chain writes the value, each link in backticks, joined with ", then", and `effect` adds what that value does after a colon. `unset` says it in the entry's own words instead, which an opt-in or per-component token must, since it has no chain. The type refuses `unset` and `effect` together.
- **Deleted**: the pilot resolver `src/component-api/tokens.ts`, `src/utils/theme-token-descriptions.ts` (994 lines), `src/utils/theme-token-tiers.ts` (327), `src/utils/tokens-json.ts`, `src/utils/palette-steps.ts`, the promises table in `theme-token-promises.ts` and `OPTIONAL_GLOBALS` in `theme-tokens.ts`. Their importers read the catalog.

A Card entry:

```ts
{
  axis: "block",
  description: {
    note: "`0 var(--ui-card-padding)` spaces them like the other parts: ...",
    unset: "`--ui-space-2` on both sides",
    what: "Block padding of `Card` actions and of the `Dialog` footer, one value or the start and the end",
  },
  fallback: "var(--ui-space-2)",
  kind: "optional",
  part: "actions",
  property: "padding",
},
```

a Drawer one that chains to Dialog:

```ts
{ description: { what: "Shadow of `Drawer`" }, extends: "--ui-dialog-shadow", kind: "optional", property: "shadow" }
```

which derives `--ui-drawer-shadow`, the `theme.css` line `/* --ui-drawer-shadow: var(--ui-dialog-shadow); */`, the read `var(--ui-drawer-shadow, var(--ui-dialog-shadow, var(--ui-shadow-overlay)))` that `drawer.css` must use and the description "Shadow of `Drawer`. When unset, `--ui-dialog-shadow`, then `--ui-shadow-overlay`.", and a Button switch:

```ts
{
  description: {
    effect: "the focus ring shows",
    what: "How a focused `Button` and `ControlGroup` button show focus. `highlight` fills the button with ...",
  },
  fallback: "ring",
  kind: "switch",
  options: ["highlight", "ring"],
  property: "focus",
},
```

which derives `--ui-button-focus`, holds every `style(--ui-button-focus: ...)` to its options and ends its description with "When unset, `ring`: the focus ring shows." A global, primitive or scale section keys its entries by name instead: `"--ui-code-bg-strength-dark": { description: "..." }`.

### The schema

| Field                                                         | Says                                                                                              | Used by                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `part`, `state`, `variant`, `property`, `axis`, `max`, `step` | The naming fields of a component section, which the name derives from                             | 223 entries in 27 sections                                     |
| The entry key                                                 | The name in a global, primitive or scale section, which the naming module parses                  | 319 entries in 24 sections                                     |
| `kind`                                                        | `declared` when left out, `optional`, `opt-in`, `switch` or `local`                               | 226, 277, 31, 7 and 1, and 32 palette steps from `palette.css` |
| `fallback`                                                    | The CSS an optional token or a switch falls back to: a global, a chain or a literal               | 223                                                            |
| `extends`                                                     | Another token: the fallback is that token's whole read                                            | 43                                                             |
| `example`                                                     | The `theme.css` line of a token whose fallback a theme doesn't see                                | 53                                                             |
| `options`                                                     | The values the style queries of a switch test                                                     | 7                                                              |
| `presence`                                                    | A style query also tests whether a theme set it at all, which the read check allows only on these | 10                                                             |
| `read`                                                        | What the CSS reads when it differs from the `theme.css` line, such as a local                     | 26                                                             |
| `perComponent`                                                | An optional global whose readers each have a default of their own                                 | 17                                                             |
| `promise`                                                     | The contrast a color keeps against other tokens                                                   | 28                                                             |
| `tier`                                                        | The tier, where it differs from the section's                                                     | 48                                                             |
| `override`                                                    | A one-off with its reason: a name the fields can't derive, a bare read or a local's declaration   | 7                                                              |
| `description`                                                 | A string, or `what`, then `unset` or `effect`, then `note`                                        | 542: 314 with the template, 228 strings                        |

A padding pair still needs no field of its own: it is three entries, `padding`, and `padding` with `axis: "block"` and `axis: "inline"`, each extending the first. The `theme.css` line of a chained token shows the first link (`var(--ui-surface-overlay)`), and the read and the description the whole chain.

### The token export

The first follow-up of section 11. `pnpm build-token-export` (`scripts/build-token-export.mjs`) loads the default theme and each example theme in Chromium, reads every token in light, dark and more contrast with `readTokens()` (`src/utils/read-tokens.ts`), and writes `packages/opui/tokens/<theme>.resolver.json` with `resolverDocument()` (`src/utils/dtcg-tokens.ts`), a pure function the Theme builder's Design tokens download calls on its own page.

- **Values come from the browser.** A length or a duration is read through a registered `@property`, a color through `oklch(from ...)`, the other types through the property they style, each twice under parents with another font, size and color, so a value that follows them is left out as relative. Lengths are `px`, durations `ms`, colors OKLCH with a `hex` fallback by the CSS Color 4 gamut mapping (`oklchToHex` in `src/utils/color-utils.ts`), rounded to fixed digits.
- **One `mode` modifier, not two.** Dark with more contrast isn't dark and more contrast applied one after the other: 46 to 77 tokens per theme differ, since more contrast tightens primitives the dark values derive from. So the modifier has four contexts, `light`, `dark`, `light-more-contrast` and `dark-more-contrast`, and each refers to the sets of overrides it needs, each stored once: the default theme has 450 tokens in `base` and 121, 75 and 68 overrides.
- **Left out, with the reason.** Of the 573 theme tokens and palette steps, 78 to 123 per theme have no one fixed value, and `$extensions["dev.opui"].omitted` on `base` lists each with its reason: `opt-in`, `presence`, `per-component`, `switch`, `untyped`, `relative`, `percentage`, `keyword` or `list`. None is `unresolved`.
- **Aliases in `tokens.json`.** An optional token whose fallback is a token of the same type with a value takes its alias as `$value`: 200 aliases, 31 before. Opt-in, presence and per-component tokens get none.
- **Checks.** `tests/e2e/token-export.spec.ts` regenerates the files in the `light` project of the e2e Chromium job, the one that runs the pinned Playwright browser on every pull request, and fails on a stale one, then resolves every mode of every committed file with a reference resolver (`tests/dtcg-resolver.ts`) and compares it with the values Chromium computed. `tests/unit/dtcg-tokens.test.ts` validates the files against the vendored 2025.10 schemas, resolves them with Terrazzo, checks that every token of the catalog is exported or omitted once, and that every alias of `tokens.json` resolves. It also builds CSS from `tokens.json` and the default export with Terrazzo's CSS plugin, and fails on a property that is no opui token.
- **Tools.** Terrazzo 2.11 resolves all seven files to the same values as the reference resolver. Style Dictionary 5.8 reads no Resolver document, so the theme tokens page shows how to write one file per mode for it. Both write each token under its own name with no configuration since the paths are flat (section 14).
- **Size.** 1,618 KB for the seven files, 222 KB gzipped, against 354 KB (40 KB) for `tokens.json`, with every set carrying each token's description.

## 3. The checks

`pnpm check-tokens` runs `buildTokens()` on `theme.css` and 72 stylesheets, the other shared sheets that `scripts/shared-sheets.mjs` lists and those in `packages/opui/css/compat/` and `packages/opui/css/components/`, and fails on each problem it returns, with the file, the line and what to change:

- **The spec**: an `unset` in the entry's own words that names neither the first link of its chain nor a token that link reads; a chain through a local token without `unset`; a switch fallback that is none of its options; a contrast promise against a name that is no token. A name listed twice and an `extends` of a token no spec lists throw.
- **`theme.css` against the spec, both ways**: a section no spec module covers; a line no entry lists, or one listed under another section; a token the spec lists that `theme.css` neither declares nor lists; an optional line for a declared token, and the reverse; an optional line that isn't the spec's first link or example; entries out of `theme.css` order.
- **The reads**: a read of a name no spec lists, and a declaration that sets one; a style query on an optional token not marked `presence`, and one on a switch with a value none of its options; an optional token read bare; a declared token read with a fallback, and an opt-in token read with one; a read whose fallback differs from the one the spec derives, chains included; a token no stylesheet reads; a `presence` token no style query tests; a per-component token every stylesheet reads with one fallback.
- **The switches**: an `@property` rule for a `--ui-*` token that is no switch, a switch without one, and a rule whose `syntax`, `inherits` or `initial-value` isn't the switch's options, `true` and its unset value (`registrationProblems`).
- **The generated files**: a stale `tokens.json`, Theme builder map or locals' defaults.

The scanner skips comments and strings and reads `var()` and `style()` calls with their balanced arguments, nested ones included, so a `var()` in a comment is no read and a fallback of `var(--a, 1px) var(--b, 2px)` stays one link. `tests/unit/token-catalog.test.ts` feeds each check samples it must flag and samples it must keep through the catalog's own functions, and `tests/unit/stylesheet.test.ts` does the same for the scanner. A bundle test in `pnpm check-dist` fails when a Theme builder chunk holds token description text.

## 4. Adding one token, before and after

A dry run adds an edge, `--ui-drawer-border-width` with a `0px` fallback, to a scratch copy of each side and counts what a person writes. The CSS that uses it is the same on all three and left out.

| Step                       | Before (`2a0a63bb9`)                               | Pilot (`bbd679561`)                              | Now (catalog)                                                                |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------- |
| Spec entry                 | none                                               | 7 lines in `drawer/api.ts`                       | 6 lines in `src/tokens/sections/drawer.ts`                                   |
| `theme.css` commented line | 1 line, by hand, in sorted place                   | generated                                        | 1 line, by hand, checked against the spec                                    |
| Description                | 2 lines in `theme-token-descriptions.ts`           | from the spec                                    | from the spec: "Width of the `Drawer` edge. When unset, `0px`."              |
| Tier                       | 1 line in `theme-token-tiers.ts`                   | from the spec (default)                          | from the spec (the section's)                                                |
| The read with its fallback | 1 line in `drawer.css`                             | 1 line in `drawer.css`, checked against the spec | 1 line in `drawer.css`, checked against the spec                             |
| Hand-written files         | 4 (`theme.css`, `drawer.css`, descriptions, tiers) | 2 (`drawer/api.ts`, `drawer.css`)                | 3 (`drawer.ts`, `theme.css`, `drawer.css`)                                   |
| Lines a person writes      | 5, in 4 files                                      | 8, in 2 files (7 in the spec, 1 read)            | 8, in 3 files (6 in the spec, 1 line, 1 read)                                |
| Regenerated                | `tokens.json`, skill references                    | the same, plus `theme.css`                       | `tokens.json`, the Theme builder map, the locals' defaults, skill references |

`theme.css` is hand-written again: generating it would reorder several of its sections, and `tokens.json` follows its line order. In the dry run, the entry alone fails with "`--ui-drawer-border-width`, which theme.css neither declares nor lists under "Drawer"" and "no stylesheet reads it", a read falling back to `var(--ui-border-width)` fails with the file, the line and the read the spec derives, `var(--ui-drawer-border-width, 0px)`, and a `1px` line in `theme.css` with "its spec gives 0px: the line holds the first link of its fallback, or the entry's example".

Every side still needs the CHANGELOG entry, the What's new note and a theme that sets the token (the global first test), so the spec doesn't change the paperwork rule 8 of the theme fidelity plan lists, only who writes the description and the tier, and that the read and the `theme.css` line are checked. The saving isn't typing. It is in review: the name, the fallback in `theme.css`, the fallback in the CSS and the "When unset" sentence can't disagree, and a chain written once (`extends`) can't drift when the token it extends changes its fallback, since every read of it is checked.

## 5. What the schema expresses cleanly, and the escape hatches

Cleanly, with no escape hatch:

- **Names**: all 574 parse. 222 of the 223 component entries derive their name from their fields, and the 319 keyed entries and 32 palette steps parse.
- **Fallback chains**: 43 `extends` chains and 54 tokens whose chain has more than one link expand to the reads the CSS has, and the check holds every read to them.
- **`theme.css` lines**: every declared and optional line, in its section and order.
- **The "When unset" sentence**: 216 of the 314 template descriptions take the value from the chain, and 14 more add an `effect` to it.
- **Switches**: 7, with their `options`, and every style query and `@property` rule on them checked.
- **Size steps**: 45 tokens, one entry each, grouped into `sizes` in `tokens.json`.

Escape hatches, with counts:

- **`unset`**, 84 of 314: 48 with no chain to print (31 opt-in and 17 per-component tokens) and 36 whose words add a fact the chain doesn't say ("on both sides", "and `--ui-space-2` with `.ui-large`", a chain that ends in a `light-dark()` expression). `tests/unit/build-tokens.test.ts` lists the 36.
- **`effect`**, 14: the shape "`x`: what it does", on the six switches with a fallback, `--ui-radio-dot-size` and `--ui-switch-thumb-checked-size`, became a field once eight entries needed it. Six `unset` sentences in the shape "`x`, so ..." said the same of their chain in other words, and are an `effect` now rather than a field of their own (`--ui-focus-border-width`: "`0px`: the border keeps its width"). `--ui-choice-checked-border-color` names its whole chain since, not only its first link.
- **`note`**, 129: free text after the sentence, mostly which other component reads the token or what a value does.
- **`what`**, 314 of 314: the subject stays free text, for the pilot's reason: many subjects name the other components that read the token or the placement it applies to, which a template can't know.
- **`override`**, 7: `--ui-menu-min-inline-size` (the one min size), a bare read of `--ui-avatar-border-color` (a lone avatar reads it bare, so an unset theme draws no ring, while a group falls back to `--ui-surface`), since the review three `local` declarations the published fallback check can't find from the read (the select arrow, check and group heading inherit them from the field or the picker), and two `bareFallback` entries whose CSS reads an unset token bare on purpose (`--ui-accordion-icon-size` inside its style query, `--ui-select-selected-text-color` with `currentColor` where it is used).
- **`presence`**, 10, **`read`**, 26, and **`perComponent`**, 17, as the schema table says. `--ui-button-accent-filled` and `--ui-button-on-accent-filled` took an `override` each until the `variant` field of section 14 derived them.

## 6. Naming findings

The pilot renamed two Drawer tokens before 6.0 locks them:

1. **`--ui-drawer-radius` is now `--ui-drawer-block-radius`.** The bare name was the radius of a drawer at the block start or end, while the default placement, the inline start, took `--ui-drawer-inline-radius`. That inverted "the default of a family is the bare name, and modifiers add a suffix". Now the pair names both placements the same way, and neither looks like the default. brutalist, material and shadcn set it.
2. **`--ui-drawer-handle-border-color` is now `--ui-drawer-handle-bg-color`.** The handle is a bar sized like a box, and was colored by a name that said how it is drawn. The naming model names a color by what it paints and keeps the border name only for a line that stands in for a border, which the handle isn't. Material is the one theme that sets it.

The naming module then parsed every name, and three didn't parse. After review they are renamed:

3. **`--ui-code-bg-alpha-dark` and `--ui-code-bg-alpha-light` are now `--ui-code-bg-strength-dark` and `--ui-code-bg-strength-light`.** A primitive ends in what it tunes, then the scheme, and an alpha only tunes a state, under `--ui-state-`. These tune how strongly the code background tints, like `--ui-border-strength-dark` beside them in the Contrast section. No theme sets them.
4. **`--ui-field-invalid-helper-font-weight` is now `--ui-field-helper-invalid-font-weight`.** A component token puts its state after its part, as every other state in a field token does. govuk sets it.

All five were added in 6.0 and are in no release (`tests/unit/released-tokens.json` lists 5.4.3's tokens), so the CHANGELOG entries and the What's new notes that add them carry the new names, with no Breaking entry. No one builds on a 6.0 prerelease yet, so the old names have no entries: `tokens.json`, the check and the Theme builder know only the new ones.

Seven names parsed but read against a written rule, and stayed at first as exceptions, each with the rule and the reason. A second review renamed five of them and moved the menu prefix, and a last pass gave the focus ring color its name back with a production of its own, so no exception is left:

5. **`--ui-drawer-block-radius` and `--ui-drawer-inline-radius` are now `--ui-drawer-block-side-radius` and `--ui-drawer-inline-side-radius`.** An axis names a size, margin or padding, never a radius, and `block` and `inline` named the side the drawer opens from, not the axis of the radius. The parts `block-side` and `inline-side` say so with the word of the `side` prop. `edge` was the other candidate, but it is already an ending (`--ui-button-edge`, a drawn edge), so a part can't take it.
6. **`--ui-focus-ring-color` keeps its name.** The second review renamed it `--ui-focus-ring`, after `--ui-focus-highlight` beside it, and a last pass renamed it back. The ring is a part with `-width`, `-style`, `-offset` and `-inset`, so its color is a property of that part and ends in what it paints, the `outline-color`, like `--ui-focus-border-color` beside it. The bare name made `focus-ring` a job color in the grammar while it took a part's endings, and it read like an `outline` shorthand. The `outline` production of the grammar gives the ring the endings of the `outline-*` properties it sets, and `jobColorProblems` in `src/tokens/token-names.ts` fails on a token that gives a job color the ending of a part, so the two can't meet again.
7. **`--ui-shadow-color` is now `--ui-shadow-source`.** It is the color every shadow is derived from, a primitive that tunes the shadow family, as `--ui-primary-source` is the color `--ui-primary` is derived from.
8. **`--ui-surface-raised-image` is now `--ui-surface-image-raised`.** A global token takes its variant last, and it now sorts with `--ui-surface-image`.

`--ui-menu-padding-block` and `--ui-menu-radius` keep their names. They are optional global tokens with a default per reader, and a global token is named by its job, not a component. The `menu` prefix now names the thing it paints, `Menu` and the select picker of `Field`, as `choice` names `Checkbox`, `Radio` and `Switch`, so the names are the job and the Menu section needs no `readBy` entry for `select.css`.

Only `--focus-ring-color` of these was in a release, and it keeps its name with the prefix, `--ui-focus-ring-color`, which the prefix pattern in MIGRATING matches.

Other names the pilot looked at and keeps:

- `--ui-card-title-font-size` is opt-in (no fallback, read only in a style query) while `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` are optional with a fallback, and the Dialog title doesn't chain to the Card one. The kinds are right (a card heading keeps its own level), so the names stay; the spec's `kind` makes the difference explicit.
- `--ui-card-description-font-size`, `--ui-card-header-gap` and `--ui-card-actions-padding-block` carry the Card name but reach Dialog and Drawer headers and the Dialog footer. That is the family naming the guide allows.
- `--ui-dialog-max-inline-size` and `--ui-dialog-margin-block-start` derive with `max` and `axis: "block-start"`; the size axis comes before `-size` and the margin axis after `-margin`, as in CSS.

Descriptions: the pilot fixed three that were stale or inconsistent, and the template rewords 61 of the 314 it renders, each reviewed: 27 where the template or its check forced it, and 34 where a clause said the same as the chain.

## 7. Gaps the spec makes visible

Observations only; neither the pilot nor the catalog adds a token for them.

- **Card has no fill, radius or shadow token**, while Dialog and Drawer each have all three. Card reads `--ui-surface`, `--ui-radius` and `--ui-shadow-elevated` directly, and `--ui-dialog-radius` falls back to `--ui-radius`, not to a Card token, unlike Dialog's gap and padding.
- **Dialog has no edge.** Card has the opt-in `-border-width` and `-border-color` pair, Drawer an edge that is always on in `--ui-border-color-raised`, Dialog neither.
- **Drawer content doesn't follow Dialog content.** Its title chains to `--ui-dialog-title-font-size`, but there is no `--ui-drawer-content-font-size` or `-text-color`, and the Dialog ones don't reach a drawer.
- **Drawer footer has no block padding of its own**: Dialog has `--ui-dialog-footer-padding-block`, Drawer pads its footer with `--ui-drawer-padding` on every side.
- **`part` is a free word.** The spec modules import nothing from `api.ts`, so a part such as `title`, `divider` or `handle` is checked by the naming grammar, not against a component's anatomy. Closed since as far as the data allows: `parseTokenName` takes the parts of each prefix from `PARTS` in `src/tokens/token-names.ts` (section 11, finding 6), and `api.ts` has no anatomy to read them from.
- **A token the CSS writes.** `card.css` sets `--ui-card-padding` on `.ui-actions`, so a `Button` in the actions caps how far it pulls itself out. The spec has no way to say that a component also sets a theme token as a channel to its children; the read check ignores the write, since it isn't a read. Since then the read check fails on a stylesheet that sets a `--ui-*` token no spec lists (`readProblems` in `src/tokens/checks/reads.ts`), so a misspelled channel such as `--ui-card-header-padding` no longer passes every check. What a write means stays the CSS's own: 41 declarations in 10 component stylesheets set a theme token for their children.

## 8. Cost

- **Code.** `stylesheet.mjs` 408 lines, `token-names.ts` 454, the catalog modules in `src/tokens/` 1,111 and `build-tokens.mjs` 83. The spec data is 4,347 lines in 52 section modules, and replaces the description and tier tables (1,321 lines), the pilot resolver (131) and `tokens-json.ts` (109). The unit tests gain 1,993 lines and lose 1,011: `token-catalog.test.ts`, `token-names.test.ts` and `stylesheet.test.ts` are new, and `theme-tokens.test.ts` and `build-tokens.test.ts` shrink.
- **The Theme builder bundle.** Its chunk is 25 KB (3 KB compressed), against 177 KB (39 KB) with the pilot and about 69 KB before it. Its client code reads the generated name, type and promise map and imports nothing from `src/tokens/`, and the bundle test keeps it so. With the token export the map also holds each token's kind and fallback, and the chunk is 47 KB (5 KB), 56 KB until a `group` fact that nothing read was dropped, and the reader and converter add 12 KB (5 KB).
- **Facts written twice.** The fallback is written in the spec and in each CSS read, and each optional line in the spec and in `theme.css`; the checks keep them equal and name the lines to change.
- **Spelling, not meaning.** The read check compares the text of each call with whitespace normalized, so `var(--ui-x, 0)` and `var(--ui-x, 0px)` differ, and a read through a local is checked where the token is read, not where the local is used.
- **Time.** `pnpm check-tokens` takes about 0.3s for `theme.css` and 71 stylesheets.

## 9. Checks it replaces

Each rule moved to the module that owns it, and the copies are deleted:

- `tests/unit/theme-tokens.test.ts` lost the section headers, the palette and local rows, the unknown reads, the declared once rule, the parser tests (now in `tests/unit/token-catalog.test.ts`), the type and `tokens.json` tests (now in `tests/unit/build-tokens.test.ts`), the stale description and tier tests (both derived now), the opt-in "When unset" test (the type requires `unset`), the promise names (the spec check) and the one fallback and declared read rules (the read check).
- `tests/unit/css-properties.test.ts` lost its suffix regex: a component token's ending is `nameProblem` in the naming module.

Contrast, global first, scaled tokens, inline text sizes and the primitive block stay repo-wide rules in `theme-tokens.test.ts`, read from the catalog, since they are about themes and values.

## 10. Gates

The work went in eight steps: the scanner, the naming module, the catalog, the build, the locals' fallback chains, the template, the renames and the final checks.

- **Computed styles.** `node scripts/computed-styles.mjs --ref <base>` with no `--expect`, which now also measures every page with every dialog and drawer open as a modal, every menu and other popover open, a toast in every toaster, and each select picker open: 0 differences in all 7 themes after each of the first five steps, and after the renames against `8f1eb397c` (bootstrap, brutalist, default, govuk, material, shadcn and vice-city, in 28 minutes). The template step changed descriptions only.
- **`tokens.json`.** Byte-identical through the catalog step. The build step changed its format only: `kind` replaces `optional`, the `fallback` chain replaces `example` for optional tokens, and `options` and `sizes` are new. The locals' chains left it as it was, the template changed 61 `$description` values and nothing else, key order included, the `effect` field left it byte-identical, and the renames changed the three names only.
- **The Theme builder bundle test** in `pnpm check-dist`, from the build step on.
- **The theme browser tests.** `tests/e2e/themes.spec.ts`, `contrast.spec.ts`, `stress.spec.ts` and `stress-data-display.spec.ts` in Chromium, light and dark, with `--ignore-snapshots`: 265 passed, none flaky or skipped, as before the catalog work.
- **`pnpm check`**: exits 0.

## 11. The design-systems review

A review of the pull request against DTCG 2025.10 and other design systems found eight problems in what the catalog publishes. This branch fixed five and recorded two as `TODO.md` items:

- **Optional lines** (finding 2): 19 of the 23 optional tokens with a fallback chain lost their `example`, so their `theme.css` line is the first link of the chain, what an unset theme gets. One example became a note. The other four, `--ui-ease-move`, the two rich-text heading margins and `--ui-switch-thumb-border-color`, keep theirs: their first link is a local token of the component, which no theme can set and `pnpm check-css-vars` refuses in `theme.css`, and no one value is what an unset theme gets. The `Optional` type refuses an `example` beside any other fallback, `specProblems` asks for one there, and 53 entries keep one: the opt-in, per-component and local tokens and those four.
- **Published fallbacks** (finding 4): `fallbackProblems` in `src/tokens/checks/reads.ts` fills in the locals of each CSS read of the 27 `read` entries, from the rule around the read, the root rule of a stylesheet for the same element or the entry's `local` override, and compares the result with the published fallback. It found 10 wrong: 9 read an optional or per-component token bare (`--ui-tabs-selected-radius`, `--ui-button-selected-bg-color`, `--ui-select-heading-bg-color` among them), and `--ui-switch-thumb-inset` left out the rounding of the track and thumb sizes. The spec now publishes what the CSS reads. A check rather than generation keeps `specTokens()` a function of the spec alone, which the docs and tests call without the stylesheets. The same check fails on a published fallback that reads an optional, opt-in or per-component token bare, unless a `bareFallback` override says why.
- **Renames** (finding 5): the five renames since `6.0.0-rc.7` have no entries, since no one builds on a prerelease yet. `src/tokens/renamed.ts` keeps `DEPRECATED_TOKENS` and `RENAMED_TOKENS` for 6.x: an old name keeps a `$deprecated` entry with `status: "deprecated"`, `renamedTo` and an alias of the new token until its `removeIn` major, then `status: "renamed"`, which `npx opui-css check` fails on.
- **Naming** (finding 6): `parseTokenName` takes the parts of each prefix from `PARTS`, the roles and tunings of each family from `ROLES` and `TUNINGS`, and refuses a state before a switch ending, so `--ui-button-banana-radius`, `--ui-button-hover-hover`, `--ui-duration-h1` and `--ui-shadow-kbd` no longer parse.
- **Presence** (finding 8): `tokens.json` marks the 10 presence tokens, and the docs say a tool never writes out an opt-in or presence token with a default.
- **Wording** (findings 1 and 7): `tokens.json` follows the shape of the DTCG format rather than being "the W3C format", "mode token" is "switch token", and the customizing guide says to set a switch on an ancestor, since `@container style()` reads the parent's value.
- **Follow-ups** in `TODO.md`, both done since: an export design token tools can read in full (The token export, in section 2) and the six theme rules of `tests/unit/theme-tokens.test.ts` in the shipped `npx opui-css check` (section 13).

## 12. Recommendation

**Merge with the pilot**, so the catalog lands in its final shape before 6.0 locks the names. Then:

1. Name the three renames since `6.0.0-rc.7` in the pull request description, with the other changes since the last candidate. Fredahead, on rc.7, sets none of them.
2. The "`x`, so ..." shape of section 5 is an `effect`, not a field of its own: both say what the fallback does.
3. The four missing tokens of section 7 wait for a theme that needs one, as the global first rule asks: `tests/unit/theme-tokens.test.ts` fails on an optional token that no example theme or Theme builder control sets, so a token added ahead of its theme would fail it. Of the two spec gaps, parts are checked against `PARTS`, and the token check fails on a write of a token no spec lists.

## 13. The theme check

The six theme rules of `tests/unit/theme-tokens.test.ts` ship in `npx opui-css check`, beside the three it had: pure functions in `packages/opui/bin/theme-rules.mjs` over the scanned stylesheet and `tokens.json`, each with an id, a severity and a section on the Customizing guide. The repo tests call the same functions on the example themes, on samples and on every value a Theme builder control writes.

- **Data.** `tokens.json` gained `scopes`, on the 159 tokens `theme.css` and `core/palette.css` derive again on `.ui-scope` and `.ui-contrast-more`, read from their selectors, `queriedBy`, the components that test each of 6 switches with `@container style()`, read from the component CSS, `unit: "em"` on `--ui-kbd-font-size`, and `followsContrast`, on the 103 tokens whose value more contrast changes (88 colors and 15 others: the focus ring width and inset, `--ui-timeline-current-shadow`, `--ui-contrast` and eleven strengths, alphas and lightness limits), derived in `src/tokens/contrast.ts`: a token follows when `theme.css` or `core/palette.css` declares it under a contrast trigger, when its root default or catalog fallback reads such a token, or, for an optional or opt-in token without a catalog fallback, when the default the components read for it does. `scaledBy` is on 109 tokens, the primitive each default reads, directly or through another scaled token. A pass from the parsed name took it to 128 for a while, and the second review dropped it: it promised a primitive that 19 defaults don't read. The names stay a build check: `scaleProblems` fails on a token whose name names a space or the size of a part and whose default is an absolute length that reads no primitive, unless its spec entry says why (`unscaled`: 13 length tokens, the icon sizes, the drawer panel, the focus ring inset and the safe-area insets), and since section 14 on a default that follows the other primitive. `promise` and `fallback` were there.
- **Errors** fail the command: `unknown-token`, `renamed-token`, `switch-value` and `switch-ancestor`. **Warnings** print and pass: `contrast-revert`, `em-unit`, `every-scope`, `restated-fallback` and `scaled-size`, and `deprecated-token` since the 6.x deprecation of section 11, so the check has 10 rules. `every-scope` was an error until the second review: a theme is customer code, and a value that stops at a scope is a choice it may make.
- **Exceptions** are keyed by rule and token with a reason, in `checkTheme(css, { exceptions })` and in the file `--exceptions` reads. The example themes needed 41, all `contrast-revert`: the GOV.UK tag text and the shadcn `--ui-on-primary` from before, and 39 literals on tokens that now follow more contrast and that the themes keep on purpose, each with its reason: backdrops as dark as or darker than `theme.css`'s (whose only change is the 87% to 90% `--ui-text` mix), parts turned off with `transparent` or `none` (hover circles, radio fills, selected option fills, Material's raised edges, the brutalist timeline glow, Bootstrap's code background), intent colors whose `-text` and `-fill` tokens still clamp under more contrast, 3px or wider focus rings, state alphas below the ones `theme.css` lowers to, Material's tonal pair at 13.3:1 and 7.2:1, Vice City's filled button at 10.0:1 and 11.5:1, the shadcn slider thumb outlined in `--ui-primary`, and the two on-accent colors on the button fills the themes now set under more contrast. The Theme builder needed 13: the two text colors and two restated fallbacks from before, and nine `contrast-revert` entries for its None, Hide and 10% values, its intent color controls and the white and black on the Gray buttons. After the second review the themes need 21 and the builder 5 (below).
- **Wider than the tests were.** `scaled-size` reads `scaledBy`, which now covers every length token whose name names a space or the size of a part, so a `rem` value on `--ui-button-padding-inline` (`1.5ex`) is flagged again, and a length in `em` or `ex` passes. `contrast-revert` reads `followsContrast` as well as `promise`, so `--ui-link-hover-text-color`, the theming guide's `--ui-border-color: oklch(0.95 0 0)` and non-color literals such as `--ui-focus-ring-width: 1px` are flagged; the pair exemption keeps to tokens with a promise. Of the 71 tokens the old `COLOR_ROLE` pattern named, 32 are not in `followsContrast`: 15 that `theme.css` doesn't change under more contrast, all with a promise of their own or through their chain, so the rule still checks them (`--ui-text-strong`, `--ui-on-fill`, `--ui-on-inverse`, `--ui-on-warning` and the tokens that fall back to them); 6 opt-in borders that draw nothing when unset; 3 borders that fall back to `--ui-surface` or the switch thumb's fill, which more contrast doesn't change; `--ui-tabs-border-color` (`transparent`); the renamed `--ui-drawer-handle-border-color`; and 6 text colors whose unset default is the inherited text, which the derivation can't see (a `TODO.md` item). The `--ui-text` lightness exemption, which read private limits of `theme.css`, stays gone. The rule checked that a line under each trigger exists, not its order, until the second review.
- **Found and fixed.** The Bootstrap gray buttons (5.4:1 on white) and the GOV.UK green button (5.3:1 with white) kept their colors under more contrast; they now take Bootstrap's `oklch(0.345 0.013 248)` gray (11.5:1) and GOV.UK's `oklch(0.411 0.102 154.5)` green (8.4:1) there. In the Theme builder, the Field padding and Button padding controls wrote `rem` lengths that dropped `--ui-space-scale`, the Gray default controls froze that 5.4:1 gray (they now write `--ui-neutral` and `--ui-neutral-text`), the Focus ring width kept a 1px ring under more contrast (it now writes `max(<width>, 3px)` there), and a pasted export read the values it sets under more contrast as the theme's own. The builder still hands back six colors under more contrast, not the text colors it writes.
- **Second review.** `contrast-revert` skips `transparent` and `none`, and a length or number at least as strong as `modes["more-contrast"]` in the same unit as the default, the direction read from the default and the more-contrast value. A fill goes with the literal on-color that promises contrast against it, so Material's `--ui-primary-tonal` and Vice City's `--ui-button-accent-filled` pass with their pairs. The line under each trigger has to win the cascade: `outranks` in `packages/opui/bin/stylesheet.mjs` compares importance, the layer order (the library's `css/layers.css` first), `@scope` proximity, specificity and source order. The example themes went from 41 exceptions to 21: Bootstrap 9 to 7, Brutalist 5 to 1, GOV.UK 6 to 5, Material 9 to 3, shadcn 10 to 4 and Vice City 2 to 1, and every reason left was checked against the component CSS (the intent colors name what paints them as is, and the backdrop reason says that dark mode reads `--ui-surface`). `every-scope` counts a line under more contrast toward `.ui-contrast-more`. `checkTheme(css, { base })` and `--base <file>` compare a theme with the theme it builds on, so `restated-fallback` flags a line that repeats the base's instead of a line that differs from the default, and the builder test runs over every preset as the base, which drops its two `restated-fallback` exceptions. The builder hands back `--ui-text` and `--ui-text-strong` under more contrast and reads a dark-scoped line of a pasted theme into the dark side of a color, so it needs 5 exceptions, all intent and Gray colors. `unknown-token` names up to three tokens by shared name parts, so `--ui-gap` no longer suggests `--ui-ease`. `scaled-size` also flags a `px` or `rem` length on a token whose default is relative (`em`, `ex`, `lh`, viewport and container units, percentages; not `ch`, a measure). The 52 example lines in `theme.css` read `/* Example: --ui-x: value; */`, and `themeCssProblems` checks the mark both ways. `tierProblems` in `src/tokens/checks/tiers.ts` checks tiers against the stylesheets that read each token: the underline thickness tokens, read by `link.css` only, became component tokens, `FieldGroup` joined the `field` prefix, `--ui-radius-large` and `--ui-icon-size-x-small` keep `scale` with a `tierReason`, and 20 stylesheets that read another component's tokens, such as a toggle button reading the button's size, have a reason in their section's `readBy`. `--ui-space-*` steps parse only for the steps `theme.css` declares.

## 14. The last round: flat paths, density and switches

A last round before 6.0 settles what the token files, the themes and the switches promise.

- **Flat paths.** `tokens.json` and the seven theme exports key each token by its CSS variable without the dashes, `ui-card-padding`, at the top level, and an alias reads `{ui-space-4}`. There are no group keys. `$extensions["dev.opui"]` keeps `cssVar` and gains `section`, the `theme.css` section the token is listed under, which names nothing in a path. A path changes only when the name does, which goes through the deprecation of section 11, so the path check of `tests/unit/released-tokens.test.ts` is gone and the released names stay checked. With a group per section, Terrazzo wrote `--card-ui-card-padding`. Now Style Dictionary 5.8 and Terrazzo 2.11 write opui's own variables, `--ui-card-padding: var(--ui-space-4)`, with no configuration, and `tests/unit/dtcg-tokens.test.ts` builds CSS from `tokens.json` and the default export with Terrazzo and fails on any property that is no opui token.
- **The converter.** `npx opui-css tokens --grouped <file>` and `--flat`, with `-o <file>`, convert a token file, a theme export or the reader's own file that aliases opui tokens between flat and a group per section, and rewrite every alias and `$ref` to the tokens they move. It leaves the reader's own tokens where they are and fails when two tokens would get one path. `regroup` from `opui-css/regroup` does the same in a script. Flat suits code tools, groups, which design tools show as folders, suit design tools. `tests/unit/regroup.test.ts` runs `tokens.json` and every export to groups and back to the same bytes.
- **The Theme builder download.** Design tokens takes Contents, Just your changes (the default, so every other token keeps following dark mode, more contrast and density) or Every setting (the full resolved export), and Layout, One list (the default) or Folders. `resolverDocument` takes `only`, the tokens the theme sets.
- **Renames.** `RENAMED_TOKENS` is empty: the five renames of section 6 have no entries, and `tokens.json`, the theme check and the Theme builder know no old name, so `src/utils/renamed-tokens.json` is gone. The 6.x path stays: a token renamed in a 6.x release keeps working under its old name until the next major, `npx opui-css check` warns on it (`deprecated-token`), and once the major arrives the old name is an error that names the new one (`renamed-token`).
- **Facts.** A local token has no `tier` in `tokens.json`, since no theme sets it. `modes` is the CSS `theme.css` sets for a token in dark mode and with more contrast, and the values each mode resolves to are in the theme exports.
- **Density is the page's.** `--ui-density` is the reader's preference, set on the page or a `.ui-scope`, like contrast and motion, and multiplies a theme's sizes. Themes write their sizes for density 1 as `calc(<length> * var(--ui-density))`. shadcn and Bootstrap set `0.9` and `0.95` and divided their sizes by it, so a page's density replaced theirs instead of multiplying it. They no longer set it, and write the control, chip, choice and switch sizes they had at their density for density 1. The space scale stays a theme setting: govuk sets `1.25`.
- **Sizes follow their names.** `scaleProblems` holds a part size to `--ui-density` and a space to `--ui-space-scale`, and now fails on a default that follows the other one, not only on an absolute length that follows neither. The badge, badge dot, drawer handle and progress sizes default to `calc(<length> * var(--ui-density))`, the same lengths at density 1, and `--ui-switch-thumb-inset` to `--ui-space-1`, which drops its `read` entry. The example themes write these sizes the same way. That closes the `TODO.md` item about the six sizes.
- **The fill cap.** `--ui-intent-fill-max-lightness`, a new primitive at `0.48`, caps the lightness of `--ui-critical-fill`, `--ui-info-fill`, `--ui-neutral-fill` and `--ui-success-fill`. More contrast darkens them through a private limit, whatever a theme sets, to a relative luminance of `0.085` or less, so `--ui-on-fill` text reaches 7:1 at any hue and chroma, where a lightness cap can't: a saturated color clipped to sRGB reads lighter than its lightness says. govuk sets `0.56` in one line instead of restating the four fill formulas and reverting them under both contrast triggers.
- **Switches.** `theme.css` registers the seven switch tokens with `@property`: `--ui-button-edge`, `--ui-button-focus`, `--ui-button-hover`, `--ui-choice-checked`, `--ui-contrast`, `--ui-control-disabled` and `--ui-link-focus`. Each takes only its options as its `syntax`, starts from what unset means and inherits, so a typo computes to the default, or inside an element to the value it inherits, instead of matching no style query. `registrationProblems` (section 3) checks each rule against the spec, and `tests/e2e/theming.spec.ts` checks in Chromium that a value outside the options computes to the unset value and changes no computed style.
- **Naming.** The grammar reads `outlined` and `filled` as a variant: `tokenName` takes a `variant` field, so `--ui-button-accent-filled` and `--ui-button-on-accent-filled` derive their names and lose their overrides. The global rule for `--ui-contrast`, `--ui-density` and `--ui-motion` is called `preference` instead of `mode`.
- **The tier ratchet.** `src/tokens/tier-counts.json` counts the theme tokens of each tier, and `scripts/check-ratchets.mjs` fails when a count grows without the `Ledger-Change: intended` trailer, so a new token needs a reason.

The numbers now: 576 tokens in 52 sections, 452 with a `$value`, 201 of them aliases. By kind, declared 228, optional 277, opt-in 31, palette 32, switch 7 and local 1. By tier, primitive 34, scale 44, global 201 and component 296, and the local token has none. 7 theme exports in 4 modes, and the theme check has 12 rules.
