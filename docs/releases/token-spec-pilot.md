# Token spec pilot: Card, Dialog and Drawer

Branch `feat/token-spec-pilot`, from `feat/new-components-and-fixes` at `2a0a63bb9`. The question: should theme tokens come from a per-component spec instead of being written by hand in several places? The pilot moves the 34 theme tokens of Card, Dialog and Drawer to a spec, generates the `theme.css` lines, descriptions and tiers from it, and checks the reads in the component CSS against it. Apart from two renames and three description fixes the first review asked for, there is no public change.

## 1. Verdict

Extend the spec to every component before 6.0: generate the names, the `theme.css` lines, the descriptions and the tiers, and check the reads in the component CSS against the spec.

The spec pays for itself. All 34 names derive from the naming rules, all 34 `theme.css` lines and the descriptions come out of it, and adding a token touches two hand-written files instead of four, with three more lines (8 against 5). It surfaced two names worth settling before 6.0 locked them and three descriptions that were stale or inconsistent, all now fixed, and several gaps between the three surfaces.

The first version also generated a token intake into the stylesheets. It worked, with 0 computed style differences, but cost more than it gave, so the review replaced it with a read check (section 3), which catches the same drift with no change to the CSS.

## 2. What the pilot built

- **The spec**: a `tokens` list in `src/component-api/{card,dialog,drawer}/api.ts`, typed as `ApiToken[]` in `src/component-api/types.ts`. It sits next to `parts` and `root`, which already describe the anatomy the token names use.
- **The resolver**: `src/component-api/tokens.ts` derives each token's name, `theme.css` value, CSS read with its full fallback chain, description and tier.
- **Descriptions and tiers**: `src/utils/theme-token-descriptions.ts` and `src/utils/theme-token-tiers.ts` merge the resolved tokens into their tables (their 34 entries each removed by hand), so the Theme tokens page, the API tables, `tokens.json` and the skill references read the spec.
- **The generator and the check**: `scripts/build-tokens.mjs` (`pnpm build-tokens`, in `pnpm build` right after `build-icons`) rewrites the Card, Dialog and Drawer sections of `theme.css`. `pnpm check-tokens` (in `pnpm check:fast`) fails on a stale `theme.css` and on a read the spec doesn't derive (section 3). `tests/unit/build-tokens.test.ts` covers both with samples.
- **The stylesheets**: `card.css`, `dialog.css` and `drawer.css` are hand-written and read the tokens directly, as before the pilot: `--_gap: var(--ui-card-gap, var(--ui-space-4))`.

A Card entry:

```ts
tokens: [
  {
    axis: "block",
    description: {
      note: "`0 var(--ui-card-padding)` spaces them like the other parts: ...",
      unset: "`--ui-space-2` on both sides",
      what: "Block padding of `Card` actions and of the `Dialog` footer, one value or the start and the end",
    },
    fallback: "var(--ui-space-2)",
    part: "actions",
    property: "padding",
  },
  {
    description: {
      unset: "each heading keeps its own size",
      what: "Font size of the heading in a `Card` header",
    },
    example: "var(--ui-font-size-body)",
    kind: "opt-in",
    part: "title",
    property: "font-size",
  },
```

and a Drawer one that chains to Dialog:

```ts
{ description: { what: "Shadow of `Drawer`" }, extends: "dialog-shadow", property: "shadow" }
```

which derives `--ui-drawer-shadow`, the `theme.css` line `/* --ui-drawer-shadow: var(--ui-dialog-shadow); */`, the read `var(--ui-drawer-shadow, var(--ui-dialog-shadow, var(--ui-shadow-overlay)))` that `drawer.css` must use and the description "Shadow of `Drawer`. When unset, `--ui-dialog-shadow`, then `--ui-shadow-overlay`."

### The schema

