import { expect, test } from "vitest"
import * as rules from "../../scripts/check-components.mjs"

const COMPONENTS = "packages/opui/components"
const NOTE = `${COMPONENTS}/Note`
const EXAMPLES = "src/component-examples/note"
const PAGE = "src/docs/components/note.astro"

const barrel = (framework: string, extension: string, types: string) =>
  [
    `export { default as Note } from "../components/Note/Note${extension}"`,
    `export { default as NoteItem } from "../components/Note/NoteItem${extension}"`,
    "",
    `export type { NoteItemProps, ${framework === "vue" ? "NoteModel, " : ""}Props as NoteProps } from "../components/Note/${types}"`,
    "",
  ].join("\n")

const typeFile = `import type * as Base from "./types"

export type NoteItemProps = Base.NoteItemProps

export type Props = Base.Props
`

const reactContext = `"use client"

import { createContext, useContext } from "react"
import type { Context } from "./types"

export const NoteContext = createContext<Context | undefined>(undefined)

export const useNoteContext = () => useContext(NoteContext)
`

const example = (framework: string) =>
  `import { Note } from "opui-css/${framework}"`

const folder = {
  [`${EXAMPLES}/Basics.astro`]: `---\n${example("astro")}\n---\n\n<Note id="note" open>Text</Note>\n`,
  [`${EXAMPLES}/Basics.html`]: '<div class="ui-note">Text</div>\n',
  [`${EXAMPLES}/Basics.njk`]: "{{ Note() }}\n",
  [`${EXAMPLES}/Basics.react.tsx`]: `${example("react")}\n\nexport default function Basics() {\n  return <Note>Text</Note>\n}\n`,
  [`${EXAMPLES}/Basics.solid.tsx`]: `${example("solid")}\n\nexport default function Basics() {\n  return <Note>Text</Note>\n}\n`,
  [`${EXAMPLES}/Basics.svelte`]: `<script lang="ts">\n  ${example("svelte")}\n</script>\n\n<Note>Text</Note>\n`,
  [`${EXAMPLES}/Basics.vue`]: `<script setup lang="ts">\n${example("vue")}\n</script>\n\n<template>\n  <Note>Text</Note>\n</template>\n`,
  [`${NOTE}/Note.astro`]: `---
import type { Props } from "./types.astro"

const { class: className, items, label, open, ...rest } = Astro.props
---

<div class:list={["ui-note", { "ui-open": open }, className]} {...rest}>
  {label}{" "}
  <slot name="label" />
  <ul>{items?.map((item) => <li>{item}</li>)}</ul>
</div>
`,
  [`${NOTE}/Note.react.tsx`]: `"use client"

import { useMemo } from "react"
import { cx } from "../cx"
import { NoteContext } from "./context.react"
import type { Context } from "./types"
import type { Props } from "./types.react"

export default function Note({
  className,
  items,
  label,
  open,
  children,
  ...rest
}: Props) {
  const context = useMemo<Context>(() => ({ open }), [open])

  return (
    <NoteContext value={context}>
      <div className={cx(["ui-note", { "ui-open": open }, className])} {...rest}>
        {label}
        <ul>{items?.map((item) => <li key={item}>{item}</li>)}</ul>
        {children}
      </div>
    </NoteContext>
  )
}
`,
  [`${NOTE}/Note.solid.tsx`]: `/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import type { Props } from "./types.solid"

export default function Note(props: Props) {
  const rest = omit(props, "class", "label", "open", "children")

  return (
    <div class={["ui-note", { "ui-open": props.open }, props.class]} {...rest}>
      {props.label}
      {props.children}
    </div>
  )
}
`,
  [`${NOTE}/Note.svelte`]: `<script lang="ts">
  import type { Props } from "./types.svelte"

  let {
    class: className,
    items,
    label,
    open = $bindable(),

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<div class={["ui-note", { "ui-open": open }, className]} {...rest}>
  {label}
  {#each items as item (item)}
    <span>{item}</span>
  {/each}
  {@render children?.()}
</div>
`,
  [`${NOTE}/Note.vue`]: `<script setup lang="ts">
import { provide, reactive, useModel } from "vue"
import { NoteKey } from "./context.vue"
import type { PropsWithModel, Slots } from "./types.vue-props"

const props = defineProps<PropsWithModel>()
defineSlots<Slots>()

defineOptions({ inheritAttrs: false })

const model = useModel(props, "modelValue")

provide(NoteKey, reactive({ open: model }))
</script>

<template>
  <div
    :class="['ui-note', { 'ui-open': model }, $attrs.class]"
    v-bind="$attrs"
  >
    <span v-for="item in items" :key="item">{{ item }}</span>
    <slot />
  </div>
</template>
`,
  [`${NOTE}/NoteItem.astro`]: `---
import type { NoteItemProps as Props } from "./types.astro"

const { class: className, ...rest } = Astro.props
---

<p class:list={["ui-note-item", className]} {...rest}><slot /></p>
`,
  [`${NOTE}/NoteItem.react.tsx`]: `import { cx } from "../cx"
import type { NoteItemProps } from "./types.react"

export default function NoteItem({
  className,
  children,
  ...rest
}: NoteItemProps) {
  return (
    <p className={cx(["ui-note-item", className])} {...rest}>
      {children}
    </p>
  )
}
`,
  [`${NOTE}/NoteItem.solid.tsx`]: `/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import type { NoteItemProps } from "./types.solid"

export default function NoteItem(props: NoteItemProps) {
  const rest = omit(props, "class", "children")

  return (
    <p class={["ui-note-item", props.class]} {...rest}>
      {props.children}
    </p>
  )
}
`,
  [`${NOTE}/NoteItem.svelte`]: `<script lang="ts">
  import type { NoteItemProps } from "./types.svelte"

  let {
    class: className,

    // Snippets
    children,
    ...rest
  }: NoteItemProps = $props()
</script>

<p class={["ui-note-item", className]} {...rest}>{@render children?.()}</p>
`,
  [`${NOTE}/NoteItem.vue`]: `<script setup lang="ts">
import type { NoteItemProps, Slots } from "./types.vue-props"

defineProps<NoteItemProps>()
defineSlots<Slots>()
</script>

<template>
  <p class="ui-note-item"><slot /></p>
</template>
`,
  [`${NOTE}/context.astro.ts`]: `import { createContext } from "../context.astro"
import type { Context } from "./types"

export const noteContext = createContext<Context>()
`,
  [`${NOTE}/context.react.ts`]: reactContext,
  [`${NOTE}/context.solid.ts`]: reactContext
    .replace('"use client"\n\n', "")
    .replace('"react"', '"solid-js"'),
  [`${NOTE}/context.svelte.js`]: `/** @import { Context } from "./types" */
import { getContext, setContext } from "svelte"

const key = Symbol()

/** @type {() => Context | undefined} */
export const getNoteContext = () => getContext(key)
/** @type {(context: Context) => Context} */
export const setNoteContext = (context) => setContext(key, context)
`,
  [`${NOTE}/context.vue.ts`]: `import type { InjectionKey } from "vue"
import type { Context } from "./types"

export const NoteKey = Symbol() as InjectionKey<Context>
`,
  [`${NOTE}/types.astro.ts`]: typeFile,
  [`${NOTE}/types.react.ts`]: typeFile,
  [`${NOTE}/types.solid.ts`]: typeFile,
  [`${NOTE}/types.svelte.ts`]: typeFile,
  [`${NOTE}/types.ts`]: `export type Props = {
  items?: string[] | undefined
  label?: string | undefined
  open?: boolean | undefined
}

export type NoteItemProps = { value?: string | undefined }

export type Context = { open?: boolean | undefined }
`,
  [`${NOTE}/types.vue-props.ts`]: typeFile,
  [PAGE]: '---\n---\n\n<AutoExample name="Basics" />\n',
  "packages/opui/astro/index.ts": barrel("astro", ".astro", "types.astro"),
  "packages/opui/react/index.ts": barrel("react", ".react", "types.react"),
  "packages/opui/solid/elements.ts":
    "export type Elements = { note?: string | undefined }\n",
  "packages/opui/solid/index.ts": barrel("solid", ".solid", "types.solid"),
  "packages/opui/svelte/index.ts": barrel("svelte", ".svelte", "types.svelte"),
  "packages/opui/vue/index.ts": barrel("vue", ".vue", "types.vue-props"),
}

