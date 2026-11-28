# Theme fidelity: tokens that let a theme match its reference

The brutalist theme should look like neobrutalism.dev. An audit on 2026-11-28 compared every component with the reference, measured in Chromium (the reference rebuilt from the Tailwind classes of github.com/ekmas/neobrutalism-components and its `globals.css`). What a theme can already reach with existing tokens is done. What is left needs tokens the components don't read yet.

This plan adds them in three steps, and shows where each token also helps the other example themes and other components. neobrutalism-components is "based on shadcn/ui" (its README) and keeps shadcn's spacing classes, so most spacing tokens that bring brutalist closer also bring the shadcn theme closer to ui.shadcn.com. The benefits listed for m3, bootstrap and govuk come from those design systems' published specs, not from a measurement here: step 4 measures them.

## Rules

1. **Optional, and today's value by default.** A component reads `var(--ui-<token>, <what it reads today>)`, and `theme.css` lists the token commented out. No theme changes until it sets the token. This is the rule `token-plan.md` sets for every token added after 6.0.
2. **A role when two or more components share the difference, a component token otherwise.** Never a primitive or a scale step: those feed every derived token, so a change for one theme's look moves everything built on them.
3. **One token per visible difference, not per property.** A 1 to 2px spacing gap stays a gap. The target is about 40 tokens, not the audit's 100.
4. **Names settle before 6.0.0.** Everything here is additive and could ship in 6.x, but once 6.0.0 is out a name can't change until 7.0.
5. **Each token lands with its paperwork:** the read in the component CSS, the commented default in `theme.css`, a description and tier, the CHANGELOG entry and What's new note, and `tokens.json`. The tests already enforce each of these.

## Step 1: shared roles

