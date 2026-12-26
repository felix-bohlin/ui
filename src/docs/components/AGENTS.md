# Component Documentation Guide

How to write and refactor the component docs pages in `src/docs/components/` and their examples.

Each page is rendered once per framework, under `/<framework>/components/<slug>`, by the route shell [`src/pages/[framework]/components/[component].astro`](../../pages/%5Bframework%5D/components/%5Bcomponent%5D.astro), which you don't edit per component. [src/middleware.ts](../../middleware.ts) sets `Astro.locals.framework` from the URL, and `<Conditional>`, `<Example>` and `<ComponentAPI>` emit only the matching slot. Write each page once, with the slots of every framework.

## 1. Sources for a page

- **Component source**, `packages/opui/components/[Name]/[Name].astro`: the props and their defaults, the HTML structure and class names, and the parts (`CardHeader`, `AccordionSummary`) or slots (`label`, `end-text`).
- **CSS**, `packages/opui/css/components/[name].css`: the modifier classes, the modern CSS features the Browser support chips count, and the part classes. Read the stylesheets the page lists under Dependencies too, such as `field.css` for a control in a `Field` or `list.css` for a `Menu`.
- **API metadata**, `src/component-api/[name]/api.ts`. Create it when it's missing, following [src/component-api/AGENTS.md](../../component-api/AGENTS.md).
- **A similar page**, such as `src/docs/components/accordion.astro`, for UI and content parity.

## 2. File Structure & Location

- **Documentation modules**: `src/docs/components/[name].astro` (kebab-case), one per page, with an entry in `src/component-api/pages.ts` (see 4.1). Each exports a `description` (page meta and search) and `keywords` (search synonyms).
- **Example files**: `src/component-examples/[slug]/[Name].astro`, such as `Basics.astro`. `pnpm build-examples` writes the other formats from it (root `AGENTS.md`). `pnpm check-components` fails when a framework file is missing, except for the examples in `FRAMEWORK_AGNOSTIC_EXAMPLES` ([src/utils/framework.js](../../utils/framework.js)) and the HTML file of a `*Code` override.
- **Code files**: when the code tab must differ from the preview (to hide a docs-only wrapper or script), add a file with a `Code` suffix, such as `SizesCode.astro`. `pnpm build-examples` converts it like any example, and `<AutoExample>` shows it in the code tab.
- **Partials**: `src/docs/components/partials/[Name].astro` holds prose that several pages share, such as `ValidationNotes` and `LabelAlignment`. Give a partial props for the words that differ per page, and write it once with `<PropOrClass>` and `<Conditional>`. `Usage` and `KeyboardSupport` render the sections every component page shares (see 5.7 and 5.8).
- **Checks**: `pnpm check-components` checks the example files and that a page shows each one. `tests/unit/docs-pages.test.ts` checks the page markup (links, sections, examples in sections, the anatomy slot, callouts, `<Conditional>` tags, the examples the agent skill shows), `tests/unit/docs-sections.test.ts` the Usage and Keyboard support sections, `tests/unit/catalog.test.ts` the page data, and `tests/unit/default-icons.test.ts` that a page names each icon token an empty `svg` shows, through the `DefaultIcon` partial.

## 3. Examples and page template

### 3.1 Basic Page Template

```astro
---
import Component from "../../layouts/Component.astro"
import Usage from "./partials/Usage.astro"
import AutoExample from "../../components/AutoExample.astro"
import DocLink from "../../components/DocLink.astro"

export const description = "One sentence on what the component is for."

export const keywords = ["synonym"]
---

<Component description={description}>
  <Fragment slot="preamble">
    Brief description. For X, use a
    <DocLink href="/components/related">Related</DocLink>.
  </Fragment>

  <Usage slot="usage">...</Usage>

  <section id="basics">
    <h2>Basics</h2>
    <AutoExample name="Basics" row />
  </section>
</Component>
```

