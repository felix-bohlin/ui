# Token spec pilot: Card, Dialog and Drawer

Branch `feat/token-spec-pilot`, from `feat/new-components-and-fixes` at `2a0a63bb9`. The question: should theme tokens come from a per-component spec instead of being written by hand in several places? The pilot moves the 34 theme tokens of Card, Dialog and Drawer to a spec and generates everything else from it, with no public change.

## 1. Verdict

Extend the spec to every component before 6.0, with one change: generate the names, the `theme.css` lines, the descriptions and the tiers, and check the reads in the component CSS against the spec instead of generating a token intake into it.

The spec half pays for itself. All 34 names derive from the naming rules, all 34 descriptions and `theme.css` lines come out byte for byte, `tokens.json` is identical, and adding a token touches two hand-written files instead of four, though with more lines. It also surfaced two names worth settling before 6.0 locks them, three descriptions that are stale or inconsistent and several gaps between the three surfaces.

The intake half works, with 0 computed style differences, but costs more than it gives: one more custom property per read, a union selector that sets Card locals on four components, locals that have to be hidden from the custom properties docs and exempted from `check-css-vars`, three style queries that can't go through it, and three hand-written stylesheets that become partly generated. A check that each `var(--ui-x, ...)` in the CSS equals the read the spec derives catches the same drift without any of that.

## 2. What the pilot built

- **The spec**: a `tokens` field in `src/component-api/{card,dialog,drawer}/api.ts`, typed as `ApiTokens` in `src/component-api/types.ts`. It sits next to `parts` and `root`, which already describe the anatomy the token names use.
- **The resolver**: `src/component-api/tokens.ts` derives each token's name, `theme.css` value, CSS read with its full fallback chain, description, tier, intake local and stylesheet.
- **Descriptions and tiers**: `src/utils/theme-token-descriptions.ts` and `src/utils/theme-token-tiers.ts` merge the resolved tokens into their tables (their 34 entries each removed by hand), so the Theme tokens page, the API tables, `tokens.json` and the skill references read the spec.
- **The generator**: `scripts/build-tokens.mjs` (`pnpm build-tokens`, in `pnpm build` right after `build-icons`) rewrites the Card, Dialog and Drawer sections of `theme.css` and writes a token intake at the top of `card.css`, `dialog.css` and `drawer.css`: a leading `@layer` block of the file's own layer holding one rule. A block of its own, not a first rule in the hand-written block, because Stylelint's `no-duplicate-selectors` flags the intake selector repeated in the same block. `pnpm check-tokens` (in `pnpm check:fast`) fails on a stale file and on a hand-written rule that reads a piloted `--ui-*` token past the intake. The four files are listed under `sections` in `scripts/generated-files.json`. `tests/unit/build-tokens.test.ts` covers it with samples.
- **The intake**: the hand-written CSS reads `--_card-gap`, `--_dialog-padding` and so on. The generated rule sets each local to the token's read, so `--_gap: var(--ui-card-gap, var(--ui-space-4))` became `--_card-gap: var(--ui-card-gap, var(--ui-space-4))` (generated) and `--_gap: var(--_card-gap)` (hand-written).

A Card entry:

