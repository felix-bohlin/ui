# Component Documentation & Refactoring Guide

This document is the definitive guide for creating and refactoring component documentation pages. It outlines the patterns, components, and research steps required to ensure consistency and maintainability across the site.

## 0. Architecture at a Glance

The docs site uses **URL-based framework routing**, not client-side toggling:

- Every framework lives under its own URL prefix (e.g. `/html/components/button`, `/astro/components/button`).
- The pages live under `src/pages/[framework]/` and get one route per framework from `frameworkPaths()` in [src/utils/framework.js](../../utils/framework.js). The default framework (`html`) has a prefix too.
- Legacy unprefixed paths (e.g. `/components/button`) are 301-equivalent meta-refresh pages that point at the default framework variant, declared via the `redirects` map in [astro.config.mjs](../../../astro.config.mjs). The map is built by enumerating component and guide slugs from `src/docs/`, so adding a new component or guide page automatically gets a redirect.
- The active framework is exposed server-side as `Astro.locals.framework`, set by [src/middleware.ts](../../middleware.ts) from the URL prefix.
- Each per-component documentation file is rendered **once per framework**. `<Conditional>`, `<Example>`, and `<ComponentAPI>` read `Astro.locals.framework` and emit only the matching slot.

Practical implication: **author each page once with all framework slots populated.** The router and these components decide what gets rendered for any given URL.

## 1. Sources for a page

A page documents what these files hold:

- **Component source**, `packages/opui/components/[Name]/[Name].astro`: the props and their defaults, the default HTML structure and class names, and the parts (`CardHeader`, `AccordionSummary`) of a container or the slots (`label`, `end-text`) of a form control.
- **CSS**, `packages/opui/css/components/[name].css`: the modifier classes (`.ui-filled`, `.ui-outlined`, `.ui-small`), the modern CSS features the Browser support chips count, and the part classes (the `parts` in `api.ts`, which drive the `anatomy` diagram).
- **API metadata**, `src/component-api/[name]/api.ts`. When it doesn't exist, create it from those props, parts and slots, following [src/component-api/AGENTS.md](../../component-api/AGENTS.md). Props and slots are read from the component source, so `pnpm test` and the build fail when `api.ts` and the source disagree.
- **Dependencies**: the pages of the controls a `Field` holds (number field, range, select, text field, textarea) depend on `field.css`, the Field's stylesheet, and the control's own stylesheet (`range.css`, `select.css`, `step-button.css`, `textarea.css`), field groups (`Checkbox`, `Radio`, `Switch` inside `Fieldset`/`FieldGroup`) on `form.css`, and popover-based components (`Menu`, a select in a `Field`) usually on `list.css`.
- **A similar page**, such as `src/docs/components/accordion.astro`, for UI and content parity.

## 2. File Structure & Location

- **Documentation Modules**: `src/docs/components/[name].astro` (lowercase, kebab-case). These are shared per-component modules consumed by the dynamic route shell.
- **Route Shell** (do not edit per-component): [`src/pages/[framework]/components/[component].astro`](../../pages/%5Bframework%5D/components/%5Bcomponent%5D.astro) generates one route per (framework × component) and delegates to `src/docs/components/[name].astro`.
- **Example Files**: For each component, create a directory: `src/component-examples/[component]/`.
  - `Basics.astro`, `Basics.html`, `Basics.react.tsx`, `Basics.solid.tsx`, `Basics.svelte` and `Basics.vue`, one per framework in `FRAMEWORKS` ([src/utils/framework.js](../../utils/framework.js)). Write the `.astro` file: `pnpm build-examples` ([scripts/build-examples.mjs](../../../scripts/build-examples.mjs)) writes the others from it, `pnpm build` runs it first, and `pnpm check-examples` (part of `pnpm check:fast`) fails on a stale file. A file written by hand is listed with its reason in [scripts/hand-written-examples.json](../../../scripts/hand-written-examples.json), such as the React, Svelte and Vue files of an example with a client `<script>`. An example takes at most scripts without attributes or imports and `<style is:global>` blocks at its top level, and no comment directly inside a component, which the Astro compiler drops. Every example has a file for each framework its component ships: `pnpm check-components` fails when one is missing, except for the examples in `FRAMEWORK_AGNOSTIC_EXAMPLES` and the HTML file of a `*Code` override, and the parity test compares them.
  - `Variants.astro`, `Variants.html`, `Variants.react.tsx`, `Variants.svelte`, `Variants.vue`, etc.
