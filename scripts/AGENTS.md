# The example and component generators

`pnpm build-examples` (`scripts/build-examples.mjs`) writes the HTML, Nunjucks, React, Solid, Svelte and Vue files of every `.astro` example in `src/component-examples/` and every block in `src/blocks/`. `pnpm build-components` (`scripts/build-components.ts`) compiles each `.astro` component to its Nunjucks macro, its React, Solid, Svelte and Vue files and their type files. Both refuse what they can't convert, naming the file and the construct, and never guess. The output is checked against the Astro render, never against the generator itself.

## Modules

Each module owns one invariant, and one test enforces it.

### Shared

- `scripts/html-tokens.ts`: the source-faithful HTML parser on parse5's tokenizer (`parseHtml`, `serialize`). `tests/unit/html-tokens.test.ts`.
- `scripts/example-display.ts`: the display model, which decides which whitespace renders from the UA defaults and the repo's CSS. `tests/unit/example-display.test.ts`, `tests/e2e/example-display.spec.ts`.
- `scripts/example-encoders.ts`: one encoder per target context (`htmlText`, `jsxText` and the rest). The printers write every static value with them. `tests/unit/example-encoders.test.ts`.
- `scripts/astro-renderer.mjs` (`createRenderer`): renders an Astro component or example from its source in a container, for the example generator and the tests that compare with Astro's markup. `tests/unit/build-examples.test.ts`, `tests/unit/component-contract.test.ts`.
- `scripts/markup-nodes.ts`: the node vocabulary both generators and the printers share (`MarkupNode`), `attributeNode` and `selfCloses`, the one close rule. `tests/unit/markup-printers.test.ts`.
- `scripts/print-jsx.ts`, `scripts/print-template.ts`: the printers both generators print through. `jsxPrinter` walks the tree for React and Solid, and `JSX_DIALECTS` holds every difference between them. `templatePrinter` walks it for Svelte and Vue, the examples with their rendered text and the ports with the source text: it decides the whitespace, the Vue clauses and templates, the slot outlets and fills and the loops, and hooks give it each caller's attributes, rewrite, loop scope and the nodes only a caller knows. Svelte wraps a `<progress>` with a bound `value` in `{#key value == null}`, since Svelte can't take the value off to make it indeterminate again. Vue writes the static `value` of an input straight in a component's slot as `:value.attr`, which hydration sets as an attribute, so a value typed before hydration stays. `tests/unit/markup-printers.test.ts`, `pnpm check-ports`, `pnpm check-examples`.
- `scripts/example-react-props.ts`: prop names and kinds from the React and Solid types (`propsOf`) and the Astro types (`astroPropsOf`, `helperReturnsOf`), and `typeDiagnostics` for generated React. `tests/unit/example-react-props.test.ts`.
- `scripts/format.ts`: `formatCode` and `formatStably`, which refuses code a second pass changes. Every script and test that formats goes through it. `tests/unit/component-formatting.test.ts`.

### Example generator

- `scripts/build-examples.mjs`: `compileExample` compiles one example, `parseExample` reads it into the node vocabulary, and `generate()` compiles them all. `tests/unit/build-examples.test.ts`, `pnpm check-examples`.
- `scripts/example-whitespace.mjs`: `markWhitespace` marks each whitespace run whose role the render decides, and throws on a run it never saw. `tests/unit/example-whitespace.test.ts`.
- `scripts/example-html.mjs`: `cleanRender` turns the Astro render into the HTML example, and `meaningOf` proves formatting changed nothing. `tests/unit/example-html.test.ts`.
- `packages/opui/bin/needed-modules.mjs` (`neededModules`): which scripts in `packages/opui/elements/` markup needs, one rule for the HTML and Nunjucks examples and for `npx opui-css check`. The selectors in the scripts themselves are the source of truth, and the test compares the rule with them. `tests/unit/needed-modules.test.ts`.
- `scripts/example-ids.mjs`: the `Astro.locals.$id` placeholders, numbered `<slug>-<example>-<n>`. `tests/unit/example-ids.test.ts`, `tests/unit/component-ids.test.ts`.
- `scripts/example-targets.mjs`: which files each example writes, the `scripts/hand-written-examples.json` ledger and the stale check. `tests/unit/build-examples.test.ts`.

### Component compiler