const models = new Map([
  [
    "Note",
    {
      api: "src/component-api/note/api.ts",
      svelte: ["open"],
      vue: ["modelValue"],
    },
  ],
])

const problemsIn = (files: Record<string, string>) =>
  rules.componentProblems(new Map(Object.entries(files)), models)

test("a folder that follows every rule has no problems", async () => {
  expect(await problemsIn(folder)).toEqual([])
})

type Files = Record<string, string>

const add = (path: string, source: string) => (files: Files) => ({
  ...files,
  [path]: source,
})

const edit = (path: string, from: string, to: string) => (files: Files) => {
  expect(files[path]).toContain(from)
  return { ...files, [path]: files[path]!.replace(from, to) }
}

const remove = (path: string) => (files: Files) => {
  expect(files).toHaveProperty([path])
  return Object.fromEntries(
    Object.entries(files).filter(([file]) => file !== path),
  )
}

const vueBarrel = barrel("vue", ".vue", "types.vue-props").split("\n")

const breaks: [
  rule: string,
  change: (files: Files) => Files,
  problem: string,
][] = [
  [
    "checkAstroClassLists",
    edit(
      `${NOTE}/NoteItem.astro`,
      '<p class:list={["ui-note-item", className]} {...rest}><slot /></p>',
      '<Tag class:list={["ui-note-item", className]} {...rest}><slot /></Tag>',
    ),
    `${NOTE}/NoteItem.astro: <Tag> is a variable tag`,
  ],
  [
    "checkAttributeOrder",
    edit(`${EXAMPLES}/Basics.astro`, 'id="note" open', 'open id="note"'),
    `${EXAMPLES}/Basics.astro: the attributes of <Note> are not in alphabetical order`,
  ],
  [
    "checkClassOrder",
    edit(
      `${NOTE}/NoteItem.svelte`,
      '["ui-note-item", className]',
      '[className, "ui-note-item"]',
    ),
    `${NOTE}/NoteItem.svelte: className must be the last entry`,
  ],
  [
    "checkClassPrefix",
    edit(`${NOTE}/NoteItem.solid.tsx`, "ui-note-item", "note-item"),
    `${NOTE}/NoteItem.solid.tsx: class has the class "note-item"`,
  ],
  [
    "checkClient",
    edit(`${NOTE}/Note.react.tsx`, '"use client"\n\n', ""),
    `${NOTE}/Note.react.tsx: uses context, state`,
  ],
  [
    "checkClient on a context file",
    edit(`${NOTE}/context.react.ts`, '"use client"\n\n', ""),
    `${NOTE}/context.react.ts: uses context, state`,
  ],
  [
    "checkContext",
    edit(`${NOTE}/context.vue.ts`, "NoteKey", "Key"),
    `${NOTE}/context.vue.ts: exports Key`,
  ],
  [
    "checkDestructuring in Astro",
    edit(`${NOTE}/Note.astro`, "items, label", "label, items"),
    `${NOTE}/Note.astro: props are not destructured in order`,
  ],
  [
    "checkDestructuring in React",
    edit(`${NOTE}/Note.react.tsx`, "  items,\n  label,", "  label,\n  items,"),
    `${NOTE}/Note.react.tsx: props are not destructured in order`,
  ],
  [
    "checkDestructuring in Svelte",
    edit(
      `${NOTE}/Note.svelte`,
      "    items,\n    label,",
      "    label,\n    items,",
    ),
    `${NOTE}/Note.svelte: props are not destructured in order`,
  ],
  [
    "checkExampleClient",
    edit(`${EXAMPLES}/Basics.react.tsx`, "<Note>", "<Note onClick={() => {}}>"),
    `${EXAMPLES}/Basics.react.tsx: uses hooks, event handlers`,
  ],
  [
    "checkExampleWrapper",
    add(`${EXAMPLES}/Basics.html`, '<div class="example-row">Text</div>\n'),
    `${EXAMPLES}/Basics.html: wraps all of its content in example-row`,
  ],
  [
    "checkIndexSignature",
    edit(
      `${NOTE}/types.ts`,
      "export type Props = {\n",
      "export type Props = {\n  [key: string]: unknown\n",
    ),
    `${NOTE}/types.ts: uses an index signature`,
  ],
  [
    "checkLoopKeys in React",
    edit(`${NOTE}/Note.react.tsx`, "<li key={item}>", "<li>"),
    `${NOTE}/Note.react.tsx: builds <li>{item}</li> with .map() and no key`,
  ],
  [
    "checkLoopKeys in Svelte",
    edit(`${NOTE}/Note.svelte`, "item (item)", "item"),
    `${NOTE}/Note.svelte: has {#each items as item} without a key`,
  ],
  [
    "checkLoopKeys in Vue",
    edit(`${NOTE}/Note.vue`, ' :key="item"', ""),
    `${NOTE}/Note.vue: has v-for="item in items" on <span> without :key`,
  ],
  [
    "checkModel in Svelte",
    edit(`${NOTE}/Note.svelte`, "open = $bindable()", "open"),
    `${NOTE}/Note.svelte: binds nothing with $bindable()`,
  ],
  [
    "checkModel in Vue",
    edit(`${NOTE}/Note.vue`, 'useModel(props, "modelValue")', "ref(false)"),
    `${NOTE}/Note.vue: calls useModel 0 time(s)`,
  ],
  [
    "checkOptionalUndefined",
    edit(`${NOTE}/types.ts`, "label?: string | undefined", "label?: string"),
    `${NOTE}/types.ts: Props has an optional label that doesn't take undefined`,
  ],
  [
    "checkOptionalUndefined in elements.ts",
    edit("packages/opui/solid/elements.ts", " | undefined", ""),
    "packages/opui/solid/elements.ts: Elements has an optional note",
  ],
  [
    "checkOptionalUndefined in a framework helper",
    add(
      `${COMPONENTS}/vue.ts`,
      "export type DefaultSlots = { default?: string }\n",
    ),
    `${COMPONENTS}/vue.ts: DefaultSlots has an optional default`,
  ],
  [
    "checkPropsType",
    edit(`${NOTE}/NoteItem.vue`, "defineProps<NoteItemProps>", "defineProps"),
    `${NOTE}/NoteItem.vue: does not type its props with NoteItemProps`,
  ],
  [
    "checkProvide",
    edit(`${NOTE}/Note.vue`, "reactive({ open: model })", "{ open: model }"),
    `${NOTE}/Note.vue: provides NoteKey without reactive()`,
  ],
  [
    "checkReactExample",
    edit(`${EXAMPLES}/Basics.react.tsx`, "function Basics", "function Demo"),
    `${EXAMPLES}/Basics.react.tsx: must default-export \`function Basics()\``,
  ],
  [
    "checkReactProps",
    edit(`${NOTE}/Note.react.tsx`, "value={context}", "value={{ open }}"),
    `${NOTE}/Note.react.tsx: passes <NoteContext> an object literal`,
  ],
  [
    "checkRest",
    edit(`${NOTE}/NoteItem.svelte`, " {...rest}>", ">"),
    `${NOTE}/NoteItem.svelte: captures ...rest but never spreads it`,
  ],
  [
    "checkSolidProps",
    edit(`${NOTE}/NoteItem.solid.tsx`, " {...rest}>", ">"),
    `${NOTE}/NoteItem.solid.tsx: takes the rest with omit() but never spreads it`,
  ],
  [
    "checkSortedKeys",
    edit(
      `${NOTE}/types.ts`,
      "  label?: string | undefined\n  open?: boolean | undefined\n",
      "  open?: boolean | undefined\n  label?: string | undefined\n",
    ),
    `${NOTE}/types.ts: Props keys are not sorted`,
  ],
  [
    "checkTextSlotSpace",
    edit(`${NOTE}/Note.astro`, '{label}{" "}', "{label}"),
    `${NOTE}/Note.astro: joins {label} and <slot name="label" />`,
  ],
  [
    "checkTypeNames",
    add(
      `${NOTE}/types.react.ts`,
      `${typeFile}\nexport type ItemProps = Base.Props\n`,
    ),
    `${NOTE}/types.react.ts: exports ItemProps`,
  ],
  [
    "checkTypesImport",
    edit(`${NOTE}/NoteItem.react.tsx`, "./types.react", "./types.solid"),
    `${NOTE}/NoteItem.react.tsx: imports types from ./types.solid`,
  ],
  [
    "checkVueAttrs",
    edit(`${NOTE}/Note.vue`, '\n    v-bind="$attrs"', ""),
    `${NOTE}/Note.vue: sets inheritAttrs: false but binds no attributes`,
  ],
  [
    "component class order",
    edit(
      `${NOTE}/Note.vue`,
      "'ui-note', { 'ui-open': model }",
      "{ 'ui-open': model }, 'ui-note'",
    ),
    `${NOTE}/Note.vue: class order differs from Note.astro`,
  ],
  [
    "component exported by every barrel",
    edit(
      "packages/opui/react/index.ts",
      'export { default as NoteItem } from "../components/Note/NoteItem.react"\n',
      "",
    ),
    `${NOTE}/NoteItem.astro: is not exported from packages/opui/react/index.ts`,
  ],
  [
    "component in Astro",
    remove(`${NOTE}/NoteItem.astro`),
    `${NOTE}/NoteItem.vue: has no matching .astro component`,
  ],
  [
    "component in every framework",
    remove(`${NOTE}/NoteItem.vue`),
    `${NOTE}/NoteItem.astro: has no matching .vue component`,
  ],
  [
    "component named after its root",
    add(`${NOTE}/Part.astro`, folder[`${NOTE}/NoteItem.astro`]),
    `${NOTE}/Part.astro: is not named after its root`,
  ],
  [
    "context in every framework",
    remove(`${NOTE}/context.solid.ts`),
    `${NOTE}/context.solid.ts: is missing`,
  ],
  [
    "context type",
    edit(`${NOTE}/types.ts`, "export type Context", "type Context"),
    `${NOTE}/types.ts: has context files but exports no Context type`,
  ],
  [
    "types in every framework",
    remove(`${NOTE}/types.svelte.ts`),
    `${NOTE}/types.svelte.ts: is missing`,
  ],
  [
    "barrel component names",
    edit("packages/opui/vue/index.ts", "as NoteItem }", "as NotePart }"),
    "packages/opui/vue/index.ts: exports differ from astro (missing: NoteItem, extra: NotePart)",
  ],
  [
    "barrel component order",
    edit(
      "packages/opui/vue/index.ts",
      vueBarrel.slice(0, 2).join("\n"),
      vueBarrel.slice(0, 2).toReversed().join("\n"),
    ),
    "packages/opui/vue/index.ts: sort the exports: Note goes before NoteItem",
  ],
  [
    "barrel props of each component",
    edit("packages/opui/vue/index.ts", "NoteItemProps, ", ""),
    "packages/opui/vue/index.ts: exports NoteItem but no NoteItemProps",
  ],
  [
    "barrel props source",
    edit("packages/opui/vue/index.ts", "types.vue-props", "types"),
    'packages/opui/vue/index.ts: exports Props types from "../components/Note/types"',
  ],
  [
    "barrel type exports last",
    add(
      "packages/opui/vue/index.ts",
      [...vueBarrel.slice(3, 4), ...vueBarrel.slice(0, 2), ""].join("\n"),
    ),
    "packages/opui/vue/index.ts: has a type export before a component export",
  ],
  [
    "barrel type names",
    edit("packages/opui/vue/index.ts", "NoteModel, ", ""),
    "packages/opui/vue/index.ts: type exports differ from astro and the <Folder>Model of each folder with a Vue model (missing: NoteModel, extra: none)",
  ],
  [
    "barrel type order",
    edit(
      "packages/opui/vue/index.ts",
      "NoteItemProps, NoteModel",
      "NoteModel, NoteItemProps",
    ),
    "packages/opui/vue/index.ts: sort the type names: NoteItemProps goes before NoteModel",
  ],
  [
    "barrel type sources order",
    add(
      "packages/opui/vue/index.ts",
      `${barrel("vue", ".vue", "types.vue-props")}export type { Tone } from "../components/Badge/types.vue-props"\n`,
    ),
    "packages/opui/vue/index.ts: sort the type exports by source: ../components/Badge/types.vue-props goes before",
  ],
  [
    "example imports",
    edit(`${EXAMPLES}/Basics.vue`, "opui-css/vue", "@opui/vue"),
    `${EXAMPLES}/Basics.vue: imports @opui/vue, use opui-css/<framework>`,
  ],
  [
    "example in every framework",
    remove(`${EXAMPLES}/Basics.html`),
    `${EXAMPLES}/Basics.html: is missing`,
  ],
  [
    "example names",
    add(`${EXAMPLES}/hidden-label.html`, "<p>Text</p>\n"),
    `${EXAMPLES}/hidden-label: is not PascalCase`,
  ],
  [
    "example overrides",
    add(`${EXAMPLES}/SizesCode.astro`, "<Note>Text</Note>\n"),
    `${EXAMPLES}/SizesCode: overrides no Sizes example`,
  ],
  [
    "example shown on a page",
    edit(PAGE, '<AutoExample name="Basics" />', ""),
    `${EXAMPLES}/Basics: is shown on no docs page`,
  ],
  [
    "page shows examples that exist",
    edit(
      PAGE,
      'name="Basics" />',
      'name="Basics" /><AutoExample name="Gone" />',
    ),
    `${PAGE}: shows <AutoExample name="Gone">, which has no files in ${EXAMPLES}`,
  ],
]

test.each(breaks)("%s", async (_, change, problem) => {
  expect(await problemsIn(change(folder))).toContainEqual(
    expect.stringContaining(problem),
  )
})

test("every rule has a break that shows it runs", () => {
  const names = new Set(breaks.map(([rule]) => rule.split(" ")[0]))
  expect(
    Object.keys(rules).filter(
      (name) => name.startsWith("check") && !names.has(name),
    ),
  ).toEqual([])
})

test("an example a page takes from a partial counts as shown", async () => {
  const files = edit(
    PAGE,
    folder[PAGE],
    '---\nimport Part from "./note/Part.astro"\n---\n\n<Part />\n',
  )(folder)
  expect(
    await problemsIn({
      ...files,
      "src/docs/components/note/Part.astro": '<AutoExample name="Basics" />\n',
    }),
  ).toEqual([])
})