| Token                                                                      | Read by                                                                                                                         | brutalist                                                 | Also helps                                                                                                                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--ui-surface-overlay` (and `--ui-surface-overlay-image`)                  | Menu, the Select picker, Dialog, Drawer, the FileUpload popover                                                                 | `var(--ui-surface)`: their overlays sit on the page color | m3: menus and dialogs on a surface container, darker than the raised cards. The token review proposed this split (Atlassian's raised vs overlay).                                    |
| `--ui-line-height-small`, `--ui-line-height-caption`                       | every rule that sets `--ui-font-size-small` (13 files) or `--ui-font-size-caption` (18 files); most inherit the 1.5 ratio today | `calc(20 / 14)`, `calc(16 / 12)`                          | shadcn (Tailwind's `text-sm` and `text-xs` pairs), m3 (body medium 14/20, body small 12/16), govuk (small text 16/20). Pairs each size role with its line height, as type scales do. |
| `--ui-selection-bg-color`, `--ui-selection-text-color`, `--ui-caret-color` | `normalize.css` (`::selection`, `caret-color`)                                                                                  | primary selection, text-colored caret                     | any brand theme (bootstrap and m3 tint selection in their references)                                                                                                                |

**How.** Menu, the Select picker, Drawer and the FileUpload popover read the overlay surface where they read `--ui-surface-raised` today, and Dialog sets the elevated background it takes from `card.css` to it. The line-height pair is the bigger edit: each rule that sets one of the two sizes also sets the matching line height. A new unit test enforces the pair, and is fed a rule that breaks it.

## Step 2: component tokens

### Shared by several components or themes (do first)

| Group                                                                             | Tokens                                                                                                                                                  | brutalist                                                                       | Also helps                                                                                                                                                      |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **List items** (Menu, Select picker, List)                                        | `--ui-list-item-size`, `--ui-list-item-radius`, `--ui-list-item-hover-bg-color`, `--ui-list-item-hover-text-color`, `--ui-list-item-hover-border-color` | 36px, 5px radius, solid primary hover with a black border                       | shadcn (32px items, small radius, tonal hover), m3 (48px items). One set reaches three components.                                                              |
| **Menu**                                                                          | `--ui-menu-padding-inline`, `--ui-menu-min-inline-size`                                                                                                 | 0.25rem, 8rem                                                                   | shadcn (`p-1`, `min-w-[8rem]`)                                                                                                                                  |
| **Table** (Table, SortableTable)                                                  | `--ui-table-radius`, `--ui-table-column-border-width`, `--ui-table-cell-padding-block`, `--ui-table-cell-padding-inline`, `--ui-table-header-bg-color`  | 0 radius, no column lines, 1rem cells, header on the page color                 | Every other theme: shadcn, bootstrap, govuk and m3 tables have no vertical lines, and bootstrap and shadcn pad cells 0.5rem. The biggest win outside brutalist. |
| **Card sections** (Card, and the Dialog and Drawer sections styled in `card.css`) | `--ui-card-gap`, `--ui-card-header-gap`, `--ui-card-description-font-size`, `--ui-card-title-font-size`, `--ui-card-actions-padding-block`              | 24px gap, 6px title gap, 14px description, 16px title, no extra footer padding  | shadcn (identical classes), m3 (dialog supporting text 14px)                                                                                                    |
| **Dialog**                                                                        | `--ui-dialog-shadow`, `--ui-dialog-max-inline-size`, `--ui-dialog-margin-block-start`, `--ui-dialog-title-font-size`                                    | its own shadow while other overlays drop theirs, 32rem, centered (`auto`), 18px | shadcn (`shadow-lg` vs `shadow-md`, 32rem, centered), m3 (dialogs a level above menus, 560px, centered), bootstrap (500px)                                      |
| **Drawer**                                                                        | `--ui-drawer-inline-size`, `--ui-drawer-radius`, `--ui-drawer-divider-width`, `--ui-drawer-padding`                                                     | `min(24rem, 75vi)`, 5px on bottom and top drawers, no dividers, 1rem            | shadcn (same sheet and drawer classes), m3 (28px sheet radius), bootstrap (400px offcanvas, no dividers)                                                        |
| **Callout and toast**                                                             | `--ui-callout-bg-color`, `--ui-callout-padding`, `--ui-callout-gap`, `--ui-callout-icon-size`, `--ui-callout-title-font-size`                           | page color, 12px 16px, 12px gap, 16px icon, 14px title                          | shadcn (the same Alert classes). The toast reads them too, since it is a callout.                                                                               |
| **Choice controls** (Checkbox, Radio, Switch, choice card)                        | `--ui-choice-checked-border-color`, `--ui-choice-label-font-weight`, `--ui-radio-checked-bg-color`, `--ui-radio-dot-color`                              | black border when checked, bold labels, an unfilled radio with a black dot      | shadcn and m3 radios are a ring and a dot, not a filled circle; shadcn labels are medium weight                                                                 |
| **Field** (TextField, Textarea, Select, NumberField, OneTimeCode)                 | `--ui-field-gap`, `--ui-field-line-height`, `--ui-field-accent`                                                                                         | 8px label gap, 20px text lines (80px textarea), black focus border              | bootstrap (0.5rem label gap), shadcn (`gap-2`, 20px lines)                                                                                                      |
| **Button** (Button, ControlGroup, StepButton, Copy)                               | `--ui-button-outlined-bg-color`, `--ui-button-icon-size`, `--ui-button-icon-gap`                                                                        | white outlined buttons, 16px icons, 8px gap                                     | shadcn (`size-4` icons, `gap-2`), m3 (18px icons, 8px gap)                                                                                                      |
| **Link**                                                                          | `--ui-underline-thickness` (at rest; the hover one exists)                                                                                              | 2px                                                                             | govuk (a set thickness at rest, a thicker one on hover)                                                                                                         |

### brutalist only (do after, by how visible they are)

- **Tooltip:** `--ui-tooltip-bg-color`, `--ui-tooltip-text-color`, `--ui-tooltip-border-color`, `--ui-tooltip-padding` (white, black border, 6px 12px). shadcn's tooltip padding matches too.
- **Accordion:** `--ui-accordion-summary-bg-color`, `--ui-accordion-summary-text-color`, `--ui-accordion-content-bg-color`, `--ui-accordion-padding` (primary trigger, white panel, 16px).
- **Avatar:** `--ui-avatar-bg-color`, `--ui-avatar-text-color`, `--ui-avatar-ring-color` (white with a black ring). shadcn's avatar fallback is a muted fill, so it gains too.
- **ToggleButton and Chip:** `--ui-toggle-button-shadow`, `--ui-toggle-button-bg-color`, `--ui-chip-shadow`, `--ui-chip-bg-color`, `--ui-chip-padding-inline` (no shadows, white and page-colored fills).
- **Kbd:** split `.ui-kbd` from `.ui-var` first, then `--ui-kbd-bg-color`, `--ui-kbd-text-color`, `--ui-kbd-border-color`, `--ui-kbd-font-family`.
- **Smaller:** Progress height, Spinner opacity, Message border and fill, Stepper and Timeline marker borders, Rating color, Carousel button shape.

## Step 3: modes

A mode token switches a behavior with `@container style()`, like `--ui-button-hover` does today. It is more than a value, so each gets a stress-page case per mode.

| Mode                                                         | Components                                                                                                    | brutalist                                                      | Also helps                                                                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `--ui-state-disabled-style: opacity`                         | Button, ToggleButton, Chip, Range; outlined and text variants grey their text today, filled ones already fade | opacity 0.5, colors kept                                       | bootstrap (0.65), shadcn (0.5) and govuk (0.5) all fade every variant; m3 keeps the grey default. Four of six themes. |
| `--ui-button-hover: none` (a new value of the existing mode) | Button, ControlGroup, StepButton                                                                              | no hover fill; the translate and shadow change carry the hover | themes whose buttons signal hover by movement                                                                         |
| `--ui-button-active-translate`, `--ui-button-active-shadow`  | Button                                                                                                        | a pressed button stays moved, without the shadow               | the pair to the existing `--ui-button-hover-translate` and `--ui-button-hover-shadow`                                 |
| `--ui-checkbox-mark: icon`                                   | Checkbox                                                                                                      | draws `--ui-icon-check` instead of the clip-path tick          | every theme with an icon set: shadcn and brutalist (Lucide), m3 (Material Symbols) get their own check                |
| `--ui-drawer-handle: always`                                 | Drawer                                                                                                        | the handle shows on every pointer                              | shadcn (the vaul handle), m3 (drag handle on sheets)                                                                  |

**Deferred: a focus ring with an offset color.** Their ring is a white gap and a black ring; an outline can't paint the gap. It would move 19 focus-ring reads in 11 files to a box-shadow ring combined with each control's own shadow. Too much risk for one theme; revisit if another theme needs it.

## What stays out

Layout, not tokens: separate ToggleGroup items, joined OneTimeCode cells, boxed List items, Accordion items apart, Message header and footer outside the bubble, the Toast stack, Menu check glyphs, a Skeleton component. The Carousel arrow color needs its own icon layer (the button is a `::scroll-button`, which has no child to color).

## Proving no regressions

1. **Record computed styles** of every element on the stress pages and in every HTML example, for every example theme, in both schemes and both contrast modes, before each step. `token-plan.md` (Order of work) calls for this check for the renames; it doesn't exist yet, so build it once as a script and use it for both.
2. **After each step, compare.** Every theme except brutalist must compute identical styles. brutalist may only change the properties the step names.
3. **Then the visual baselines**, in CI with the `update-snapshots` label, for brutalist only.

## Step 4: other themes adopt

Once a step lands, measure shadcn, m3, bootstrap and govuk against their references the same way and set the new tokens in their files. Each theme's own pass is small, because the tokens exist; the table rows above say what each theme is likely to set.

## Order and cost

| Step                                | Tokens   | Files                                       | Notes                                  |
| ----------------------------------- | -------- | ------------------------------------------- | -------------------------------------- |
| 0. Computed-style script            | none     | 1 script and its test                       | reused by the token plan               |
| 1. Shared roles                     | 6        | about 35 (the line-height pairs touch most) | biggest effect per token               |
| 2a. Shared component tokens         | about 40 | about 15 component files                    | Table, List items, Card sections first |
| 2b. brutalist-only component tokens | about 25 | about 12                                    | by visibility; can wait for 6.x        |
| 3. Modes                            | 5        | about 6                                     | each with stress-page cases            |
| 4. Other themes                     | none new | 4 theme files                               | one audit per theme                    |

## Open decisions

- **Callout severities.** Their alerts all look the same (page color, black text); ours tint by severity. Neutral severity colors would need three more tokens and change a design choice, not just a value.
- **Select trigger.** Their Select trigger is solid primary, their NativeSelect white. Ours is one select: pick which one brutalist matches.
- **Before or after 6.0.0.** Steps 1, 2a and 3 should settle their names before the release; 2b can follow in 6.x.