- `scripts/build-components.ts`: the entry. `compileComponent` compiles one file to its five targets, each with code or a refusal, `compileAll` every folder with its type files and the macro library, `withLedger` drops the files in `scripts/hand-written-components.json`, `refusalsOf` lists a source's refusals, and the CLI takes `--check`, `--explain`, `--only` and `--report`. `tests/unit/build-components.test.ts`, `pnpm check-ports`.
- `scripts/component-shared.ts`: `unsupported()`, `at()`, `declarationAt()` and the helpers for tree nodes. `tests/unit/build-components.test.ts`.
- `scripts/component-values.ts`: the one module that parses code, once per text, and answers what a value is: its expression (`expressionOf`), what it reads and calls (`scanOf`), the tags it can be (`tagsIn`), its class list and the fields of a loop item. The nodes it returns are shared, so only `detachedExpression` gives one to change. `tests/unit/component-values.test.ts`.
- `scripts/component-diagnostics.ts`: `DIAGNOSTICS`, each refusal code with its explanation and sample. `tests/unit/component-diagnostics.test.ts`.
- `scripts/component-reader.ts`: `readComponent`, which only reads: the frontmatter and the template tree. Anything outside the grammar is refused. Every node of the tree but text, and every prop, const and context provide, keeps the `position` of its source. `tests/unit/build-components.test.ts`.
- `scripts/component-tree.ts`: the types of the template tree, whose nodes carry the facts `analyse` adds. `pnpm typecheck`.
- `scripts/component-meaning.ts`: `meaningOf`, what a component means, read once for its ports, its type files and its Nunjucks macro, in one order: read (`readComponent`), analyse (`analyse`), then recognise the group item and the model from the facts (`recognize`), and the type facts, or the refusal they hit, kept as a value that `need` throws for the ports. Nothing changes a meaning after that. `tests/unit/component-meaning.test.ts`, `tests/unit/component-diagnostics.test.ts`.
- `scripts/component-analysis.ts`: `analyse`, the facts every emitter reads, worked out once: what each value reads, whether it reads a slot, has to be tracked or is new on every render, its shape (the functions it calls, the names it passes them, an arrow's head and body), static tags and custom-element roots. An emitter reads these facts, never the code's text. `tests/unit/component-analysis.test.ts`.
- `scripts/component-layout.ts`: `shapeWhitespace`, which template whitespace a port keeps. Whitespace goes only where no CSS can make it render. `tests/unit/build-components.test.ts`, `tests/unit/parity.test.ts`.
- `scripts/component-emit.ts`: what the emitters share, mainly `rewriteFragment`, which rewrites a TypeScript expression for a framework, `devOnly` for warnings a production build drops, and `hydratingRoots`. `tests/unit/component-emit.test.ts`.
- `scripts/component-fragment.ts`: the fragment every emitter writes code in, carrying its imports, declarations and slot reads, so a file's imports and kept declarations come from fragments, never from its text. `tests/unit/component-fragment.test.ts`.
- `scripts/component-models.ts`: `recognize`, which knows a group item by the `isSelected` it imports and tells the kind of a model from the facts and `api.ts`, `MODEL_KINDS`, one entry per model kind behind one fixed shape, and `bindingFor`, the one refusal rule every port calls. A model kind is described only here. `tests/unit/build-components.test.ts`.
- `scripts/component-jsx.ts`: `componentPrinter`, the React and Solid hooks for `jsxPrinter`. `pnpm check-ports`.
- `scripts/component-imports.ts` (`portImports`): the import lines of a port, in each framework's own order (`ORDER`, one table), from what its fragments need, and the names those lines bind. `tests/unit/component-imports.test.ts`.
- `scripts/component-names.ts` (`withFreeNames`): the renaming of a local whose name a port also binds, never of a public prop or slot name ([docs/adr/0001-rename-clashing-locals.md](../docs/adr/0001-rename-clashing-locals.md)). A port returns every name it binds next to its text. `tests/unit/component-names.test.ts`.
- `scripts/component-react.ts` (`toReact`), `scripts/component-solid.ts` (`toSolid`), `scripts/component-svelte.ts` (`toSvelte`), `scripts/component-vue.ts` (`toVue`): one port each. `pnpm check-components` (`scripts/check-components.mjs`) checks the files for rules the compiler can't see, such as Solid's accessor props. `tests/unit/component-contract.test.ts`, `tests/unit/parity.test.ts`, and for React `tests/unit/react-context.test.ts`, for Vue `tests/unit/vue-attrs.test.ts` and `tests/unit/vue-slot-getters.test.ts`.
- `scripts/component-vue-attributes.ts` (`vueAttributeList`): the attribute list of a Vue element, from entries the port builds. It holds the one `v-bind` object Vue allows: the own `checked` at its head, a class list or style that can be empty merged into it, and the refusal when two objects would need it. `tests/unit/vue-attribute-list.test.ts`.
- `scripts/component-vue-fallthrough.ts` (`fallthroughOf`): how a Vue component passes on its caller's attributes, in exactly one of six ways (`WAYS`), with the script line, the object it spreads, the reads and the class that go with it, and the refusal of a component that fits none or two. `tests/unit/vue-fallthrough.test.ts`.
- `scripts/component-types.ts` (`folderTypes`, `readTypes`, `typeFactsOf`): reads `types.ts` and `types.astro.ts` and says what they tell a component: its base props, element, events, linked type and slots. `tests/unit/type-files.test.ts`.
- `scripts/component-types-folder.ts` (`typedFolder`): checks the types of a folder once, before a type file is written, and gives each alias the facts the two emitters read: its base parts, component, events, model and slots. Same tests.
- `scripts/component-types-rewrite.ts` (`rewrittenTypes`): the React, Solid and Svelte type files, `types.astro.ts` with edits in place. What differs between the three is in `TYPE_DIALECTS`. Same tests, `tests/unit/component-types.test.ts` and `pnpm typecheck`.
- `scripts/component-types-vue.ts` (`vueTypes`): the Vue type file, written from scratch. The imports come with the parts that use them. The Vue props leave out `class`, `style` and dashed keys such as `aria-label`, since a declared prop no longer falls through to the element, and read `as` from the base type alone, since a second `as` makes its runtime type `String`. A Vue component with a model takes `<Name>PropsWithModel`, generic over the `<Folder>Model` type the file exports, with the `value` its model kind relates to the model. `tests/unit/component-types.test.ts`, `pnpm typecheck`.

### Nunjucks compiler

- `scripts/component-nunjucks.ts`: `toMacro` writes a component as a macro, `nunjucksOutputs` writes `packages/opui/nunjucks/index.njk` and `packages/opui/nunjucks/macros.ts` from the macros that compile, and `--print <Name>` prints one. One macro per template, since Nunjucks runs a `{% call %}` body with the variables of a macro in the same template. A loop's `{% set %}` is renamed where it would overwrite an outer name, since Nunjucks writes it to the enclosing frame. `tests/unit/nunjucks.test.ts`.
- `scripts/component-nunjucks-expression.ts`: `nunjucksExpression` translates a TypeScript expression, or refuses it with a BC7xx code. `tests/unit/nunjucks.test.ts`.
- `scripts/component-nunjucks-layout.ts`: `layout`, which breaks a macro's lines to fit 100 columns without changing what it renders. `tests/unit/nunjucks-layout.test.ts`.
- `scripts/component-nunjucks-uses.ts`: `analyze`, where and how a component reads each value, and `keptNone`, the props whose `none` a read tells from not given. `tests/unit/nunjucks-uses.test.ts`.
- `scripts/component-nunjucks-values.ts`: what is known about a value at a point in the template (`Known`), and the questions that decide where a macro may be simplified: `isBoolean`, `isComparable`, `isMarkup`, `isPresent` and `printsAsIs`. `knownWhen` adds what a test makes true, and `knownInLoop` what a loop binds and hides. Ask it instead of reading a type or a default in the emitter. `tests/unit/nunjucks-values.test.ts`.

## Workarounds

A workaround for a dependency bug comes with its repro in `tests/unit/tooling-bugs.test.ts`.

## Adding support for a construct

- Reject first: throw `unsupported()` with the fix, then make it work. In the component compiler it takes a code from `scripts/component-diagnostics.ts` first: reuse the code of the same kind of refusal, or add one with its explanation and a sample. Pass the file as `at(file, node.position)` where the construct's node is at hand, or `declarationAt(component, name)` for a prop or const, so the refusal names its line and column. `tests/unit/component-diagnostics.test.ts` checks the place of each code it lists.
- A new rule gets its line in the root `AGENTS.md` Testing section.
- A list that could be derived (React's value-holding components, the input types React fixes, the custom element tags) is derived in a test, not maintained by hand.
- Run `pnpm build-components` and `pnpm build-examples` and commit what they regenerate.
