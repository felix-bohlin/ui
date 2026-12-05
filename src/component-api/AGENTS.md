# Component API Documentation Guide

This guide defines the standards for documenting component APIs (HTML, Astro, Nunjucks, React, Solid, Svelte and Vue) in `src/component-api/`. Use this as a reference when generating or updating `api.ts` files.

## Checklist for Documentation

When creating or updating a component API, ensure:

- [ ] **File Format**: An `api.ts` data file (see [Data-driven APIs](#data-driven-apis-apits)) in one folder per component, such as `src/component-api/button/api.ts`.
- [ ] **CSS Verified**: `checkApi` checks the classes, `cssVar`s and `anchorName`s against the `css` stylesheets, and `checkClasses` that every stylesheet class is in some `api.ts`.
- [ ] **Inline code**: Wrap classes, selectors, tags and props in backticks in descriptions and notes. `formatInline` renders them as `<code>` and escapes HTML, so never write `<code>` tags. Link to docs pages with `[label](/components/name)`.
- [ ] **Class Prefixing**: Classes in `class` and `values` use the `ui-` prefix and a leading dot (`.ui-primary`).
- [ ] **Baseline value**: Map an enum value that adds no class to `null` in `values` (`values: { end: ".ui-align-end", start: null }`). The table shows it as `default`.
- [ ] **Named default**: An enum names its default value in `default` (`'"medium"'`), and that value maps to `null`. The exceptions are `as`, `type`, `border`, `choice`, `color`, `severity`, `trigger` and free strings. The names and values follow the naming model in [packages/opui/components/AGENTS.md](../../packages/opui/components/AGENTS.md#naming-props-values-and-classes), and `tests/unit/naming.test.ts` checks them.
- [ ] **Standard groups**: Use `Alignment` for `align`, `Colors` for `color`, `Density` for `density`, `Orientation` for `orientation`, `Overflow` for `overflow`, `Position` for `side`, `corner` and `positionArea`, `Severities` for `severity`, `Shape` for `shape`, `Sizes` for `size` and `Variants` for `variant`. Other options use a group from [Names](#names).
- [ ] **Short Descriptions**: All descriptions are very short and concise (often a single sentence fragment). Reuse the standard phrases:
  - `The variant to use.` (for Variants)
  - `The size of the element.` (for Sizes)
  - `Optional colors.` (for Colors)
  - `The orientation of the element.` (for Orientation)

`ApiTables` generates the rest: the column layout and widths, `default` and `-` in the Default column, and comma-separated types.

## Names

Groups, parts and slots come from closed lists, so a new component can't invent a name for a concept that already has one. `tests/unit/naming.test.ts` checks them, and checks that the lists below and the concept table in `packages/opui/components/AGENTS.md` match its own, so change both together.

- **Groups:** `Alignment`, `Behavior`, `Borders`, `Colors`, `Density`, `Group`, `Label`, `Layout`, `Orientation`, `Overflow`, `Position`, `Severities`, `Shape`, `Sizes`, `State`, `Validation` and `Variants`. An option that fits none of them is grouped under its own name in sentence case (`stickyHeader` in `Sticky header`). Options for one concept share one option with `values` (the ListItem `state` row), since two options never share a group.
- **Part classes:** `.ui-actions`, `.ui-bottom`, `.ui-content`, `.ui-description`, `.ui-end`, `.ui-end-text`, `.ui-field-container`, `.ui-floating`, `.ui-footer`, `.ui-header`, `.ui-heading`, `.ui-icon-checked`, `.ui-icon-complete`, `.ui-icon-unchecked`, `.ui-indicator`, `.ui-input`, `.ui-label`, `.ui-legend`, `.ui-marker`, `.ui-panel`, `.ui-separator`, `.ui-start`, `.ui-start-text`, `.ui-text`, `.ui-top` and `.ui-value`. A part may also be another component's root (the `DrawerHeader` close `.ui-button`). `.ui-card-link` is the one exception.
- **Slots:** `actions`, `bottom`, `close-icon`, `default`, `description`, `end`, `end-text`, `icon-checked`, `icon-complete`, `icon-unchecked`, `indicator`, `label`, `marker`, `separator`, `start`, `start-text`, `submenu` and `top`. React and Svelte use the camelCase form (`startText`), so a slot has one name in every framework.

## API tables on a page

The layout shows the tables of every `api.ts` whose `page` is the docs page's slug, so the page imports none:

```
src/component-api/button/
  api.ts
```

Each table is titled by its component's name, such as "Accordion summary API". The page's entry in `src/component-api/pages.ts` sets the order with `apis`, and shows another page's table too when it lists that folder (e.g., Button on the Control group page):

```ts
"control-group": {
  apis: ["control-group", "button"],
  title: "Control group",
},
```

## Data-driven APIs (`api.ts`)

`src/component-api/<slug>/api.ts` default-exports a `ComponentApi` ([types.ts](types.ts)) and replaces the hand-written tables for every framework. [field/api.ts](field/api.ts) is the reference implementation.

- `component`: (Required) the name shown in tables and `[component-api]` problems, such as `Field` or `TabsItem`. It is also the component file name in `source`. Props are read from the `Props` type when `component` is the `source` folder's own component, and from the `<component>Props` type otherwise (`TableColumnProps`), so a sub-API never picks up its root's props.
- `source`: the component folder in `packages/opui/components/`. Omit it for CSS-only components, such as `spinner`; every framework then shows the HTML tables plus its `notes`, followed by "There is no {Framework} component.".
- `page`: the docs page slug when it differs from the folder, such as `tabs` for `tabs-item`. The API index links to it, and the check fails when it does not exist.
- `hydration`: per-framework props that need a client directive in React, Solid, Svelte or Vue, each with a `description` and an optional `fallback`. They get a marker in the props table. `default` applies to every hydrated framework without its own entry.
- `keyboard`: the keys of an interactive component, as `{ description, keys }` rows. See [Keyboard support](#keyboard-support-keyboard).
- `root` and `parts`: structural elements with a `selector` and a `description`. `code` overrides the selector shown in the table, such as `<summary>`. A part lists the `props` and `slots` that fill it (kebab-case slot names), plus optional `legacy` aliases and `model`. Set `anchorName` when the part's CSS already sets an `anchor-name`, so `<Anatomy>` keeps it. Set `component` when a sub-component renders the part, such as `"DescriptionListTerm"`. Container parts (`CardHeader`, `AccordionSummary`) always set `component`; a part with its own props or slots also gets its own `api.ts`, like `card-actions`, whose `component` names its root. Keep parts in visual order; they also drive the `<Anatomy>` diagram and the HTML parts table.
- `options`: props and their HTML equivalent (`class` or `attribute`, `group` for the HTML table). Every option has its own `group`; the check fails when two share one. Use `frameworks` to limit an option to some frameworks, such as `["html"]` for a class-only option or `["react"]` for `onValueChange`, and `type` to override the resolved type.
  - An event of the component (`Events` in `types.ts`) is one option per framework with the same description: `onDismiss` in React, `ondismiss` in Svelte and `@dismiss` in Vue, which the props table reads from the `Emits` type.
  - `inherited: true` marks a native attribute the types don't declare, such as an `id` or `name` that `...rest` passes on, and needs a `type`. The props table shows it in every framework that doesn't declare it, and the check fails when every framework does.
  - Every form control (Checkbox, Radio, Switch and ToggleButton) documents the same pass-through natives as `inherited` rows: `disabled`, `id`, `name`, `required` and `value`. `disabled` and `required` get the `attribute` their stylesheet styles, so the HTML table shows them too. No other native attribute gets a row; the `passThrough` note covers them. A `Field` documents none, since the control inside it is the user's own.
  - `values` maps each value of an enum prop to its modifier, or `null` when the value adds none (shown as `default`). The check fails when the keys don't match the prop's type.
  - `part` is the selector of the part that gets the modifier, such as `input` for the Checkbox `error` option.
  - `htmlDescription` replaces the description in the HTML table, for an option whose HTML use differs, such as a `name` that Astro, Svelte and Vue generate.
  - `cssVar` is the CSS property an option sets, such as `--ui-anchor-position-area` or `font-size`. It can be combined with a class or `values`.
- `elements`: the custom elements the component renders, each with its `tag` and its `members`, the `event`, `method` and `property` rows of the Element table, sorted by name. `tests/unit/elements.test.ts` fails when they leave out a member of the element's `.d.ts` or an event it fires, or when the `api.ts` doesn't name an attribute it reads.
- `slots`: slots that aren't parts, such as `default`.
- `css`: the stylesheets under `packages/opui/css/components/` the component is styled by, without the extension. Defaults to the kebab-cased `source`. The CSS variables table lists every theme token those files read, with the default from `theme.css` and the description from its entry in `src/tokens/sections/`.
- `model`: the bound value. `scripts/build-components.mjs` reads it and the part marked `model: true` (or `root`): a `checked` model on a checkbox and a `value` model on a radio compile to the Svelte bindables the model lists under `frameworks` and to `defineModel` in Vue, a wrapper whose model part is a child component forwards the model to it, a model the component provides through its context compiles to a group with a `change` callback and `defaultValue` and `onValueChange` in React (an array value is tied to `multiple`, also in the Vue generic), a component that reads that context and renders the group's input wires its change to it and binds its own `checked` model when the group has no value, a `value` the component reads to check its own radios (`checked={current === star}` beside `value={star}`) compiles to a radio group with `defaultValue` and `onValueChange` in React, like a group, and a change on each radio that sets the model in Svelte and Vue, and any other model keeps the files hand-written with that as the reason. A `value` model on the component's own input, textarea or select is refused (BC406): the user writes the control in a `Field` and binds it.
- `notes`: per-framework notes. `default` applies to every framework without its own note, HTML included. For a note that every component framework shares but HTML doesn't, spread `components(note)` from [frameworks.ts](frameworks.ts), imported as `../frameworks.ts` because the search index and skill scripts load `api.ts` in Node. A component that passes unknown attributes to an inner element writes that note with `passThrough(element, root, examples, more)` from the same file: it names the element the attributes go to, the root that gets `class` (`className` in React) and `style` (its element, or its class when the element varies), a few example attributes, and an optional sentence per framework (or `default`) after it.

## Keyboard support (`keyboard`)

`keyboard` lists what each key does on an interactive component, one row per key or per keys that do the same thing. The docs page renders it with the `KeyboardSupport` partial ([src/docs/components/AGENTS.md](../docs/components/AGENTS.md)), as one table with the same key names and order on every page.

```ts
keyboard: [
  {
    description:
      "Moves focus to the next checkbox. Every checkbox in a group is a tab stop.",
    keys: ["Tab"],
  },
  {
    description:
      "Checks or unchecks the focused checkbox. An indeterminate checkbox gets checked.",
    keys: ["Space"],
  },
],
```

- `keys` come from `KEYS` in [keyboard.ts](keyboard.ts), a closed list in a fixed order; add a key there when a component needs a new one, and write a combination with `" + "`. `checkApi` reports a key that isn't in `KEYS`, keys or rows out of its order, a key in two rows, a row without keys, an empty `keyboard` and a description that isn't a sentence.
- `description` is formatted by `formatInline`. Say where focus is when the key does different things (`On the trigger, ...`), and where focus goes.
- Dialog and Drawer share their rows through `modalKeyboard(name)` from `keyboard.ts`, imported as `../keyboard.ts`.
- Check every row in the browser before writing it: press the keys on the component's fixture page (`/<framework>/test/<component>`) in Chromium. Most of the behavior is native (radio groups, `details`, `dialog`, popovers with `commandfor` and `interestfor`, `select`, range inputs, scroll buttons and markers), so write what the browser does, and name the browser when only Chromium does it or other engines differ.

## Component properties (`custom-properties/<stylesheet>.ts`)

The `--_` custom properties a stylesheet declares are documented per stylesheet, not per `api.ts`, since several APIs share one stylesheet. `src/component-api/custom-properties/<stylesheet>.ts` default-exports a `CustomProperties` record ([types.ts](types.ts)) with a short `description` and a `kind` per property:

- `input`: a local token to set on the component, such as `--_accent`, `--_size` or `--_motion`.
- `output`: derived from the inputs, the variant or the state, such as `--_bg-color`. Overriding it freezes it in every state.

The Default column comes from the stylesheet: `pnpm build-tokens` writes each property's value or fallback chain to [local-defaults.json](local-defaults.json) (`src/tokens/local-defaults.ts`).

`tests/unit/custom-properties.test.ts` fails when the keys aren't sorted, when a stylesheet declares a `--_` property that isn't documented, documents one it doesn't declare, or isn't shown on any page, and on a description that restates the default. The Component layout renders the table for the page's stylesheets: `pageStylesheets` in [custom-properties.ts](custom-properties.ts) collects the `css` of every `api.ts` whose page is the slug, so a stylesheet shows up on a page as soon as an `api.ts` lists it.

[catalog.ts](catalog.ts) answers what follows from `page`, `source` and `css` and from the page data in [pages.ts](pages.ts): the page of an `api.ts`, the apis, source folders and stylesheets of a page, the page of a component name, and the files a page owns, and for each docs page its name, family, the API tables it shows in order, the files it installs, which page owns a stylesheet, which pages a page depends on and which use it, its imports per framework and its browser features. The site and the tests read it through `catalog.glob.ts`, the Node scripts through `loadCatalog()` in `scripts/catalog.mjs`. Ask it instead of writing the `page` or `css` fallback again, or reading a docs page's source.

Prop names and types are read from each framework's types file (from every member of a union), Astro and Vue slots from the component source, and Svelte snippets and React and Solid slot props from `types.svelte.ts`, `types.react.ts` and `types.solid.ts`, so they are never written by hand. React, Solid and Svelte get a `children` row when `api.ts` documents a `default` slot and the types don't declare `children`. Framework syntax lives in [frameworks.ts](frameworks.ts).

`checkApi`, `checkClasses` and `checkExports` in [component-source.ts](../utils/component-source.ts) return every `[component-api]` problem: a prop or slot missing from `api.ts`, a documented prop, part prop, snippet or slot that isn't in the source, a destructured default that differs from `default`, a class, `cssVar` or `anchorName` that the stylesheets don't have, a stylesheet class that no `api.ts` names, a `source` and `component` that match no component file, and a component exported from a barrel in `packages/opui/<framework>/index.ts` that is neither an `api.ts`'s `component` nor a part's `component`. `tests/unit/component-api.test.ts` runs them over every `api.ts` in `pnpm test`, and the docs build throws them all at once.

The layout renders it on the page its `page` names. `<Anatomy>` finds it from the page slug. `tests/e2e/anatomy.spec.ts` checks every page with `heroAnatomy` for overflow and spacing, and for axe violations on the HTML pages.

Refer to [card/api.ts](card/api.ts) and [field/api.ts](field/api.ts) for the preferred implementations of multi-framework APIs.