- `<AutoExample name="Basics">` finds `src/component-examples/<slug>/Basics.*` for every framework in `FRAMEWORKS`, from the slug the layout sets in `Astro.locals.componentSlug`. A page fails to build when an example has no file for its framework, unless the example is in `FRAMEWORK_AGNOSTIC_EXAMPLES`: those have only the `.html` file, which every framework page shows (Typography's `Default`, since rich text from a CMS arrives as HTML).
- The title, API tables, Browser support, Installation and the sidebar group come from the catalog (`src/component-api/catalog.ts`), which reads the page's entry in `pages.ts` and the `api.ts` files whose `page` is the slug.
- Pages import components from the package, as readers do (`import { Button as UIButton } from "opui-css/astro"`), never by a relative path into the package.
- Use the manual `<Example>` (5.1) only when no example file fits, such as Carousel's playground.

### 3.2 Section order

The `Component` layout renders a page in this order. The page orders only the default slot; the layout places the rest wherever the slot sits in the source.

1. `title` and `preamble`. Use the preamble for a short description, and name the close sibling when there is one (Chip vs Button, Dialog vs Drawer, Menu vs Select, Switch vs Checkbox vs Toggle, Tabs vs Toggle group), linked both ways with `<DocLink>`. The full guidance goes in the `usage` slot.
2. Browser support chips (`featuresOf` in the catalog), with the hydration chip.
3. The `anatomy` slot, when `heroAnatomy` is set, then the `playground` slot.
4. On every page but HTML, Installation (the catalog's `installOf` and `importsOf`, and the `installation` slot), with a Command tab and a Manual tab. Then the `usage` slot as a collapsed "Usage" accordion (see 5.7), before the examples so readers know they're on the right page, and collapsed so the examples stay near the top.
5. The default slot, in this order. Skip what doesn't apply:
   1. Basics: the plain component, under `<section id="basics"><h2>Basics</h2>`.
   2. Variants, colors and severities.
   3. Sizes and density.
   4. Parts and content: labels, icons, slots, affixes.
   5. States: disabled, required, invalid, validation.
   6. Layout: spread, orientation, alignment, overflow.
   7. Composition and special cases: groups, advanced examples, related notes.
6. The `accessibility` slot, as "Accessibility", with the Keyboard support table last (see 5.8).
7. The `anatomy` slot as "Anatomy", when `heroAnatomy` isn't set.
8. The API tables (the catalog's `shownApisOf`) and the component properties table (`src/component-api/custom-properties/`).
9. The `under-the-hood` slot, as "Under the hood".
10. Browser support, Installation on the HTML pages, Used in blocks (the blocks in `src/blocks/` whose markup has the root class of an `api.ts` on the page), See also (`seeAlsoLinks`) and Changelog (the What's new and "Migrating from 5.x" callouts from `src/utils/whats-new.ts`, then the `changelogPaths` commits).

## 4. Layout Props & Slots

The `Component` layout ([src/layouts/Component.astro](../../layouts/Component.astro)) takes these inputs.

### 4.1 Page data

Each page has an entry in `src/component-api/pages.ts`, keyed by its slug. The catalog reads it in the site and in the Node scripts, so the sidebar, the layout, the search index, the agent skill and the checks agree, and nothing reads it back from the page source.

- `title`: (Required) The page heading, and the name the sidebar, the search index, the API index and the agent skill use.
- `apis`: (Optional) The `api.ts` folders in the order the page shows their tables, such as `["control-group", "button"]`. List one of another page to show its table too, as Checkbox does with `field-group`. The page's own `api.ts` files not listed follow, by folder.
- `base`: (Optional) The slug of the page whose component this page's control goes in, such as `field` on the Text field page. Its component joins the page's own in the import line and the agent skill, and the sidebar lists the page under that page's group.
- `examples`: (Optional) The examples the agent skill reference shows, `["Basics"]` by default. Each must be an `<AutoExample>` on the page.
- `features`: (Optional) The exceptions to the computed Browser support: `core` adds ids the page gets from the core sheets, `ignore` drops ids its stylesheets use that the page doesn't rely on.
- `fallbacks`: (Optional) `{ [id]: sentence }`, rendered under the chips: for each feature of the page some browser lacks, what the component does without it ("Without `overlay`, the menu disappears at once instead of fading out, even in a browser that animates `display`."). Read it off the component CSS, `packages/opui/css/compat/` and the features data, check it in the browser when you can, and never say more than the CSS does. `pnpm check-browser-support` says which ids need one.
- `uses`: (Optional) The `api.ts` folders of other pages whose components the page's examples use without showing their tables, such as `character-count` on the Textarea page. Their components join the import line and their elements the installed files.

**Browser support** shows `featuresOf(slug)`: the modern features the component's own CSS relies on, which a reader would check before adopting it. The catalog finds them in the rules of the page's stylesheets that its HTML examples and `api.ts` classes can match, with the patterns in `packages/opui/scripts/features.mjs`, and in the HTML of its examples (`HTML_FEATURES` in `src/component-api/browser-features.mjs`), then applies the `features` exceptions. Every page also counts `SHARED_FEATURES` in [src/utils/browser-support.ts](../../utils/browser-support.ts), the features of the theme and core sheets, so the versions show the true minimum. The patterns leave out the library-wide basics every stylesheet shares: logical margins, insets and sizes (`logical-properties` stands for `overflow-block` and `overflow-inline`, which pages list), `:focus-visible`, `forced-colors`, masks, `overscroll-behavior`, `appearance`, `aspect-ratio`, `::backdrop`, the individual transform properties and the viewport unit variants, and long-settled features such as `:not()`, `clip-path`, `grid`, `flexbox-gap`, `isolation`, `object-fit`, `min-max-clamp` and `sticky-positioning`. Widely available features that still date a component, such as `container-queries`, `overflow-clip` and `scroll-snap`, have patterns.

**Installation** lists the stylesheets and elements of the page's `api.ts` files and the ones it `uses`, and puts the stylesheets another page owns under Dependencies. A page owns the stylesheet named after it or after one of its source folders, and a family's `base` page leaves a member's stylesheets to the member's page. The catalog computes it, and the test names in `tests/unit/catalog.test.ts` state the rules.

### 4.2 Props

- `changelogPaths`: (Optional) `{ path, type }` entries the changelog follows on top of the files the page owns (`filesOf` in [src/component-api/catalog.ts](../../component-api/catalog.ts)). Add only what that leaves out, such as a component of another page or the paths the page had before a rename.
- `heroAnatomy`: (Optional) Renders the `anatomy` slot at the top of the page instead of in its own section.
- `installationSnippets`: (Optional) `{ title, code, lang }` objects, extra Installation files after the catalog's, such as the theme tokens on the Callout page.
- `overline`: (Optional) Sidebar and breadcrumb overline, `"Components"` by default.
- `seeAlsoLinks`: (Optional) `{ name, href }` entries for the "See also" section.
- `showToc`: (Optional) Shows the table of contents, `true` by default.
- `description`, `image`: (Optional) Page meta. `description` defaults to the `preamble` text.

### 4.3 Slots

- `title`: (Optional) The heading of a page without page data, such as the components index.
- `preamble`: (Optional) Introductory text.
- `default`: The main content.
- `anatomy`: (Optional) An `<Anatomy>` diagram (see 5.4).
- `playground`: (Optional) A playground whose controls change one live component and its code, such as `ButtonPlayground` ([src/components/Playground/ButtonPlayground.astro](../../components/Playground/ButtonPlayground.astro)). Its code starts folded, and the Markdown version of the page leaves it out.
- `usage`: (Required on component pages) The `Usage` partial (see 5.7).
- `accessibility`: (Optional) Accessibility notes and the `KeyboardSupport` partial (see 5.8).
- `installation`: (Optional) Text above the files in the Manual installation tab.
- `under-the-hood`: (Optional) Rendered as "Under the hood", after the API tables.

## 5. Components & Patterns

### 5.1 `<Example>`

- **Layout**: `row` or `column`, `centered` to center items, `spacious` for more padding, `wide` to fill the content column past the `80ch` text measure (any direct child of a section can opt in with the `is-wide` class). `<AutoExample>` takes all of them but `wide`.
- **Controls**: `slot="controls"` for elements that change the preview, also on `<AutoExample>`.
- **Manual form**: `Example.Preview` in `preview-<framework>` slots and `Example.Code` in `code-<framework>` slots. The code tab shows the active framework's code slot, then `code-html`, then `code-js` (a JavaScript source for every framework), and on HTML pages the prettified preview. `showCode={false}` drops it.

### 5.2 API Documentation

Never hardcode an API table. Describe the component once in `src/component-api/<slug>/api.ts` ([src/component-api/AGENTS.md](../../component-api/AGENTS.md)): it renders the props, slots and parts tables of every framework, the HTML modifiers table and the `<Anatomy>` diagram.

### 5.3 `<UICallout>`

Put `<UICalloutIcon />` and then `<UICalloutContent>` in it, the content with an optional plain heading such as `<h3>` first, and wrap the callout in `<div class="ui-not-rich-text">` or an `<Anatomy>` (`tests/unit/docs-pages.test.ts`). Wrap more than one paragraph or list in `<div class="ui-rich-text">`: the text styles stop at `.ui-not-rich-text`, so the paragraphs would lose their spacing.

### 5.4 Anatomy Section

The `anatomy` slot holds one `<Anatomy>` ([src/components/Anatomy.astro](../../components/Anatomy.astro)) around one Astro instance of the component, which every framework page shows.

- The diagram reads `root` and `parts` from the page's `api.ts`. Every part needs a `selector` that matches inside the instance. Pass `api={...}` when it documents another component's parts, such as `listItemApi` on the List page, or an array for a component inside another, such as `[fieldApi, stepButtonApi]` on the Number field page. `omit` takes the selectors of parts to leave out, such as the field slots a page doesn't use.
- Every page sets `heroAnatomy`, except the ones in `NO_PARTS` in `tests/unit/docs-pages.test.ts`, whose components have no parts to frame.
- A description over 110 characters shows its first sentence only, so write one that stands on its own. The Parts table has the rest.
- Keep a floating part in the flow (`position: static`, as on the Tooltip page) and without a `translate`. WebKit loses or misplaces the frame of a part that is anchor positioned or translated.
- On a narrow screen the diagram shows one part at a time, with a dot for each and a line down to its text.
- Fill every part so each one has a box to frame, and keep normally hidden parts visible with props or inline `style` (`open` on Accordion, `--_button-disabled-opacity: 1` on Carousel).
- Constrain a subject that would stretch with `style` (`inline-size: 18rem`), and enlarge a small one with the `zoom` prop.

### 5.5 Interactivity (JavaScript)

- Name ids in examples `<slug>-<example>-<n>`, with an optional part suffix (`dialog-basics-1-title`) and, for a part of a list item, its index (`file-upload-items-1-label-0`), the same in every format. The parity test checks them, and `tests/unit/example-ids.test.ts` that every id in the HTML examples is unique and resolves.
- Write the React, Solid, Svelte and Vue versions of a script example by hand, with state where the `<script>` changes the DOM, and list them in `scripts/hand-written-examples.json`. They do what the `<script>` does. `tests/unit/example-scripts.test.ts` checks that an HTML example imports the modules its markup needs.
- The site uses cross-document view transitions (`@view-transition` in `base.css`), not `<ClientRouter>`, so scripts run on every page load. Don't listen for `astro:after-swap`.

### 5.6 `<Conditional>` (Framework-Specific Content)

- **Slots**: the ids in `FRAMEWORKS` ([src/utils/framework.js](../../utils/framework.js)), plus `components`, the text every framework but HTML shares. A page shows the active framework's slot, then `components` (except on HTML), then `html`. A Nunjucks page without a `nunjucks` slot shows the `astro` one first.
- **One copy per wording**: write the shared text once in `components` and the HTML text in `html`. Give a framework its own slot only where its text differs, such as `bind:group` for Svelte, `v-model` for Vue, `className` for React, or a slot or prop each framework names differently.
- **`as`**: the wrapper tag, `span` by default, `p` for a paragraph, `div` around block content.

```astro
<Conditional as="p">
  <Fragment slot="components">
    Choose between four sizes with the <code>size</code> prop.
  </Fragment>
  <Fragment slot="html">
    Choose between four sizes with <code>.ui-x-small</code>,
    <code>.ui-small</code> and <code>.ui-large</code>.
  </Fragment>
</Conditional>
```

When a sentence differs only by the prop and the class it names, use `<PropOrClass prop='variant="filled"' class=".ui-filled" />` ([src/components/PropOrClass.astro](../../components/PropOrClass.astro)) inline instead, so it's written once.

### 5.7 Usage

Every component page fills the `usage` slot with `<Usage slot="usage">` ([partials/Usage.astro](partials/Usage.astro)), one `<li slot="when">` or `<li slot="when-not">` per item. The partial adds the "When to use" and "When not to use" headings, and a link to `#when-to-use` or `#when-not-to-use` opens the accordion. The layout and the partials own the `usage`, `when-to-use`, `when-not-to-use` and `keyboard-support` ids, so a page never writes them. `tests/unit/docs-sections.test.ts` counts the items.

- An item is a situation, with an example after "like", and links the section of the page that shows it.
- A "When not to use" item names the situation, then the alternative: "Use a [Drawer]." Link it with `<DocLink>`, and give the sibling page the reverse item.
- When an item rests on behavior, such as a drawer making the page behind it inert, check it.

### 5.8 Accessibility and keyboard support

- The `accessibility` slot holds what's specific to the component: how it gets its name, the roles it renders and what a screen reader gets from it. Leave the slot out when there's nothing specific to say. Check claims in the accessibility tree (Chromium DevTools, or `Accessibility.getFullAXTree` over CDP in Playwright), and say "Chromium" when that's the only browser you checked.
- Render the keys of an interactive component (`keyboard` in its `api.ts`, see [src/component-api/AGENTS.md](../../component-api/AGENTS.md#keyboard-support-keyboard)) with `<KeyboardSupport />` ([partials/KeyboardSupport.astro](partials/KeyboardSupport.astro)), last in the `accessibility` slot. Pass `api={...}` when the keys sit on another `api.ts`, like `toggleGroupApi` on the Toggle page. Its children go between the heading and the table, for a note such as "These are Chromium's keys". `tests/unit/docs-sections.test.ts` checks it.

### 5.9 Browser badges

A section that works differently in a browser gets badges under its heading: `<SectionSupport section="<id>" />` ([src/components/SectionSupport.astro](../../components/SectionSupport.astro)). A missing feature goes in `SECTION_FEATURES` of [src/utils/section-support.ts](../../utils/section-support.ts), and its badge shows the page's fallback for it from `src/component-api/pages.ts`, so write that sentence to cover each section that lists it. A browser bug goes in the `docs` notes of its entry in `src/upstream/`. The Known issues table of the Browser support guide lists them all, and `tests/unit/section-support.test.ts` checks that each badge shows under its section and goes once it's stale, and that a section whose examples use a feature some engine lacks has one.

## 6. Content

- **Section length**: at most two short sentences: the default and the class or prop that changes it ("The select is outlined by default. Use `.ui-filled` for a filled background."), or a required JS import or accessibility attribute. Leave the text out when the heading and the example say it all (Avatar's Image). Never list values the example shows, explain how the CSS works or say why. The same goes for Usage items, Accessibility bullets and the preamble.
- **Props or classes**: text that names a prop or a class has its framework counterpart, through `<Conditional>` or `<PropOrClass>`.
- **Current facts only**: docs say what is true now, not what changed or when ("v6 renamed them all"). Version history belongs in the migration guide, the changelog and the What's new and Migrating callouts.
- **Minimal code**: an example shows the point of its section, not every option.
- **One setting**: set the copy of a new example in Bassbook, the made-up social network for bassists that the blocks use (`src/pages/blocks/index.astro`): gear for sale for a shop, Bassbook Gold for plans and trials, gigs and tours for travel and dates, and band to-dos for an issue tracker. When you change a page, move its examples from other settings to Bassbook too.
- **No prohibitions**: show what the user can do. Leave out "don't do this" notes about things the page doesn't cover, like "Don't add `role="region"` to the content". The "When not to use" list is the exception, and each item says what to use instead.
- **Links**: write canonical paths (`/components/text-field#file`) with `<DocLink>`, or `Astro.locals.link("/path")` for the `href` of a component that renders its own anchor (`<Button href={link("/components/button")}>`). `tests/unit/docs-pages.test.ts` fails on a plain `<a>` to a docs page and on a framework prefix. Structural lists (sidebar, pagination, [ComponentList](../../components/ComponentList.astro)) use `componentHrefFor` from [src/utils/components.ts](../../utils/components.ts).