| Field                       | Says                                                                                                   | Used by |
| --------------------------- | ------------------------------------------------------------------------------------------------------ | ------- |
| `part`                      | The part the token sets, a word of the name (`actions`, `title`, `handle`)                             | 16      |
| `state`                     | A variant, state or placement, between the part and the ending (`block` in `--ui-drawer-block-radius`) | 2       |
| `property`                  | The ending, a closed union of the endings `tests/unit/css-properties.test.ts` allows                   | 34      |
| `axis`, `max`               | `padding-block`, `margin-block-start`, `block-size`, `max-inline-size`, placed the way CSS places them | 8       |
| `fallback`                  | The CSS the token falls back to, a global, a chain or a literal                                        | 24      |
| `extends`                   | Another spec token: the fallback is that token's whole read                                            | 7       |
| `kind: "opt-in"`, `example` | No fallback, read bare or in a style query; `theme.css` shows the example                              | 3       |
| `kind: "mode"`, `values`    | Keyword values a style query matches                                                                   | 0       |
| `presence`                  | A style query also tests whether a theme set it at all, which the read check allows only on these      | 3       |
| `read`                      | What the CSS reads when it differs from the `theme.css` line                                           | 1       |
| `tier`                      | Defaults to `component`                                                                                | 0       |
| `description`               | `what`, then a generated "When unset" sentence, then a free `note`; or `text` in full                  | 34      |