```ts
tokens: {
  intake: ":where(.ui-accordion, .ui-card, .ui-dialog, .ui-drawer)",
  list: [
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

which derives `--ui-drawer-shadow`, the `theme.css` line `/* --ui-drawer-shadow: var(--ui-dialog-shadow); */`, the read `var(--ui-drawer-shadow, var(--ui-dialog-shadow, var(--ui-shadow-overlay)))` and the description "Shadow of `Drawer`. When unset, `--ui-dialog-shadow`, then `--ui-shadow-overlay`."

### The schema

| Field                       | Says                                                                                                   | Used by |
| --------------------------- | ------------------------------------------------------------------------------------------------------ | ------- |
| `part`                      | The part the token sets, a word of the name (`actions`, `title`, `handle`)                             | 16      |
| `state`                     | A variant or state, between the part and the ending (`inline` in `--ui-drawer-inline-radius`)          | 1       |
| `property`                  | The ending, a closed union of the endings `tests/unit/css-properties.test.ts` allows                   | 34      |
| `axis`, `max`               | `padding-block`, `margin-block-start`, `block-size`, `max-inline-size`, placed the way CSS places them | 8       |
| `fallback`                  | The CSS the token falls back to, a global, a chain or a literal                                        | 24      |
| `extends`                   | Another spec token: the fallback is that token's whole read                                            | 7       |
| `kind: "opt-in"`, `example` | No fallback, read in a style query; `theme.css` shows the example                                      | 3       |
| `kind: "mode"`, `values`    | Keyword values a style query matches                                                                   | 0       |
| `presence`                  | A style query also tests whether a theme set it at all                                                 | 3       |
| `read`                      | What the CSS reads when it differs from the `theme.css` line                                           | 1       |
| `sheet`                     | The stylesheet whose rules read it, when not the component's own                                       | 4       |
| `tier`                      | Defaults to `component`                                                                                | 0       |
| `description`               | `what`, then a generated "When unset" sentence, then a free `note`; or `text` in full                  | 34      |

A padding pair needs no field of its own: it is three entries, `padding`, and `padding` with `axis: "block"` and `axis: "inline"`, each extending the first (the test's `Panel` sample). The `theme.css` line of a chained token shows the first link (`var(--ui-surface-overlay)`), and the read and the description the whole chain, which is the rule the hand-written lines already followed.

## 3. Adding one token, before and after

A dry run adds an opt-in edge, `--ui-drawer-border-width` with a `0px` fallback, to a scratch copy of each side and counts what a person writes. The CSS that uses it is the same on both sides and left out.

| Step                       | Before (`2a0a63bb9`)                               | After (this branch)                                    |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------------ |
| Spec entry                 | none                                               | 8 lines in `drawer/api.ts`                             |
| `theme.css` commented line | 1 line, by hand, in sorted place                   | generated                                              |
| Description                | 2 lines in `theme-token-descriptions.ts`           | from the spec                                          |
| Tier                       | 1 line in `theme-token-tiers.ts`                   | from the spec (default)                                |
| The read with its fallback | 1 line in `drawer.css`                             | generated in the intake; the hand rule reads the local |
| Hand-written files         | 4 (`theme.css`, `drawer.css`, descriptions, tiers) | 2 (`drawer/api.ts`, `drawer.css`)                      |
| Lines a person writes      | 5, in 4 files                                      | 9, in 2 files (8 in the spec, 1 read)                  |
| Regenerated                | `tokens.json`, skill references                    | the same, plus `theme.css` and the intake              |

Both sides still need the CHANGELOG entry, the What's new note and a theme that sets the token (the global first test), so the spec doesn't change the paperwork rule 8 of the theme fidelity plan lists, only who writes four of its items. A person writes more lines after (the spec entry is 8 lines where the old tables took 4), so the saving isn't typing. It is in review: the name, the fallback in `theme.css`, the fallback in the CSS and the "When unset" sentence can't disagree, and a chain written once (`extends`) can't drift when the token it extends changes its fallback.

## 4. What the schema expresses cleanly, and the escape hatches

Cleanly, with no escape hatch:

- **Names**: 34 of 34 derive from the component, `part`, `state`, `property`, `axis` and `max`. None needed a name written by hand.
- **Fallback chains**: the 7 `extends` chains (Dialog to Card for gap, padding and footer padding; Drawer to Dialog for fill, padding, shadow and title size) and the optional global inside one (`--ui-surface-overlay` to `--ui-surface-raised`) expand to the reads the CSS had, character for character.
- **`theme.css` lines**: 34 of 34, in their sections and order.
- **The "When unset" sentence**: 23 of 34 descriptions are the template's sentence after a free `what`, 17 with a free `note` after it.
- **Opt-in style-query tokens**: the 3 (`--ui-card-title-font-size`, `--ui-dialog-content-font-size`, `--ui-dialog-content-text-color`) go through a local with no fallback, `--_card-title-font-size: var(--ui-card-title-font-size)`, and the hand-written query tests the local. An unset token makes the local guaranteed-invalid, so `style(--_card-title-font-size)` is false exactly when `style(--ui-card-title-font-size)` was.

Escape hatches, with counts:

- **`unset`**, 11 of 34: 3 opt-in tokens, which have no chain to print, and 8 whose prose adds a clause to the chain (`` `0px`: a dialog has no lines ``, "80% of the screen, at most `650px`") or departs from it (`--ui-dialog-gap` names only `--ui-card-gap`, `--ui-dialog-radius` says "dialogs follow `--ui-radius`").
- **`note`**, 17 of 34: free text after the template, mostly which other component reads the token or what a value does.
- **`what`**, 34 of 34: the subject stays free text. The pilot doesn't derive "The fill of the drawer" from `part` and `property`, since that rewrites every description and `tokens.json` with it. The plain cases would derive ("Background of `Drawer`", "Shadow of `Drawer`"), but many subjects name the other components that read the token or the placement it applies to, which a template can't know.
- **`presence`**, 3: `--ui-dialog-divider-border-width`, `--ui-drawer-handle-block-size` and `--ui-drawer-handle-inline-size` are optional tokens with a fallback that a style query also tests for being set at all. A local with a fallback is always set, so those queries keep reading the `--ui-*` token.
- **`read`**, 1: `--ui-drawer-divider-border-width` falls back to the local `--_border-width`, which a page can set on one drawer, while `theme.css` shows `--ui-border-width`.
- **`sheet`**, 4: Dialog and Drawer tokens that `card.css` reads for the shared header and footer rules.
- **`intake`**, 3 hand-written selectors. Card's is the union of the four roots its rules style, since `card.css` styles Accordion, Dialog and Drawer parts too.
- **Modes**: 0 in the pilot. The type has `kind: "mode"` and the resolver treats one like an opt-in token, but nothing exercises it.
- **Size-dependent values** (`-small`, `-large` suffixes the size classes set): 0 in the pilot and not in the schema. Button, Chip, Avatar and Switch need them; that is the next schema question.
- **Computed values** (`color-mix()`, `light-dark()`, contrast clamps): 0 among these fallbacks. A fallback is a CSS string, so one passes through, but the "When unset" sentence would print the expression, so each needs `unset`.

## 5. Naming findings

All 34 names derive from the rules, so none is underivable. Two derive only by bending a rule, and 6.0 will lock them.

1. **`--ui-drawer-radius` and `--ui-drawer-inline-radius`.** The bare name is the radius of a drawer at the block start or end, and the default placement, the inline start, takes `--ui-drawer-inline-radius`. That inverts "the default of a family is the bare name, and modifiers add a suffix". The spec can only derive `-inline-radius` by treating the placement as a `state`, and `inline` then reads like the logical axis it means in `-inline-size` and `-padding-inline`. Material sets the two to different values (`1rem` and `--ui-dialog-radius`), so one token doesn't do. Recommendation: rename `--ui-drawer-radius` to `--ui-drawer-block-radius` before 6.0, so the pair names both placements the same way and neither looks like the default. Not renamed here.
2. **`--ui-drawer-handle-border-color`.** The handle is a bar, `--ui-space-1` by `--ui-space-8` unless a theme sets them, sized by `--ui-drawer-handle-block-size` and `-inline-size` like a box, and colored by a name that says how it is drawn (a `border-block-start`). The naming model names a color by what it paints, whatever draws it ("an icon's color is `-text-color`"), and keeps the border name only for "a line that stands in for a border". Recommendation: rename it `--ui-drawer-handle-bg-color` before 6.0, or, if the handle counts as a line, say so in section 9 next to the `Stepper` and `Timeline` lines. Material is the one theme that sets it.

Other names the spec looked at and keeps:

- `--ui-card-title-font-size` is opt-in (no fallback, read only in a style query) while `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` are optional with a fallback, and the Dialog title doesn't chain to the Card one. The same name shape means two kinds, which `theme.css` doesn't show. The kinds are right (a card heading keeps its own level), so the names stay; the spec's `kind` makes the difference explicit.
- `--ui-card-description-font-size`, `--ui-card-header-gap` and `--ui-card-actions-padding-block` carry the Card name but reach Dialog and Drawer headers and the Dialog footer. That is the family naming the guide allows ("a component token may name the thing it paints"), and why Card's intake selector is a union.
- `--ui-dialog-max-inline-size` and `--ui-dialog-margin-block-start` derive with `max` and `axis: "block-start"`; the size axis comes before `-size` and the margin axis after `-margin`, as in CSS. No change.

Descriptions the spec shows are stale or inconsistent (text only, no API change, but each changes `tokens.json`):

- `--ui-drawer-radius` says "Drawers at the inline start or end stay square". They take `--ui-drawer-inline-radius`.
- `--ui-dialog-gap` says "When unset, `--ui-card-gap`." Every other chain names its last link: "`--ui-card-gap`, then `--ui-space-4`".
- `--ui-dialog-radius` says "dialogs follow `--ui-radius`" where the others say "When unset, `--ui-radius`".

## 6. Gaps the spec makes visible

Observations only; the pilot adds no token.

- **Card has no fill, radius or shadow token**, while Dialog and Drawer each have all three. Card reads `--ui-surface`, `--ui-radius` and `--ui-shadow-elevated` directly, and `--ui-dialog-radius` falls back to `--ui-radius`, not to a Card token, unlike Dialog's gap and padding.
- **Dialog has no edge.** Card has the opt-in `-border-width` and `-border-color` pair, Drawer an edge that is always on in `--ui-border-color-raised`, Dialog neither.
- **Drawer content doesn't follow Dialog content.** Its title chains to `--ui-dialog-title-font-size`, but there is no `--ui-drawer-content-font-size` or `-text-color`, and the Dialog ones don't reach a drawer.
- **Drawer footer has no block padding of its own**: Dialog has `--ui-dialog-footer-padding-block`, Drawer pads its footer with `--ui-drawer-padding` on every side.
- **Parts the API doesn't list.** The names use `title` and `description` (Card), `divider` (Dialog, Drawer) and `handle` (Drawer, a pseudo-element), none of which is a part in an `api.ts`, so `part` is a free word and can't be checked against the anatomy.
- **A token the CSS writes.** `card.css` sets `--ui-card-padding` on `.ui-actions`, so a `Button` in the actions caps how far it pulls itself out. The spec has no way to say that a component also sets a theme token as a channel to its children.
- **Chains from outside the pilot.** `--ui-accordion-padding`, `--ui-choice-card-padding` and `Button` read `--ui-card-padding` with fallbacks of their own writing. They stay hand-written until those components join the spec.

## 7. Cost

- **Indirection.** Every piloted read goes through one more custom property: the token, the intake local, then the local the rules use (`--ui-card-gap` to `--_card-gap` to `--_gap`). Card's intake sets 12 locals on every Accordion, Card, Dialog and Drawer, Dialog's 11 and Drawer's 11.
- **A behavior edge.** The reads of 10 tokens moved from a part to the root: a token set on the part itself (`style="--ui-card-actions-padding-block: 0"` on `.ui-actions`) used to apply and now doesn't, since the root resolves it. No theme, example or stress page does that, and the docs present the tokens as theme tokens, but it is a difference.
- **Docs and checks.** The intake locals would add 34 rows to the custom properties tables, so `declaredCustomProperties` hides them, and `check-css-vars` exempts them from the literal length rule for `375px` and `650px`.
- **Partly generated stylesheets.** `card.css`, `dialog.css` and `drawer.css` now start with a block a person must not edit, found by its layer and selector, with no marker, since the repo writes no generated markers. Each file opens its layer twice.
- **Code.** `tokens.ts` 158 lines, `build-tokens.mjs` 187, the test 398, the types 42. The spec data is 310 lines across three `api.ts` files, replacing 102 lines in the description and tier tables. The three stylesheets grow from 99 changed lines to 139, since the generated intake is longer than the fallbacks the hand-written rules no longer spell out.
- **API scans.** Two checks read every `.ui-*` class an `api.ts` names: the browser features of a docs page (`src/component-api/catalog.ts`) and `checkClasses`. Card's intake selector names `.ui-dialog` and `.ui-drawer`, which put the Dialog features on the Card page until both scans skipped `tokens`. A spec next to the API is read by code that never expected it.
- **Time.** `pnpm check-tokens` takes 0.2s.

## 8. Checks it makes redundant for these components

The generator makes these hold by construction for the piloted tokens. The tests stay, since the other components still need them:

- `tests/unit/theme-tokens.test.ts`: "an optional token has one fallback" (the generator writes the one read), "an opt-in token says what an unset theme gets" (the resolver refuses an opt-in token without `unset`), "every token has a description and no description is stale" and "every token has a tier, and no tier is stale" (both derived), and the sorted `theme.css` sections.
- `tests/unit/css-properties.test.ts`: the ending rule, since `property` is a closed union. A `part` or `state` word is still free text, so the synonym rules still matter.

Not redundant: global first, scaled tokens, the contrast rules for themes and `tokens.json` types, which are about themes and values, not the spec.

## 9. Zero public change

- `node scripts/computed-styles.mjs --ref 2a0a63bb9` (no `--expect`): 0 differences in bootstrap, brutalist, default, govuk, material, shadcn and vice-city, every scheme and contrast.
- No page the audit renders opens a dialog or drawer, so a scratch page also rendered every Card, Dialog, Drawer and Accordion example with each `dialog` open, in every theme, light and dark, plain, with all 34 tokens set to distinct values, and with `--ui-dialog-divider-border-width: 0` and a zero handle size: 0 differences over 28,612 element snapshots against `2a0a63bb9`'s CSS, in two runs, once the page had settled for four frames (before that, the scroll shadows' `scroll-state()` queries flip at random on either side). The same page with the tokens set on one side only showed 653 differences, so the page detects a change.
- `tokens.json` is byte-identical, and the skill references, which read it and the stylesheets' `--ui-*` reads, are unchanged.
- `tests/e2e/themes.spec.ts`, `contrast.spec.ts`, `stress.spec.ts` and `stress-data-display.spec.ts` in Chromium, light and dark, with `--ignore-snapshots`: 265 passed.

## 10. Recommendation

**Extend with changes.** Before 6.0, while names can still move:

1. Move every component's tokens into its `api.ts` with this schema, adding size suffixes (`-small`, `-large`) and exercising modes on Button. The name derivation is the part 6.0 needs most: it turns the naming rules into a type, and the two findings above are the kind of thing it finds.
2. Generate the `theme.css` lines, descriptions and tiers from it, as the pilot does.
3. Replace the generated intake with a check: every `var(--ui-x, ...)` in the component CSS equals the read the spec derives, and every read of a spec token is one the spec knows. The hand-written CSS keeps reading tokens directly, with no new locals, no hidden docs rows and no partly generated stylesheets, and the drift the intake prevents still fails `pnpm check-tokens`.
4. Settle the two names in section 5 and fix the three descriptions in the same pass.

Stop instead if the size suffixes and modes don't fit the schema without escape hatches on most entries: the pilot only shows that the plain optional tokens fit, and those are the easy two thirds.
