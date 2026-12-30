# Component API Documentation Guide

How to write the `api.ts` files in `src/component-api/`, which render the API tables of every framework (HTML, Astro, Nunjucks, React, Solid, Svelte and Vue) and the anatomy diagrams.

## Writing descriptions and values

- **Inline code**: Wrap classes, selectors, tags and props in backticks in descriptions and notes. `formatInline` renders them as `<code>` and escapes HTML, so never write `<code>` tags. Link to docs pages with `[label](/components/name)`.
- **Short descriptions**: often a single sentence fragment. Reuse the standard phrases: `The variant to use.`, `The size of the element.`, `Optional colors.` and `The orientation of the element.`
- **Enum values**: `values` maps each value to its class, with the `ui-` prefix and a leading dot (`.ui-primary`), or to `null` when it adds none, which the table shows as `default`. `default` names the value that maps to `null` (`'"medium"'`), except for `as`, `choice`, `color`, `leader`, `popover`, `severity`, `state` and `type`. `tests/unit/naming.test.ts` checks values, defaults and groups against the naming model in [packages/opui/components/AGENTS.md](../../packages/opui/components/AGENTS.md#naming-props-values-and-classes).

`ApiTables` generates the rest: the columns, `default` and `-` in the Default column, and comma-separated types.

## Names

Groups, parts and slots come from closed lists, so a new component can't invent a name for a concept that already has one. `tests/unit/naming.test.ts` checks them, and checks that the lists below and the concept table in `packages/opui/components/AGENTS.md` match its own, so change both together.

- **Groups:** `Alignment`, `Behavior`, `Borders`, `Colors`, `Density`, `Group`, `Label`, `Layout`, `Orientation`, `Overflow`, `Position`, `Severities`, `Shape`, `Sizes`, `State`, `Validation` and `Variants`. An option that fits none of them is grouped under its own name in sentence case (`stickyHeader` in `Sticky header`). Options for one concept share one option with `values` (the ListItem `state` row), since two options never share a group.
- **Part classes:** `.ui-actions`, `.ui-bottom`, `.ui-content`, `.ui-description`, `.ui-end`, `.ui-end-text`, `.ui-field-container`, `.ui-floating`, `.ui-footer`, `.ui-header`, `.ui-heading`, `.ui-icon-checked`, `.ui-icon-complete`, `.ui-icon-unchecked`, `.ui-indicator`, `.ui-input`, `.ui-label`, `.ui-legend`, `.ui-marker`, `.ui-panel`, `.ui-separator`, `.ui-start`, `.ui-start-text`, `.ui-text`, `.ui-top` and `.ui-value`. A part may also be another component's root (the `DrawerHeader` close `.ui-button`). `.ui-card-link` is the one exception.
- **Slots:** `actions`, `bottom`, `close-icon`, `default`, `description`, `end`, `end-text`, `icon-checked`, `icon-complete`, `icon-unchecked`, `indicator`, `label`, `marker`, `separator`, `start`, `start-actions`, `start-text`, `submenu` and `top`. React, Solid and Svelte use the camelCase form (`startText`), so a slot has one name in every framework.

## Data-driven APIs (`api.ts`)

`src/component-api/<folder>/api.ts`, one folder per component, default-exports a `ComponentApi` ([types.ts](types.ts)). [field/api.ts](field/api.ts) and [card/api.ts](card/api.ts) are the reference implementations.

- `component`: (Required) the name shown in tables and `[component-api]` problems, such as `Field` or `TabsItem`, and the component file name in `source`. Props are read from the `Props` type when `component` is the `source` folder's own component, and from the `<component>Props` type otherwise (`TableColumnProps`), so a sub-API never picks up its root's props.
- `source`: the component folder in `packages/opui/components/`. Omit it for CSS-only components, such as `spinner`; every framework then shows the HTML tables plus its `notes`, followed by "There is no {Framework} component.".
- `page`: the docs page slug when it differs from the folder, such as `tabs` for `tabs-item`. The page shows the tables of every `api.ts` whose `page` is its slug, in the order of `apis` in its entry in [pages.ts](pages.ts).
- `hydration`: per-framework props that need a client directive in React, Solid, Svelte or Vue, each with a `description` and an optional `fallback`. They get a marker in the props table. `default` applies to every hydrated framework without its own entry.
- `keyboard`: the keys of an interactive component. See [Keyboard support](#keyboard-support-keyboard).
- `root` and `parts`: structural elements with a `selector` and a `description`, in visual order, since they also drive the `<Anatomy>` diagram and the HTML parts table. `code` overrides the selector shown in the table, such as `<summary>`. A part lists the `props` and `slots` that fill it (kebab-case slot names), plus optional `legacy` aliases and `model`. Set `anchorName` when the part's CSS already sets an `anchor-name`, so `<Anatomy>` keeps it. Set `component` when a sub-component renders the part, such as `"DescriptionListTerm"`. Container parts (`CardHeader`, `AccordionSummary`) always set `component`; a part with its own props or slots also gets its own `api.ts`, like `card-actions`, whose `component` names its root.
- `options`: props and their HTML equivalent (`class` or `attribute`, and a `group` per option). Use `frameworks` to limit an option to some frameworks, such as `["html"]` for a class-only option or `["react"]` for `onValueChange`, and `type` to override the resolved type.
  - An event of the component (`Events` in `types.ts`) is one option per framework with the same description: `onDismiss` in React, `ondismiss` in Svelte and `@dismiss` in Vue, which the props table reads from the `Emits` type.
  - `inherited: true` marks a native attribute the types don't declare, such as an `id` or `name` that `...rest` passes on, and needs a `type`. The props table shows it in every framework that doesn't declare it.
  - Every form control (Checkbox, Radio, Switch and ToggleButton) documents the same pass-through natives as `inherited` rows: `disabled`, `id`, `name`, `required` and `value`. `disabled` and `required` get the `attribute` their stylesheet styles, so the HTML table shows them too. No other native attribute gets a row; the `passThrough` note covers them. A `Field` documents none, since the control inside it is the user's own.
  - `part` is the selector of the part that gets the modifier, such as `input` for the Checkbox `error` option.
  - `htmlDescription` replaces the description in the HTML table, for an option whose HTML use differs, such as a `name` that Astro, Svelte and Vue generate.
  - `cssVar` is the CSS property an option sets, such as `--ui-anchor-position-area` or `font-size`. It can be combined with a class or `values`.
- `elements`: the custom elements the component renders, each with its `tag` and its `members`, the `event`, `method` and `property` rows of the Element table, sorted by name. `tests/unit/elements.test.ts` checks them against the element.
- `slots`: slots that aren't parts, such as `default`.
- `css`: the stylesheets under `packages/opui/css/components/` that style the component, without the extension. Defaults to the kebab-cased `source`. The CSS variables table lists every theme token those files read, with the default from `theme.base.css` and the description from its entry in `src/tokens/sections/`.
- `model`: the bound value, with the Svelte bindables under `frameworks`, held by the part marked `model: true` or the root. `reported` gives the type of the value that `onValueChange` reports in React and Solid when it's narrower than `type`, like Rating's `number`. `pnpm build-components` compiles the framework files from it; the model kinds it supports are `MODEL_KINDS` in `scripts/component-models.ts`, and `pnpm build-components --explain <code>` explains a refusal.
- `notes`: per-framework notes. `default` applies to every framework without its own note, HTML included. For a note that every component framework shares but HTML doesn't, spread `components(note)` from [frameworks.ts](frameworks.ts), imported as `../frameworks.ts` because the search index and skill scripts load `api.ts` in Node. A component that passes unknown attributes to an inner element writes that note with `passThrough(element, root, examples, more)` from the same file: it names the element the attributes go to, the root that gets `class` (`className` in React) and `style` (its element, or its class when the element varies), a few example attributes, and an optional sentence per framework (or `default`) after it.

Prop names and types are read from each framework's types file, Astro and Vue slots from the component source, and Svelte snippets and React and Solid slot props from `types.svelte.ts`, `types.react.ts` and `types.solid.ts`, so they are never written by hand. React, Solid and Svelte get a `children` row when `api.ts` documents a `default` slot and the types don't declare `children`.

`checkApi`, `checkClasses` and `checkExports` in [component-source.ts](../utils/component-source.ts) report every `[component-api]` problem, such as a prop missing from `api.ts` or a class the stylesheets don't have. `tests/unit/component-api.test.ts` runs them in `pnpm test`, and the docs build throws them all at once.

[catalog.ts](catalog.ts) answers what follows from `page`, `source` and `css` and from [pages.ts](pages.ts): the pages, apis, stylesheets, installed files, dependencies, imports and browser features. The site and the tests read it through `catalog.glob.ts`, the Node scripts through `loadCatalog()` in `scripts/catalog.mjs`. Ask it instead of writing the `page` or `css` fallback again, or reading a docs page's source.

## Keyboard support (`keyboard`)

`keyboard` lists what each key does, as `{ description, keys }` rows, one per key or per keys that do the same thing. The docs page renders it with the `KeyboardSupport` partial ([src/docs/components/AGENTS.md](../docs/components/AGENTS.md)), as one table with the same key names and order on every page.

- `keys` come from `KEYS` in [keyboard.ts](keyboard.ts), a closed list in a fixed order; add a key there when a component needs a new one, and write a combination with `" + "`. `checkApi` reports keys and rows that break the list or its order.
- `description` is formatted by `formatInline`. Say where focus is when the key does different things (`On the trigger, ...`), and where focus goes.
- Dialog and Drawer share their rows through `modalKeyboard(name)` from `keyboard.ts`, imported as `../keyboard.ts`.
- Check every row in the browser before writing it: press the keys on the component's fixture page (`/<framework>/test/<component>`) in Chromium. Most of the behavior is native (radio groups, `details`, `dialog`, popovers with `commandfor` and `interestfor`, `select`, range inputs, scroll buttons and markers), so write what the browser does, and name the browser when only Chromium does it or other engines differ.

## Component properties (`custom-properties/<stylesheet>.ts`)

The `--_` custom properties a stylesheet declares are documented per stylesheet, since several APIs share one. `src/component-api/custom-properties/<stylesheet>.ts` default-exports a `CustomProperties` record ([types.ts](types.ts)) with a short `description` and a `kind` per property:

- `input`: a local token to set on the component, such as `--_accent`, `--_size` or `--_motion`.
- `output`: derived from the inputs, the variant or the state, such as `--_bg-color`. Overriding it freezes it in every state.

The Default column comes from the stylesheet: `pnpm build-tokens` writes each property's value or fallback chain to [local-defaults.json](local-defaults.json) (`src/tokens/local-defaults.ts`).

A page shows the table of every stylesheet in the `css` of its `api.ts` files (`pageStylesheets` in [custom-properties.ts](custom-properties.ts)). `tests/unit/custom-properties.test.ts` checks the records against the stylesheets, and fails on a description that restates the default.