A padding pair needs no field of its own: it is three entries, `padding`, and `padding` with `axis: "block"` and `axis: "inline"`, each extending the first (the test's `Panel` sample). The `theme.css` line of a chained token shows the first link (`var(--ui-surface-overlay)`), and the read and the description the whole chain, which is the rule the hand-written lines already followed.

## 3. The read check

`pnpm check-tokens` parses every stylesheet in `packages/opui/css/components/` and `packages/opui/css/compat/` with PostCSS, so comments and selectors are never read as values. It scans the value of every declaration and the params of every at-rule for `var()` and `style()` calls, nested ones included, skipping quoted text and longer names such as `font-style(`, takes each call with its balanced arguments and compares it with whitespace normalized. It fails on:

- a `var()` of a spec token whose fallback differs from the read the spec derives, including the chains (`var(--ui-drawer-padding, var(--ui-dialog-padding, var(--ui-card-padding, var(--ui-space-4))))`), and an opt-in token read with a fallback;
- a `var()` or `style()` of a `--ui-card-*`, `--ui-dialog-*` or `--ui-drawer-*` name the spec doesn't derive. A dashed ident used as a value, such as the anchor name `--ui-dialog-content`, isn't a read;
- a style query on an optional token not marked `presence`, since the query is false for a theme that leaves it unset while the fallback applies;
- a spec token no stylesheet reads, and a `presence` token no style query tests.

Each problem names the file and line, and what the spec derives. The reads outside the pilot that chain to `--ui-card-padding` (`accordion.css`, `button.css`, `choice.css`) are checked too and pass. The test feeds the check samples it must flag (a wrong fallback, a wrong link in a chain, an opt-in token read with a fallback, a `read` override ignored, an unknown name, a stray style query, a token nobody reads, a `presence` token nobody queries) and samples it must keep (multi-line chains, a comment and a string holding `var()`, an anchor name, a token the stylesheet writes, reads spread over two files).

## 4. Adding one token, before and after

A dry run adds an opt-in edge, `--ui-drawer-border-width` with a `0px` fallback, to a scratch copy of each side and counts what a person writes. The CSS that uses it is the same on both sides and left out.

| Step                       | Before (`2a0a63bb9`)                               | First version (intake)                                 | Now (read check)                                 |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| Spec entry                 | none                                               | 8 lines in `drawer/api.ts`                             | 7 lines in `drawer/api.ts`                       |
| `theme.css` commented line | 1 line, by hand, in sorted place                   | generated                                              | generated                                        |
| Description                | 2 lines in `theme-token-descriptions.ts`           | from the spec                                          | from the spec                                    |
| Tier                       | 1 line in `theme-token-tiers.ts`                   | from the spec (default)                                | from the spec (default)                          |
| The read with its fallback | 1 line in `drawer.css`                             | generated in the intake; the hand rule reads the local | 1 line in `drawer.css`, checked against the spec |
| Hand-written files         | 4 (`theme.css`, `drawer.css`, descriptions, tiers) | 2 (`drawer/api.ts`, `drawer.css`)                      | 2 (`drawer/api.ts`, `drawer.css`)                |
| Lines a person writes      | 5, in 4 files                                      | 9, in 2 files (8 in the spec, 1 read)                  | 8, in 2 files (7 in the spec, 1 read)            |
| Regenerated                | `tokens.json`, skill references                    | the same, plus `theme.css` and the intake              | the same, plus `theme.css`                       |

With the read check a person writes the read in the CSS as before, and `pnpm check-tokens` says when it and the spec disagree. In the dry run, leaving the read out fails with "`--ui-drawer-border-width` is in the token spec, but no component stylesheet reads it", and a read falling back to `var(--ui-border-width)` fails with the file, the line and the read the spec derives, `var(--ui-drawer-border-width, 0px)`.

Both sides still need the CHANGELOG entry, the What's new note and a theme that sets the token (the global first test), so the spec doesn't change the paperwork rule 8 of the theme fidelity plan lists, only who writes four of its items. The saving isn't typing. It is in review: the name, the fallback in `theme.css`, the fallback in the CSS and the "When unset" sentence can't disagree, and a chain written once (`extends`) can't drift when the token it extends changes its fallback, since every read of it is checked.

## 5. What the schema expresses cleanly, and the escape hatches

Cleanly, with no escape hatch:

- **Names**: 34 of 34 derive from the component, `part`, `state`, `property`, `axis` and `max`. None needed a name written by hand.
- **Fallback chains**: the 7 `extends` chains (Dialog to Card for gap, padding and footer padding; Drawer to Dialog for fill, padding, shadow and title size) and the optional global inside one (`--ui-surface-overlay` to `--ui-surface-raised`) expand to the reads the CSS has, character for character, and the check holds every read to them.
- **`theme.css` lines**: 34 of 34, in their sections and order.
- **The "When unset" sentence**: 25 of 34 descriptions are the template's sentence after a free `what`, 17 with a free `note` after it.
- **Opt-in style-query tokens**: the 3 (`--ui-card-title-font-size`, `--ui-dialog-content-font-size`, `--ui-dialog-content-text-color`) are read bare and tested in a style query, which the check allows for opt-in tokens.

Escape hatches, with counts:

- **`unset`**, 9 of 34: 3 opt-in tokens, which have no chain to print, and 6 whose prose adds a clause to the chain (`` `0px`: a dialog has no lines ``, "80% of the screen, at most `650px`").
- **`note`**, 17 of 34: free text after the template, mostly which other component reads the token or what a value does.
- **`what`**, 34 of 34: the subject stays free text. The pilot doesn't derive "The fill of the drawer" from `part` and `property`, since that rewrites every description and `tokens.json` with it. The plain cases would derive ("Background of `Drawer`", "Shadow of `Drawer`"), but many subjects name the other components that read the token or the placement it applies to, which a template can't know.
- **`presence`**, 3: `--ui-dialog-divider-border-width`, `--ui-drawer-handle-block-size` and `--ui-drawer-handle-inline-size` are optional tokens with a fallback that a style query also tests for being set at all. The check allows a style query on an optional token only with this field, and fails on the field when no query uses it.
- **`read`**, 1: `--ui-drawer-divider-border-width` falls back to the local `--_border-width`, which a page can set on one drawer, while `theme.css` shows `--ui-border-width`.
- **Modes**: 0 in the pilot. The type has `kind: "mode"` and the resolver treats one like an opt-in token, but nothing exercises it.
- **Size-dependent values** (`-small`, `-large` suffixes the size classes set): 0 in the pilot and not in the schema. Button, Chip, Avatar and Switch need them; that is the next schema question.
- **Computed values** (`color-mix()`, `light-dark()`, contrast clamps): 0 among these fallbacks. A fallback is a CSS string, so one passes through, but the "When unset" sentence would print the expression, so each needs `unset`.

The first version had two more: `intake`, the 3 selectors the generated rule went on, and `sheet`, the stylesheet of the 5 tokens `card.css` reads for the shared header and footer rules. The read check looks at every stylesheet, so neither is needed, and the spec is a plain list.

## 6. Naming findings

All 34 names derive from the rules, so none is underivable. Two derived only by bending a rule, and the review renamed both before 6.0 locks them. Both were added in 6.0 and never released, so the CHANGELOG entry and the What's new notes that add them now carry the new names, with no Breaking entry.

1. **`--ui-drawer-radius` is now `--ui-drawer-block-radius`.** The bare name was the radius of a drawer at the block start or end, while the default placement, the inline start, took `--ui-drawer-inline-radius`. That inverted "the default of a family is the bare name, and modifiers add a suffix". Material sets the two to different values (`--ui-dialog-radius` and `1rem`), so one token doesn't do. Now the pair names both placements the same way, both derive with `state` (`block`, `inline`), and neither looks like the default. brutalist, material and shadcn set it.
2. **`--ui-drawer-handle-border-color` is now `--ui-drawer-handle-bg-color`.** The handle is a bar, `--ui-space-1` by `--ui-space-8` unless a theme sets them, sized like a box, and was colored by a name that said how it is drawn (a `border-block-start`). The naming model names a color by what it paints ("an icon's color is `-text-color`") and keeps the border name only for "a line that stands in for a border", which the handle isn't. The spec derives `-bg-color` from `property: "bg-color"`, the ending section 9 gives a fill, with no new rule. Material is the one theme that sets it. The local the stylesheet reads it into, `--_handle-border-color`, keeps its name: it is a documented input, and the handle is still drawn as a border so that forced colors keep it.

Other names the spec looked at and keeps:

- `--ui-card-title-font-size` is opt-in (no fallback, read only in a style query) while `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` are optional with a fallback, and the Dialog title doesn't chain to the Card one. The same name shape means two kinds, which `theme.css` doesn't show. The kinds are right (a card heading keeps its own level), so the names stay; the spec's `kind` makes the difference explicit.
- `--ui-card-description-font-size`, `--ui-card-header-gap` and `--ui-card-actions-padding-block` carry the Card name but reach Dialog and Drawer headers and the Dialog footer. That is the family naming the guide allows ("a component token may name the thing it paints").
- `--ui-dialog-max-inline-size` and `--ui-dialog-margin-block-start` derive with `max` and `axis: "block-start"`; the size axis comes before `-size` and the margin axis after `-margin`, as in CSS. No change.

Descriptions the spec showed were stale or inconsistent, now fixed in the spec (text only, each changes `tokens.json`):

- `--ui-drawer-block-radius` said "Drawers at the inline start or end stay square". It now says they take `--ui-drawer-inline-radius`.
- `--ui-dialog-gap` said "When unset, `--ui-card-gap`." It now names the whole chain like every other: "`--ui-card-gap`, then `--ui-space-4`".
- `--ui-dialog-radius` said "dialogs follow `--ui-radius`". It now says "When unset, `--ui-radius`", like the others.

## 7. Gaps the spec makes visible

Observations only; the pilot adds no token.

- **Card has no fill, radius or shadow token**, while Dialog and Drawer each have all three. Card reads `--ui-surface`, `--ui-radius` and `--ui-shadow-elevated` directly, and `--ui-dialog-radius` falls back to `--ui-radius`, not to a Card token, unlike Dialog's gap and padding.
- **Dialog has no edge.** Card has the opt-in `-border-width` and `-border-color` pair, Drawer an edge that is always on in `--ui-border-color-raised`, Dialog neither.
- **Drawer content doesn't follow Dialog content.** Its title chains to `--ui-dialog-title-font-size`, but there is no `--ui-drawer-content-font-size` or `-text-color`, and the Dialog ones don't reach a drawer.
- **Drawer footer has no block padding of its own**: Dialog has `--ui-dialog-footer-padding-block`, Drawer pads its footer with `--ui-drawer-padding` on every side.
- **Parts the API doesn't list.** The names use `title` and `description` (Card), `divider` (Dialog, Drawer) and `handle` (Drawer, a pseudo-element), none of which is a part in an `api.ts`, so `part` is a free word and can't be checked against the anatomy.
- **A token the CSS writes.** `card.css` sets `--ui-card-padding` on `.ui-actions`, so a `Button` in the actions caps how far it pulls itself out. The spec has no way to say that a component also sets a theme token as a channel to its children; the read check ignores the write, since it isn't a read.
- **Chains from outside the pilot.** `--ui-accordion-padding`, `--ui-choice-card-padding` and `Button` read `--ui-card-padding` with fallbacks of their own writing. The check holds their `var(--ui-card-padding, ...)` to the spec, but their own tokens stay hand-written until those components join it.

## 8. Cost

- **Code.** `tokens.ts` 131 lines, `build-tokens.mjs` 229, the test 433, the types 36. The spec data is 294 lines across three `api.ts` files, replacing 109 lines in the description and tier tables, which gained 23 to merge the spec in. The three stylesheets are as hand-written as before the pilot: they differ from `2a0a63bb9` only by the two renames, 5 lines.
- **A second source of truth for reads.** The fallback is written twice, in the spec and in the CSS, and the check keeps them equal. Changing a fallback means editing both, where the intake changed one; the check names the lines to change.
- **Spelling, not meaning.** The check compares the text of each call with whitespace normalized, so `var(--ui-x, 0)` and `var(--ui-x, 0px)` differ, and a read through a local (`--_gap: var(--ui-card-gap, ...)` then `var(--_gap)`) is checked where the token is read, not where the local is used. That is the rule `tests/unit/theme-tokens.test.ts` already applies ("every read site uses the same fallback").
- **Time.** `pnpm check-tokens` takes about 0.15s and parses 68 stylesheets.

What the review removed with the intake: one more custom property per read and 34 intake locals set on every Accordion, Card, Dialog and Drawer; the move of 10 reads from a part to the root, which stopped a token set on the part itself from applying; the docs tables hiding the locals and `check-css-vars` exempting their `375px` and `650px` fallbacks; three stylesheets that started with a generated block, listed under `sections` in `scripts/generated-files.json`; and the two `api.ts` class scans (`src/component-api/catalog.ts`, `checkClasses`) skipping `tokens`, since Card's intake selector named `.ui-dialog` and `.ui-drawer`. The spec holds no selector now, so both scans read it again.

## 9. Checks it makes redundant for these components

The generator and the read check make these hold by construction for the piloted tokens. The tests stay, since the other components still need them:

- `tests/unit/theme-tokens.test.ts`: "an optional token has one fallback" (every read must equal the one the spec derives), "an opt-in token says what an unset theme gets" (the resolver refuses an opt-in token without `unset`), "every token has a description and no description is stale" and "every token has a tier, and no tier is stale" (both derived), and the sorted `theme.css` sections.
- `tests/unit/css-properties.test.ts`: the ending rule, since `property` is a closed union. A `part` or `state` word is still free text, so the synonym rules still matter.

Not redundant: global first, scaled tokens, the contrast rules for themes and `tokens.json` types, which are about themes and values, not the spec.

## 10. No other public change

- `node scripts/computed-styles.mjs --ref 2a0a63bb9` (no `--expect`): 0 differences in bootstrap, default, govuk, material and vice-city, every scheme and contrast, and 64 in brutalist and 72 in shadcn, all on the Select page: the group headings of the select picker, which `b2baa5996` on `feat/new-components-and-fixes` changed and the merge brought in. Against `b2baa5996`, which is `2a0a63bb9` plus that commit, every theme has 0 differences.
- No page the audit renders opens a dialog or drawer, so a scratch page also rendered every Card, Dialog, Drawer and Accordion example with each `dialog` open, in every theme, light and dark, plain, with all 34 tokens set to distinct values (under their old names on `2a0a63bb9`'s side), and with `--ui-dialog-divider-border-width: 0` and a zero handle size: 0 differences over 28,612 element snapshots against `2a0a63bb9`'s CSS, once the page had settled for four frames. The same page with the tokens set on one side only showed 9,158 differences, so the page detects a change.
- `tokens.json` differs from `2a0a63bb9` only by the two renamed keys and names and the three descriptions, plus the Drawer description that names `--ui-drawer-block-radius`; the skill references follow it.
- `tests/e2e/themes.spec.ts`, `contrast.spec.ts`, `stress.spec.ts` and `stress-data-display.spec.ts` in Chromium, light and dark, with `--ignore-snapshots`: 265 passed.

## 11. Recommendation

**Extend.** Before 6.0, while names can still move:

1. Move every component's tokens into its `api.ts` with this schema, adding size suffixes (`-small`, `-large`) and exercising modes on Button. The name derivation is the part 6.0 needs most: it turns the naming rules into a type, and the two renames above are the kind of thing it finds.
2. Generate the `theme.css` lines, descriptions and tiers from it, as the pilot does.
3. Check the reads, as the pilot now does: every `var()` of a spec token in the component CSS equals the read the spec derives, no stylesheet reads a component token the spec doesn't define, and every spec token is read. The CSS stays hand-written, with no new locals, no hidden docs rows and no partly generated stylesheets.
4. Settle each component's names and descriptions in the same pass, as the review did for Drawer and Dialog.

Stop instead if the size suffixes and modes don't fit the schema without escape hatches on most entries: the pilot only shows that the plain optional tokens fit, and those are the easy two thirds.