- **Partials**: `src/docs/components/partials/[Name].astro` holds prose that several pages share, such as `ValidationNotes` and `LabelAlignment`. Give a partial props for the words that differ per page, and write it once with `<PropOrClass>` and `<Conditional>`. `Usage` and `KeyboardSupport` render the sections every component page shares (see 5.7 and 5.8).
- **Page data**, `src/component-api/pages.ts`: the page's entry, which the catalog reads (see 4.1).
- **Checks**: `pnpm check-components` checks the example files (names, React default exports and `"use client"`, outer wrappers, and that a page shows each one through `<AutoExample>` or an import). `tests/unit/docs-pages.test.ts` checks the pages (links, section headings, examples in sections, the anatomy slot, callouts, `<Conditional>` tags and the examples the agent skill shows), `tests/unit/catalog.test.ts` the page data, `tests/unit/parity.test.ts` that decorative SVGs are hidden, and `tests/unit/default-icons.test.ts` that a page names each icon token an empty `svg` shows, through the `DefaultIcon` partial.
- **Code files**: If a code snippet needs to differ from the rendered preview (e.g., to hide documentation-specific scripts or wrappers), add a file with a `Code` suffix, such as `SizesCode.astro`, which `pnpm build-examples` turns into the other formats like any example. `<AutoExample>` shows it in the code tab instead of the preview's source.

## 3. Implementation Pattern: Externalized Examples

Inline HTML/Astro code examples live in `src/component-examples/`. The active framework is determined by URL routing, and `<Example>` server-renders only the matching slot - but you still author all framework slots in the page so every variant can be served.

### 3.1 Basic Page Template

Every component module lives under `src/docs/components/` and uses the `Component` layout. The standard pattern uses `<AutoExample>` and the layout's catalog lookups, all keyed off the page's slug, its file name, so adding a new section or framework is a filesystem operation, not an import-list edit. Give the page an entry in `src/component-api/pages.ts` (see 4.1):

```astro
---
import Component from "../../layouts/Component.astro"
import DocLink from "../../components/DocLink.astro"
import AutoExample from "../../components/AutoExample.astro"
---

<Component>
  <Fragment slot="preamble">
    Brief description. See also:
    <DocLink href="/components/related" class="ui-link">Related</DocLink>.
  </Fragment>

  <section id="basics">
    <h2>Basics</h2>
    <AutoExample name="Basics" row />
  </section>
</Component>
```

What the conventions handle automatically:

- **`<AutoExample name="Basics">`** globs `src/component-examples/<slug>/Basics.{astro,html,react.tsx,svelte,vue}` for every framework registered in `FRAMEWORKS` ([src/utils/framework.js](../../utils/framework.js)). Drop a file in the right folder and the section picks it up. A page that ships for a framework fails to build when an example has no file for it, unless the example is listed in `FRAMEWORK_AGNOSTIC_EXAMPLES` (same file): those have only the `.html` file, and every framework page shows it. Typography's `Default` is one, since rich text from a CMS arrives as an HTML string.
- **The title, API tables, Browser support, Installation and the sidebar group** come from the catalog (`src/component-api/catalog.ts`), which reads the page's entry in `src/component-api/pages.ts` and the `api.ts` files whose `page` is the slug.
- The layout sets `Astro.locals.componentSlug` to the slug, which `<AutoExample>` reads - so each example only repeats `name`, never the slug.

CSS imports use the `@opui/css/...` package alias. UI-component imports use the package, as readers do (e.g. `import { Button } from "opui-css/astro"`). Avoid hand-rolled relative paths into the package.

#### When to fall back to manual `<Example>`

`<AutoExample>` covers the common case (file-per-framework with matching basenames), shows a `<Name>Code.<ext>` file in the code tab when one exists, and forwards a `slot="controls"` child for interactive switches. Use the manual `<Example>` form when a section needs a `code-js` slot (JS-driven demos).

The manual form:

```astro
<Example column>
  <Example.Preview slot="preview-astro" code={ExampleBasics} />
  <Example.Preview slot="preview-html" code={ExampleBasicsHTML} />
  <Example.Code slot="code-astro" code={ExampleBasicsCodeAstro} />
</Example>
```

### 3.2 Section order

The `Component` layout renders a page in this order. Only the default slot is ordered by the page itself; the rest is placed by the layout, wherever the slot sits in the source.

1. `title` and `preamble`. Not every page needs a preamble. Use it for a short description, and name the close sibling when there is one (Chip vs Button, Dialog vs Drawer, Menu vs Select, Switch vs Checkbox vs Toggle, Tabs vs Toggle group), linked both ways with `<DocLink>`. The full guidance goes in the `usage` slot.
2. Browser support chips (`featuresOf` in the catalog).
3. The `anatomy` slot, when `heroAnatomy` is set.
4. On the Astro, Nunjucks, React, Solid, Svelte and Vue pages, Installation (the catalog's `installOf` and `importsOf`, and the `installation` slot), with a Command tab (the install command and the import line) and a Manual tab (the CSS files), then the `usage` slot, as "Usage" (see 5.7). Usage comes before the examples, so readers know they're on the right page before they read how to set it up, and starts collapsed, so the examples stay close to the top.
5. The default slot, in this order. Skip what doesn't apply:
   1. Basics: the plain component, usually under `<section id="basics"><h2>Basics</h2>`.
   2. Variants, colors and severities.
   3. Sizes and density.
   4. Parts and content: labels, icons, slots, affixes.
   5. States: disabled, required, invalid, validation.
   6. Layout: spread, orientation, alignment, overflow.
   7. Composition and special cases: groups, advanced examples, related notes.
6. The `accessibility` slot, as "Accessibility", with the Keyboard support table last (see 5.8).
7. The `anatomy` slot as "Anatomy", when `heroAnatomy` isn't set.
8. The API tables (the catalog's `shownApisOf`).
9. The `under-the-hood` slot, as "Under the hood".
10. Browser support, Installation on the HTML pages (the catalog's `installOf` and the `installation` slot), Used in blocks (the blocks in `src/blocks/` whose markup has the root class of an `api.ts` on the page), See also (`seeAlsoLinks`) and Changelog (the What's new callout with the notes from `src/utils/whats-new.ts`, then a "Migrating from 5.x" callout with the notes that start with `Breaking:`, collapsed after five and linked to the matching section of the migration guide, then the `changelogPaths` commits).

## 4. Layout Props & Slots

The `Component` layout ([src/layouts/Component.astro](../../layouts/Component.astro)) provides the following inputs:

### 4.1 Page data

Each page has an entry in `src/component-api/pages.ts`, keyed by its slug, the file name. The catalog (`src/component-api/catalog.ts`) reads it in the site and in the Node scripts, so the sidebar, the layout, the search index, the agent skill and the checks agree, and no module reads it back from the page source.

- `title`: (Required) The page heading, and the name the sidebar, the search index, the API index and the agent skill use.
- `apis`: (Optional) The `api.ts` folders in the order the page shows their tables, such as `["control-group", "button"]`. List one of another page to show its table too, as Checkbox does with `field-group`. The page's own `api.ts` files not listed follow, by folder. Each table is titled by its component's name, such as "Accordion summary API".
- `base`: (Optional) The slug of the page whose component this page's control goes in, such as `field` on the Text field page. Its component joins the page's own in the Installation import line and in the agent skill reference, and the sidebar lists the page under that page's group, such as Fields.
- `examples`: (Optional) The examples the agent skill reference shows. Defaults to `["Basics"]`. Each must be an `<AutoExample>` on the page.
- `features`: (Optional) The exceptions to the computed Browser support: `core` adds ids the page gets from the core sheets, `ignore` drops ids its stylesheets use that the page doesn't rely on.
- `fallbacks`: (Optional) `{ [id]: sentence }`, rendered under the chips in Browser support: for each id of the page some browser lacks, what the component does without it. Read it off the component CSS, `packages/opui/css/compat/` and the features data, check it in the browser when you can, and say it plainly: what still works and what's missing ("Without `overlay`, the page can cover the menu while it fades out."), never more than the CSS does. Backticks and `[label](/path)` links are formatted by `formatInline`. `pnpm check-browser-support` checks which ids need one.
- `uses`: (Optional) The `api.ts` folders of other pages whose components and elements the page's examples use without showing their tables, such as `character-count` on the Textarea page. Their components join the import line and their elements the installed files.

Browser support shows `featuresOf(slug)` from the catalog: the modern features the component's own CSS relies on, the ones a reader would check before adopting it. It finds them in the stylesheets of the page's `api.ts` files, in the rules its HTML examples and `api.ts` classes can match, with the patterns in `packages/opui/scripts/features.mjs`, and in the HTML of its examples (`HTML_FEATURES` in `src/component-api/browser-features.mjs`), then applies the page's `features` exceptions. The chips of every page also count `SHARED_FEATURES` in [src/utils/browser-support.ts](../../utils/browser-support.ts), the features of the theme and the core sheets that the browser support guide lists under Shared features, so the versions show the true minimum: `cascade-layers`, `nesting` and `oklab` have no pattern, and `color-mix`, `light-dark` and `relative-color` count where the component's own CSS uses them. The patterns leave out the library-wide basics every stylesheet shares, even when an Under the hood step tags them in its `features`: logical margins, insets and sizes (`logical-properties` stands for `overflow-block` and `overflow-inline`, which pages list), `:focus-visible` (`focus-visible`), `forced-colors`, masks (`masks`), `overscroll-behavior`, `appearance`, `aspect-ratio`, `::backdrop` (`backdrop`), the individual transform properties (`individual-transforms`) and the viewport unit variants (`viewport-unit-variants`), and long-settled features such as `:not()`, `clip-path`, `grid`, `flexbox-gap`, `isolation`, `object-fit`, `min-max-clamp` and `sticky-positioning`. Widely available features that still date a component, such as `container-queries`, `overflow-clip` and `scroll-snap`, have patterns. `pnpm check-browser-support` checks the ids and the exceptions.

Installation lists the stylesheets of the `api.ts` files the page shows and the elements of its own and the ones it `uses`: the stylesheet named after its first component, its other stylesheets, each followed by its element, its other elements, and then the stylesheets another page owns, under Dependencies. A page owns the stylesheet named after it or after one of its source folders. A family's `base` page leaves a member's stylesheet, and the stylesheets that member depends on, to the member's page, so the Field page installs only `field.css`. Of two pages that need each other's stylesheets, only the one whose first component needs the other's depends on it, so Menu depends on List and not the other way round; the catalog throws when both or neither do, and `tests/unit/catalog.test.ts` fails when a page depends on itself through other pages. The import line names the page's components, the parts on its page and the components it `uses` that the framework exports, and its `base` page's component.

### 4.2 Props

- `changelogPaths`: (Optional) Array of `{ path, type }` entries the per-component changelog follows on top of the files the page owns. The layout already follows those (`filesOf` in [src/component-api/catalog.ts](../../component-api/catalog.ts)): the page, its examples, its `api.ts` folders, its component folders and elements, and the stylesheets named after the page or one of its components. Add only what that leaves out, such as a component of another page or the paths the page had before a rename.
- `heroAnatomy`: (Optional) Renders the `anatomy` slot at the top of the page, above the content, instead of in its own section.
- `installationSnippets`: (Optional) Array of `{ title, code, lang }` objects, extra Installation files after the catalog's, such as the theme tokens snippet on the Callout page.
- `overline`: (Optional) Sidebar/breadcrumb overline. Defaults to `"Components"`.
- `seeAlsoLinks`: (Optional) Array of `{ name, href }` entries rendered in a "See also" section.
- `showToc`: (Optional) Shows the table of contents. Defaults to `true`.
- `description`, `image`: (Optional) Page meta. `description` defaults to the `preamble` text.

### 4.3 Slots

- `title`: (Optional) The page heading, on a page without page data, such as the components index. A component page takes its `title` from `src/component-api/pages.ts`.
- `preamble`: (Optional) Introductory text.
- `default`: Main documentation content.
- `anatomy`: (Optional) An `<Anatomy>` diagram of the component's parts (see 5.4).
- `usage`: (Required on component pages) The `Usage` partial with "When to use" and "When not to use" (see 5.7).
- `accessibility`: (Optional) Accessibility notes and the `KeyboardSupport` partial (see 5.8).
- `installation`: (Optional) Extra context above installation tabs.
- `under-the-hood`: (Optional) Rendered as "Under the hood", after the API tables.

## 5. Components & Patterns

### 5.1 `<Example>` and Demos

- **Layout**: Use `row` or `column`. Use `centered` to center items, `spacious` for more padding. Use `wide` to let the example fill the content column past the `80ch` measure the text keeps (any direct child of a section can opt in with the `is-wide` class).
- **Preview**: Use `Example.Preview` with `slot="preview-html"` or `slot="preview-astro"`.
- **Code**: Use `Example.Code` with `slot="code-html"` or `slot="code-astro"`. The HTML route falls back to the prettified preview HTML when `code-html` isn't authored, so an explicit `code-html` is only needed when the snippet must differ from the rendered preview (e.g., to hide doc-only wrappers - see the `*Code.astro` pattern in §2). Use `slot="code-js"` for JS-driven demos where the source is JavaScript regardless of the active framework.
- **Controls**: Use `slot="controls"` for interactive elements (like `UISwitch`) that control the preview state.

### 5.2 API Documentation

Don't hardcode API tables. Describe the component once in `src/component-api/<slug>/api.ts` ([src/component-api/AGENTS.md](../../component-api/AGENTS.md)). The layout shows the tables of every `api.ts` whose `page` is the slug, in the order of `apis` in the page's entry in `src/component-api/pages.ts`.

- One `api.ts` renders the props, slots and parts tables for every framework, the HTML modifiers table, and the `<Anatomy>` diagram.
- Keep descriptions short. Use backticks for classes, props and selectors; they are formatted by `formatInline`.

### 5.3 `<UICallout>` (Alerts & Info)

- **Severity**: `info`, `success`, `warning`, `critical`, `neutral`, or none for a plain surface.
- **Parts**: Add `<UICalloutIcon />` for the severity icon, and put the text in `<UICalloutContent>`, with an optional plain heading such as `<h3>` first.
- **Wrapping**: in `<div class="ui-not-rich-text">` (or an `Anatomy`); `tests/unit/docs-pages.test.ts` checks it.
- **Content**: If multiple paragraphs/lists, wrap content in `<div class="ui-rich-text">`.

### 5.4 Anatomy Section

Use the `anatomy` slot with the `<Anatomy>` component ([src/components/Anatomy.astro](../../components/Anatomy.astro)) to draw the component's parts.

- **Data-driven**: The diagram reads `root` and `parts` from the component's `api.ts` ([src/component-api/AGENTS.md](../../component-api/AGENTS.md)), found from the page `slug`. Every part needs a `selector` that matches inside the rendered instance; keep parts in visual order. Pass `api={...}` when the diagram documents another component's parts, such as `listItemApi` on the List page.
- **Subject**: Wrap one instance of the UI component from `opui-css/astro` in `<Anatomy>`. Fill every part so each one has a box to frame, and use props or inline `style` to keep normally hidden parts visible (e.g. `open` on Accordion, `--_button-disabled-opacity: 1` on Carousel).
- **Only Astro**: The subject is rendered once and shown on every framework page.
- **Sizing**: Constrain the subject with `style` (e.g. `inline-size: 18rem`) when it would otherwise stretch, and use `zoom` for small components.
- **Placement**: Set `heroAnatomy` on `<Component>` to render the diagram at the top of the page instead of in an "Anatomy" section.
- **Checks**: `tests/e2e/anatomy.spec.ts` checks every `heroAnatomy` page for overflow and spacing at 390, 920 and 1280px, and for axe violations on the HTML pages.

```astro
<Fragment slot="anatomy">
  <Anatomy>
    <UIAccordion open variant="outlined">
      <UIAccordionSummary>Accordion title</UIAccordionSummary>
      <UIAccordionContent><p>Supporting text.</p></UIAccordionContent>
      <UIAccordionActions>
        <UIButton>Agree</UIButton>
      </UIAccordionActions>
    </UIAccordion>
  </Anatomy>
</Fragment>
```

### 5.5 Interactivity (JavaScript)

Place logic in a `<script>` tag.

- Use specific IDs to avoid global conflicts. Name ids in examples `<slug>-<example>-<n>`, with an optional part suffix (`dialog-basics-1-title`) and, for a part of a list item, its index (`file-upload-items-1-label-0`), and use the same ids in every format. The parity test checks this, skipping ids that components generate. In the HTML examples, `pnpm build-examples` numbers the ids components generate in document order after the numbers the example writes itself, and `tests/unit/example-ids.test.ts` checks that every id in them is unique, resolves and belongs to one component instance.
- The HTML example gets each `<script>` without its types in its own `<script type="module">`, after one module that imports the custom elements and helpers its components render, less a module the `<script>` imports from `opui-css` itself. Write the React, Solid, Svelte and Vue versions of a script example by hand, with state where the `<script>` changes the DOM.
- The site uses cross-document view transitions (`@view-transition` in `base.css`), not `<ClientRouter>`, so scripts run on every page load. Do not listen for `astro:after-swap`.

### 5.6 `<Conditional>` (Framework-Specific Content)

Use `<Conditional>` to display different text or HTML content for different frameworks. This is ideal for descriptions or instructions that only apply to a specific framework (e.g., explaining an `aria-label` attribute for HTML vs. a `label` prop for Astro).

- **Slots**: Named after the framework ids defined in `FRAMEWORKS` ([src/utils/framework.js](../../utils/framework.js)). Today: `html`, `astro`, `nunjucks`, `react`, `solid`, `svelte`, `vue`. `components` holds the text Astro, Nunjucks, React, Solid, Svelte and Vue share, and is never shown on HTML pages. A Nunjucks page without a `nunjucks` slot shows the `astro` one, since both render on the server and leave the rest to a client script.
- **Props**: `as` (optional), the wrapper tag: `span` (the default) for inline text, `p` for a paragraph of text, `div` around block content, which `tests/unit/docs-pages.test.ts` requires.
- **Resolution**: Server-rendered. The component reads `Astro.locals.framework` (driven by URL routing) and emits only one slot: the active framework's, then `components` on every framework except HTML, then the default framework's (`html`).
- **One copy per wording**: Write the shared text once in `components` and the HTML text in `html`. Give a framework its own slot only where its text must differ, such as a `bind:group` note for Svelte, `v-model` for Vue, `className` or `children` for React, or a slot, prop or snippet that each framework names differently.

```astro
<Conditional as="p">
  <Fragment slot="components">
    Choose between four sizes with the <code>size</code> prop:
    <code>x-small</code>, <code>small</code>, <code>medium</code> (the default)
    and <code>large</code>.
  </Fragment>
  <Fragment slot="html">
    Choose between four sizes: <code>.ui-x-small</code>, <code>.ui-small</code>,
    default and <code>.ui-large</code>.
  </Fragment>
</Conditional>
```

For a sentence that only differs by the prop and the class it names, use `<PropOrClass>` ([src/components/PropOrClass.astro](../../components/PropOrClass.astro)) inline instead, so the sentence is written once. It renders `prop` in a `<code>` on Astro, React, Solid, Svelte and Vue pages and `class` on HTML pages:

```astro
<p>
  Use <PropOrClass prop='variant="filled"' class=".ui-filled" /> to fill the
  selected tab with the primary color.
</p>
```

### 5.7 Usage

Every component page fills the `usage` slot with the `Usage` partial ([partials/Usage.astro](partials/Usage.astro)). The layout renders it as a collapsed "Usage" accordion after the preamble and the hero anatomy (a link to `#when-to-use` or `#when-not-to-use` opens it), and the partial adds the "When to use" and "When not to use" headings. Each `<li slot="when">` and `<li slot="when-not">` is one item:

```astro
<Usage slot="usage">
  <li slot="when">
    A question or a short task that needs the user's full attention, like
    renaming a file.
  </li>
  <li slot="when">
    Confirming a destructive action, in an
    <a href="#alert-dialog">alert dialog</a>.
  </li>
  <li slot="when-not">
    Navigation, filters or side content. Use a
    <DocLink href="/components/drawer">Drawer</DocLink>.
  </li>
  <li slot="when-not">Long or complex tasks. Give them a page of their own.</li>
</Usage>
```

- Two or three items per list. `tests/unit/docs-sections.test.ts` counts them on every page.
- An item is a situation, with an example after "like", and links the section of the page that shows it.
- A "When not to use" item names the situation, then the alternative: "Use a [Drawer]." Link it with `<DocLink>`, and give the sibling page the reverse item.
- When an item rests on behavior, such as a drawer making the page behind it inert, check it.
- The layout and the partials own the `usage`, `when-to-use`, `when-not-to-use` and `keyboard-support` ids. The test fails when a page writes one.

### 5.8 Accessibility and keyboard support

- The `accessibility` slot holds what's specific to the component: how it gets its name, the roles it renders and what a screen reader gets from it. Leave the slot out when there's nothing specific to say. Check claims in the accessibility tree (Chromium DevTools, or `Accessibility.getFullAXTree` over CDP in Playwright), and say "Chromium" when that's the only browser you checked.
- Interactive components list their keys in their `api.ts` (`keyboard`, see [src/component-api/AGENTS.md](../../component-api/AGENTS.md#keyboard-support-keyboard)). Render them with `<KeyboardSupport />` ([partials/KeyboardSupport.astro](partials/KeyboardSupport.astro)), last in the `accessibility` slot. It adds the "Keyboard support" heading and a Key and Function table, and reads the `api.ts` of the page slug. Pass `api={...}` when the keys sit on another one, like `toggleGroupApi` on the Toggle page. Its children go between the heading and the table, for a note such as "These are Chromium's keys".
- Never hand-write a keyboard list or a `<kbd>` table. `tests/unit/docs-sections.test.ts` fails when a page doesn't render the keyboard data of its `api.ts`, or renders `<KeyboardSupport />` without any.

## 6. Content Generation & Best Practices

- **Analytical Examples**: Show sections for each major variant, size, and state found in CSS/source.
- **Section Length**: Section text is at most two short sentences: the default and the class or prop that changes it ("The select is outlined by default. Use `.ui-filled` for a filled background."), or a required JS import or accessibility attribute. Never list values the example shows, explain how the CSS works or say why. The same goes for Usage items, Accessibility bullets and the preamble.
- **Current Facts Only**: Docs say what is true now, not what changed or when ("v6 renamed them all"). Version history belongs in the migration guide, the changelog and the What's new and Migrating callouts.
- **Modifier Descriptions**: Section descriptions should focus on **actionable modifiers** (props or CSS classes).
  - **Include** when explaining how to change the component (e.g., "Set the `orientation` prop to change the control group layout").
  - **Omit** when the heading is self-explanatory and the configuration is static or default (e.g., "Image", "Letter", or "Icon" sections for an Avatar). If the section merely showcases a built-in capability without requiring specific prop-based modification logic to understand, skip the description to avoid "stating the obvious."
  - **Framework-Specific Counterparts**: Descriptions should always have framework-specific counterparts when referring to implementation details (like props vs. classes). Use the `<Conditional>` component (or `<PropOrClass>` for a single prop or class) to ensure the technical guidance matches the active framework's URL.
- **Functional Parity**: The hand-written React, Solid, Svelte and Vue versions of a script example do what its `<script>` does, so every format results in the same visual and functional output in its preview. `tests/unit/example-scripts.test.ts` checks that an HTML example imports the modules its markup needs.
- **Code Example Intent**: Code examples should be **sparse and minimal**. Focus on highlighting the most important change or point of the demo rather than being an exhaustive mirror of the preview's implementation.
- **No Fluff**: Stick to direct, technical descriptions. No conversational filler.
- **No Prohibitions**: Show what the user can do. Leave out "don't do this" notes about things the page doesn't cover or that point away from the topic, like "Don't add `role="region"` to the content". The "When not to use" list in Usage is the exception, and each of its items says what to use instead.
- **Alphabetical Order**: Organize imports alphabetically where possible. `pnpm check-components` checks the order of the props of a component in an example.

## 7. Key Learnings & Debugging

- **Framework Routing**: Every framework lives under its own prefix (e.g. `/html/components/button`, `/astro/components/button`). The active framework comes from `Astro.locals.framework` and flows into `<Conditional>`, `<Example>`, and `<ComponentAPI>` automatically. Legacy unprefixed URLs redirect to the default framework variant.
- **Adding a New Framework**: Add the id to `FRAMEWORKS` and the `FrameworkId` type in [src/utils/framework.js](../../utils/framework.js), its file extension to `EXAMPLE_EXTENSIONS` and its types file to `TYPES_FILES` there. Then run `pnpm exec vitest run tests/unit/framework-coverage.test.ts` and `pnpm typecheck`, and follow their failures. A section that uses the manual `<Example>` form needs `preview-<id>` and `code-<id>` slots for the new framework.
- **Line Highlighting**: Use the `ins`, `del`, or `mark` props with array syntax (e.g., `mark={[1, 5, 10]}`).
  - **1-indexed**: Highlights are 1-indexed. The opening `---` of an Astro file is line 1.
  - **Validation**: Cross-check that highlighted lines in Astro correspond to the same functionality in HTML.
  - **Accuracy**: Use `cat -n path/to/file` in the terminal to verify indices.
- **Path Resolution**: Inside `src/component-examples/`, import UI components from `opui-css/<framework>`, the path readers copy, never from `@opui/...` (`pnpm check-components` fails on it) or a relative path into the package.
- **API data vs. Hardcoding**: Always let the layout render the API tables from the catalog instead of hardcoding an API table in the default slot. This ensures consistent positioning and styling.
- **Internal Links in Prose**: Use canonical paths (e.g. `/components/text-field#file`) and let the docs site resolve them per request. Two primitives:
  - **`<DocLink href="...">`** - drop-in replacement for `<a>` in shared docs content. SSR-resolves the href to the active framework variant (`/html/components/...`, `/astro/components/...`) at build time.
  - **`Astro.locals.link("/path")`** - same resolution as a function. Use it for `href` props on components that render their own anchor (e.g. `Button`, `Chip`, `ComponentCard`): `<Button href={link("/components/button")}>`.
  - **Never** hard-code `/astro/...` or `/html/...` in doc prose; `DocLink` and `link` resolve to whichever variant the reader is currently on. `tests/unit/docs-pages.test.ts` fails on a quoted `<a href="/...">` to a docs page and on a framework prefix in an `href` or `link()`. The framework switcher chips on the homepage are the only exception (they intentionally name a specific variant).
  - The `componentHrefFor` helper in [src/utils/components.ts](../../utils/components.ts) builds an href from a slug for structural lists (sidebar, pagination, [ComponentList](../../components/ComponentList.astro)). For everything else, use `DocLink` / `Astro.locals.link`.
