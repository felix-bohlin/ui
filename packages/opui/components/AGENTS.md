# UI Component Implementation Guide

A component is written once, as `packages/opui/components/<Name>/<Name>.astro` with `types.ts` and `types.astro.ts`, and `pnpm build-components` compiles its Nunjucks macro, its React, Solid, Svelte and Vue files and their type files. The framework conventions below say what the compiler writes and what a hand port listed in `scripts/hand-written-components.json` follows. Every framework renders the Astro markup: `tests/unit/component-contract.test.ts` compares them over every prop value and slot, and `tests/unit/parity.test.ts` over the examples, with a framework's own markup recorded as `.diff` drift.

A component builds on the other components and their CSS in `packages/opui/css/components/`, with custom CSS only where none does the job.

## 0. Implementation Checklist

When implementing or updating a component, ensure:

- [ ] **Files**: The six type files of section 1 and a `.react.tsx`, `.solid.tsx`, `.svelte` and `.vue` file for every `.astro` file (`pnpm check-components` fails on a missing one).
- [ ] **Props Type**: `Props` for the root and `<Root><Part>Props` for a part (`CardActionsProps`), from the framework's own types file. `types.ts` names its named slots `Slots<S>` (`Badge`, `Field`) and declares no type for the default slot alone, and an event type `Events` (`<Root><Part>Events` for a part). `pnpm check-components` checks the names and the imports.
- [ ] **Sorting**: Props and destructuring are sorted alphabetically, slots last with `children` first, and classes follow section 3. `pnpm check-components` checks the type keys, the destructuring, the class lists against Astro and the list keys.
- [ ] **Rest Props**: `...rest` goes onto the root element, or the input of a form control.
- [ ] **ID Stability**: Ids as in section 6.
- [ ] **Accessibility**: Names, roles and relationships follow the Accessible names rules in section 3 and the ids in section 6.
- [ ] **Parts or Slots**: Containers expose parts (section 4); form controls and small components use props and named slots.
- [ ] **No State**: The app owns every value; a form control behaves like the native control bound in the framework's own way ([State belongs to the app](#state-belongs-to-the-app)).
- [ ] **Exports**: The component and its `Props` type are exported from `packages/opui/astro/index.ts`, `packages/opui/react/index.ts`, `packages/opui/solid/index.ts`, `packages/opui/svelte/index.ts` and `packages/opui/vue/index.ts`, the root's as `Props as <Root>Props` and each part's under its own name (`CardActionsProps`). `pnpm check-components` checks that the barrels are sorted and export the same components and types.

---

## 1. Frontmatter Structure

Every component folder has six type files:

- `types.ts` - shared, framework-agnostic props (component-specific only; no `HTMLAttributes`), and the `Context` shape for components with context
- `types.astro.ts` - Astro props = base + `HTMLAttributes<element>`
- `types.vue-props.ts` - Vue props = base, with no `class`, which Vue passes as an attribute, plus the `Slots` type for `defineSlots` (`DefaultSlots` from `../vue` when the default slot is the only one) and a `<Root><Part>Slots` for each part with its own slots. It imports the base types by name (`Props as BaseProps`), because the Vue compiler can't resolve `defineProps` types through `import type * as Base`. The name avoids `types.vue.ts`, which the Vue compiler reads as the `.vue` file, and `types.d.vue.ts`, a declaration file name that `skipLibCheck` leaves unchecked
- `types.react.ts` - React props = base + named slot props (`Base.Slots<ReactNode>`, when there are any) + `ComponentProps<element>`, which brings `children`
- `types.solid.ts` - Solid props = base + named slot props (`Base.Slots<JSX.Element>`, when there are any) + `ComponentProps<element>` from `@solidjs/web`, which brings `children`, less an attribute the base also declares whose Solid type can't hold every base value, such as the `<a>`'s `shape` in Avatar
- `types.svelte.ts` - Svelte props = base + named snippets (`Base.Slots<Snippet>`, when there are any) + `SvelteHTMLElements[element]`, which brings `children`

Native attributes come from the element types, never from `types.ts`, and no type file has an index signature such as `[key: string]: any`.

An optional prop takes `undefined` (`label?: string | undefined`): `pnpm check-components` checks the type files, `elements.ts` and the framework helpers, and `tests/unit/component-contract.test.ts` renders every component with each prop set to `undefined`.

A custom element's attributes and events are typed on the element itself, in the `elements.ts` of `react/`, `solid/`, `svelte/` and `vue/`, so the framework types reach them through `ComponentProps<"opui-...">` or `SvelteHTMLElements["opui-..."]`. Vue looks a tag up in `GlobalComponents` and its attributes in camelCase, so `vue/elements.ts` types `close-label` as `closeLabel`. `tests/unit/elements.test.ts` checks the four files, and the Vue build fails on a tag with no type (`checkUnknownComponents` in `packages/opui/scripts/build-frameworks.mjs`). An event the component's root fires is the component's own too: `types.ts` lists it in `Events` with the type of its event object (`dismiss: Event`, `sort: CustomEvent<SortDetail>`), and the compiler turns it into `onDismiss` in React and Solid, `ondismiss` in Svelte and an emitted `@dismiss` in Vue, which the API docs list one per framework. `tests/unit/naming.test.ts` checks its name. React attaches it with `useListener` from `../react` through a ref callback, since React 19 attaches a custom element's `ondismiss` on a client render but not on hydration. A custom element root also renders `data-hydrating` in every framework, and the element ignores presses while it's there; each framework takes it off once the root has hydrated (`useHydrated` in React, `hydrating()` and `hydrated` from `../solid`, the `hydrated` attachment from `../svelte`, `v-hydrated` in Vue). `pnpm test:apps` presses the close button and a header before each server-rendered app hydrates.

Code the elements share lives in `elements/internal/`: `removeOnNullish` (`nullish.js`), which each element calls right before `customElements.define`, `followControl` (`field-part.js`), which finds and follows the control of a Field part, and `watchProperty` (`watch-property.js`), which calls back when a script sets a property of a control, such as `checked` or `value`. `tests/unit/elements.test.ts` and `tests/e2e/elements.spec.ts` check every element. A script that defines no custom element, such as `menu.js`, or one whose selector changes, updates its rule in `packages/opui/bin/needed-modules.mjs` (`tests/unit/needed-modules.test.ts`).

Every Astro component follows this frontmatter layout:

```astro
---
import type { Props } from "./types.astro"

const {
  class: className,
  disabled,
  label,
  size,
  variant = "outlined",
  ...rest
} = Astro.props
---
```

The Vue component mirrors it in `<script setup>`:

```vue
<script setup lang="ts">
import type { Props, Slots } from "./types.vue-props"

const { disabled, label, size, variant = "outlined" } = defineProps<Props>()
defineSlots<Slots>()
</script>
```

- Derived values go in `computed()`. A value that reads a slot, or reads such a value, is a getter called in the script and the template (`hasEndText()`), since Vue doesn't track slots and a `computed()` would keep its first answer (`tests/unit/vue-slot-getters.test.ts`). For the same reason a loop const that reads a slot stays where it is read.
- Vue casts a left-out boolean prop to `false`, so a boolean prop that a dev warning compares with `undefined` (`closeButton === undefined` on DialogHeader, DrawerHeader and Callout) defaults to `undefined` in the destructuring, like a native boolean attribute the component passes on.
- The caller's `class` is an attribute, never a prop. A root that inherits the attributes gets it from Vue after its own classes; a component with `inheritAttrs: false` reads `$attrs.class` at the end of the root's class list and spreads `attrs` from `useRestAttrs()` or, onto an inner element, `useInputAttrs()` (`../vue`), which leave the class out.
- A `computed()` that lists the attributes reads the ones it leaves out by name (`const { class: _class, style: _style, ...rest } = attrs`): Vue tracks a read of one attribute but not a loop over them, so it would never see an attribute added after mount (`tests/e2e/updates.spec.ts`).
- A component with a `model` is generic over the value it binds (`generic="Model extends CheckboxModel | undefined"`), so `v-model` updates the bound ref with its own type, such as a union of values. It takes `defineProps<Props<Model>>()` with the rest in `props`, `defineEmits<ModelEmits<Model>>()` from `../vue` and `useModel(props, "modelValue")`, never `defineModel`: without a default that emits `Model | undefined`, and `default: undefined` doesn't type-check. A generic prop compiles to `type: null`, so Vue doesn't cast a left-out one to `false`. A checkbox, radio or switch also declares `value`, typed from the model with `NoInfer` (`CheckboxValue` and `RadioValue` in `../vue`) so the bound ref alone sets `Model` and a `value` it can't hold is a type error, and passes it to the input inside `defined()`, since `:value="undefined"` sets the `_value` that Vue's `v-model` reads. `ToggleGroup` takes `Multiple extends boolean = false` first and ties `Model` to it. `pnpm check-components` checks the `useModel` calls against the model.
- A control renders its native element twice, `v-if="bound"` with `v-model` and `v-else` with the attributes as passed, where `bound` from `useBound()` in `../vue` says whether the parent passes `v-model` or a `model-value`, read again before each update: unbound, no `v-model` writes the element when it mounts. The unbound branch sets `checked` only when it's defined, so hydration patches no attribute nobody passed. A group (Tabs, ToggleGroup) provides `bound`, its `groupName` and its model, which its items only read: an item of a bound group sets `checked` from the model, and the group's `@change` on its root writes the model from the native `change` of an input named `groupName`.
- A tag Vue doesn't know as a native element (`parserOptions.isNativeTag` from `@vue/compiler-dom`) is `<component is="tag">`, where Vue would look a bare tag up as a component and warn, unless `isVueElementTag` in `src/utils/framework.js` names it (the `opui-` custom elements, `<search>`, `<selectedcontent>`): the package's Vue build, the site and Vitest compile those as plain elements with `isCustomElement`, so they stay bare tags. The examples keep `<component is="tag">`, since an app that copies one has no such option.

The Svelte component destructures props, snippets and `...rest` from `$props()`:

```svelte
<script lang="ts">
  import type { Props } from "./types.svelte"

  let {
    class: className,
    disabled,
    label,
    size,
    variant = "outlined",
    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>
```

- Derived values go in `$derived()`. Slots are snippets: the default slot is `children`, named slots are camelCased (`end-text` becomes `endText`), and a text region that takes a string or a snippet renders through the shared `content` snippet (`import { content } from "../content.svelte"`, then `{@render content(endText)}`).
- An event's `on<event>` prop stays in the rest when the rest is spread on the element that fires it, as in Solid; only a root whose rest goes to an inner element destructures it and writes it back on the root (`{on<event>}`).
- Two sibling blocks with no whitespace between them in the Astro file stay on one line (`{/if}{#if iconChecked}`): a line break between two blocks is a text node in Svelte, one space the Astro markup doesn't have.
- The components need Svelte 5.57 or later: `{@attach}` came in 5.29, and older versions clear a select's `bind:value` when Chromium updates the `<selectedcontent>` of its `SelectButton`.
- `$bindable()` takes the props the `model` in the component's `api.ts` lists, as `useModel` does in Vue. A context goes through the typed `getContext`/`setContext` helpers in the component's `context.svelte.js`, plain JavaScript typed with JSDoc, since Vite's dependency optimizer compiles a `.svelte.ts` module with the Svelte compiler before anything strips its types.
- A control's input holds the checked state and the component only relays it with the `relayChecked` attachment from `../svelte`, since Svelte tells a component neither whether a prop is bound nor when it drops a value the component wrote to an unbound one. `bind:checked` would set the input from a dropped value, and `bind:group` ties together only the inputs of one component, so each radio would be a group of one, which on hydration hands `null` to the caller's value. The attachment keeps the first state as `defaultChecked`, hands a choice made before hydration to the model and writes the input's state on `change` and after a form reset (`tests/unit/svelte-relay.test.ts`). A bound value the parent sets to `undefined` leaves the input as it is: clear it with `false`, or `""` for a value.

The React component destructures props, slot props and `...rest` the same way, with `className` instead of `class`:

```tsx
import { cx } from "../cx"
import type { Props } from "./types.react"

export default function MyComponent({
  className,
  disabled,
  label,
  size,
  variant = "outlined",
  children,
  ...rest
}: Props) {
  return (
    <div
      className={cx([
        "ui-my-component",
        size && size !== "medium" && `ui-${size}`,
        className,
      ])}
      {...rest}
    >
      {children}
    </div>
  )
}
```

- Slots are props: the default slot is `children`, named slots are camelCased `ReactNode` props. `Astro.slots.has(name)` compiles to `filled(slot)` from `../attrs`, as in Solid: a `0` the caller passes renders in its wrapper, and `null`, `undefined`, a boolean or `""` renders nothing, where `slot && <span>` would print a stray `0`.
- The value of a provided context is memoized with every name it reads as a dependency, so a render of the provider that changes nothing gives its consumers the same object (`tests/unit/react-context.test.ts`). A group's `change` comes from `useHandler` in `../react`, a stable function that calls the latest render's handler from a ref, so an inline handler, as callers write it, doesn't change the context on every render, and the function still narrows `onValueChange` by `multiple`.
- There is no two-way binding: form controls pass the native `checked`/`defaultChecked` and `onChange` through. A group with no native value (Tabs, ToggleGroup) and Rating take `value`, `defaultValue` and `onValueChange`, keep no state, and hand them to their items through context; an item renders `checked` from the group's `value` or `defaultChecked` from its `defaultValue`, like a native radio. React replays no change made before hydration, so such a choice stays on screen and calls nothing, as on a plain React input.
- A component that uses context, state, effects or its own event handlers, or imports an element script, starts with `"use client"`; the others stay server components, so they also render in React Server Components. An element script is a side-effect import at the top of the module, in every framework, so the element is defined before the page hydrates.
- In the Astro file, `set:html=""` on an empty element marks content the browser or a custom element writes (the character count, Copy's status, the toasts, the option the browser copies into `<selectedcontent>`): React gets `dangerouslySetInnerHTML={{ __html: "" }}` and `suppressHydrationWarning`, so hydration leaves it alone. The compiler refuses a `<selectedcontent>` without the mark (`BC212`).

The Solid component (`<Name>.solid.tsx`, Solid 2) starts with `/** @jsxImportSource @solidjs/web */`, which makes TypeScript read the file as Solid JSX instead of the React JSX `tsconfig.json` sets. `pnpm check-components` checks the pragma and the rules below it can see.

- Props are read as `props.x`, never destructured, so they stay reactive, and the rest is `omit(props, ...)`, its keys sorted like a destructuring. A part that takes nothing but the rest and renders the default slot as its root's whole content spreads `props` itself (`<tbody {...props} />`), since a spread inserts `children`. A default, and a derived value that reads a prop, a context or a slot, is an accessor that applies the default only to `undefined` (`const variant = () => (props.variant === undefined ? "tonal" : props.variant)`).
- Each read of a JSX prop builds its DOM again, so a slot read more than once resolves once through `children(() => props.label)`, and a node has one parent, so a slot a list renders is built once per item. A component that provides a context creates its `children()` memos in a `content` function it renders under the provider, so slot content can read the context.
- A ternary, `&&`, `||` or `??` in a component's prop that reads a prop or an accessor reads through an accessor named after the attribute (`invalid()`): Solid compiles such a prop to a memo that takes a hydration id per read, and the server and the client don't read a prop equally often.
- A list is `<For each={items} keyed={false}>`, keyed by index like the other frameworks, never `.map()`, which builds every row again when the list changes. The item is an accessor, read in JSX or in an accessor and never at the top of the callback, so an `items` array of new objects updates the rows in place and keeps their focus. A row with a condition between two elements is rebuilt when its item changes, by design: the condition picks the element, and such a row holds no state.
- A condition is `&&` or a ternary, and `<Show>` only where the content passes the narrowed value to a function or renders it as a tag. A tag that reads a prop is `dynamic(tag)` from `@solidjs/web`, also a per-item tag, declared in the list's callback (`const Tag = dynamic(tag)`), since `<Dynamic>` is deprecated, and a tag that is always one string is the element (`<selectedcontent />`). Ids come from `createUniqueId()`.
- A control keeps its checked prop out of the rest and hands a read of it to `control()` from `../solid` (`const checkedControl = control(() => props.checked)`). The element spreads `checkedControl.server`, which prints the state on the server only, and takes `checkedControl.ref`, which sets it on a client render and on each node that replaces the element, such as Rating's clear radio when `required` turns off, leaves a node it hydrates alone and then writes `checked` only when the value it reads changes, as Svelte and Vue do. In the rest it would be written again on every run of the element's spread, over the user's choice (`tests/e2e/models.spec.ts`). An input whose owner holds the checked state (`TabsItem`, `ToggleButton`, Rating's radios) follows it the same way, with the owner's default as the second argument.
- A group (Tabs, ToggleGroup) and Rating take `value`, `defaultValue` and `onValueChange`, keep no state, and hand them to their items through a context of getters in `context.solid.ts`, created with `null` outside a provider. A change the caller doesn't store stays on screen, as on a native Solid input.
- An event's `on<Event>` prop stays in the rest, and a custom element root adds `{...hydrating()}` and `ref={[props.ref, hydrated]}` from `../solid`, with `ref` out of the rest.

### Key Rules:

- **Undefined attributes and attributes before the spread**: `tests/unit/component-contract.test.ts` renders every case again with each attribute set to `undefined`, `null` and a value, and says how to keep the component's attribute or settle which value wins.
- **Attributes from the root**: the contract test renders a part without its root, so it can't see an attribute the root hands down through context. When another element points at it, the part destructures the attribute, renders the root's value over its own (`id={dialog?.titleId ?? id}`) and warns in development when it gets a different one (`warnReplacedId` on `DialogTitle`). `tests/unit/dev-warnings.test.ts` renders each part inside its root.

---

## 2. Component Composition & Tags

### Dynamic Elements (Polymorphism)

For components that can be different HTML elements (e.g., `Button` as `<a>` or `<button>`), use a dynamic `Tag` variable.

```astro
---
const { as: Tag = Astro.props.href ? "a" : "button", ...rest } = Astro.props
---

<Tag {...rest}><slot /></Tag>
```

- **Inference**: Default to `"a"` if `href` is present, and allow an override via the `as` prop.
- **Link components**: In React, Solid and Vue, `as` also takes the link component of the app's router (Next's `Link`, Solid Router's `A`, Nuxt's `NuxtLink`): give the props type in `types.ts` a `Link = never` parameter and write `as?: "a" | Link | undefined` in the branch with `href`, then pick the tag with `disabledLink(as, disabled)` and spread `tagAttrs(Tag, disabled, href)` (`../tag`), which pass `href` to the component and render a disabled one as the plain disabled `<a>`. The compiler makes the React and Solid props type and the component generic over that link component, which `as` infers, and joins its own props with `LinkProps` (`../react`, `../solid`), so `prefetch` on Next's `Link` type-checks.
- **Button type**: A rendered `<button>` gets `type="button"` unless the user passes `type`, so it never submits a form by accident.
- **Spreads on a dynamic tag or a custom element**: Astro lets an `undefined` spread value remove an attribute set before it on a `<Tag>` or a custom element, so spread `{...defined(rest)}` (`../attrs`) there. `tests/unit/tooling-bugs.test.ts` says when Astro no longer needs it.
- **`<selectedcontent>`**: Astro's compiler drops the end tag of `<selectedcontent>`, which it treats as a void element, so `SelectButton` renders `<selectedcontent>` through a variable tag (`const SelectedContent = "selectedcontent"`), which keeps its end tag. The compiler writes such a tag as the element in the other frameworks. `tests/unit/component-whitespace.test.ts` checks the rendered SelectButton, and `tests/unit/tooling-bugs.test.ts` says when Astro no longer needs it.

### Styling Inheritance

Components often share another component's styles (`Accordion` and `Dialog` look like a `Card`, `Menu` like a `List`, `Menu`, the `Combobox` list and the `FileUpload` message open like a `Popover`, `Tooltip` positions like an `Anchor`). The shared stylesheet lists every root it styles (`card.css` targets `:where(.ui-accordion, .ui-card, .ui-dialog)`, and the header, content and footer of `:where(.ui-dialog, .ui-drawer)`, `list.css` `:where(.ui-list, .ui-menu)`, `popover.css` `.ui-menu`, `.ui-popover`, the `Combobox` list and the open `FileUpload` message, and `anchor.css` `:where(.ui-anchor, .ui-tooltip)`), so a component renders only its own root class and the variant class it styles.

---

## 3. Class Management

Use `class:list` on an element in Astro, and `class={cx([...])}` with `cx` from `../cx` on a variable tag such as `Tag` (`pnpm check-components`). Every library-owned class is prefixed with `ui-`; the public prop API stays unprefixed (`<Button size="small" variant="outlined">`) and the component interpolates the prefix when rendering. `pnpm check-components` checks the prefix and that every framework keeps Astro's order.

Follow this order:

1.  **Component Base Class**: The primary CSS class, prefixed (e.g., `"ui-button"`).
2.  **State Objects**: Boolean flags as quoted prefixed keys (e.g., `{ "ui-dot": dot }`).
3.  **Variant Props**: Interpolate the prefix from the prop value, and skip the default, which adds no class (e.g., `size && size !== "medium" && \`ui-${size}\``).
4.  **External Class**: `className` comes last, unprefixed, to allow for overrides. In Vue the class is an attribute (section 1).

Native states use native attributes, not classes: a disabled `<button>` gets `disabled`, and a disabled link loses its `href` and gets `role="link"` and `aria-disabled="true"`. The CSS matches a disabled control with `:disabled`, which also covers a control in a disabled fieldset, next to `[aria-disabled="true"]`, the variant an author manages: it looks the same, stays focusable and needs a script to block the change. Stylelint rejects state classes (`opui/state-classes`) and the `[disabled]` attribute selector (`opui/disabled-pseudo`).

### Naming props, values and classes

One concept has one prop name and one set of values in every component. `tests/unit/naming.test.ts` checks every `api.ts` against this model, with no allowlist. A new rule lands with its check, in the change that makes the check pass.

| Concept                            | Prop                           | Values                                                                    |
| ---------------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| Paint only                         | `color`                        | `accent`, `critical`, `info`, `neutral`, `primary`, `success`, `warning`  |
| Meaning                            | `severity`                     | `critical`, `info`, `neutral`, `success`, `warning`                       |
| Surface                            | `variant`                      | `elevated`, `filled`, `line`, `outlined`, `plain`, `tonal`, `transparent` |
| Size                               | `size`                         | `x-small`, `small`, `medium`, `large`                                     |
| Density                            | `dense` (boolean) or `density` | `dense`, `normal`, `spacious`                                             |
| Shape                              | `round` (boolean) or `shape`   | `circle`, `rounded`, `squared`, `squircle`                                |
| Layout axis                        | `orientation`                  | `auto`, `horizontal`, `vertical`                                          |
| Side of a trigger or the viewport  | `side`                         | `block-end`, `block-start`, `inline-end`, `inline-start`                  |
| Alignment on that side or in a row | `align`                        | `start`, `center`, `end`                                                  |
| Corner                             | `corner`                       | `start-start`, `start-end`, `end-start`, `end-end`                        |
| Free CSS position                  | `positionArea`                 | any `position-area` value                                                 |
| Checked state                      | `checked`                      | the native attribute                                                      |
| Open state                         | `open`                         | the native attribute, on a `details`, `dialog` or popover root            |
| One or many                        | `multiple` (boolean)           | the native attribute                                                      |
| Overflow on the layout axis        | `overflow`                     | `menu`, `scroll`, `shrink`, `wrap`                                        |
| Primary text                       | `label`                        | a string, with a `label` slot for rich content                            |
| Secondary text                     | `description`                  | a string, with a `description` slot for rich content                      |
| A visible label made invisible     | `hideLabel` (boolean)          | renders `.ui-sr-only` on the label                                        |
| A list of entries                  | `items`                        | objects with `label`, `value` and `description`                           |

- **Values:** a component accepts the values it supports from its set.
- **`color` and `severity`:**
  - `color` changes paint and nothing else.
  - `severity` says what something means, and adds the cues that meaning needs: an icon, a shape-coded dot. Meaning never rests on color alone.
  - `primary` is emphasis, not meaning, so it is a `color` only.
  - `accent` paints in the current palette, so a `.ui-scope` with `--ui-palette-hue` picks its hue.
- **Variant words keep Material 3's meaning, and describe the resting look; a hover or selected tint never counts against them:**
  - `filled` is a solid fill in the component's own color: the accent on actions (Button, ControlGroup, Tabs), a surface on fields, containers and tracks.
  - `tonal` is the tonal surface or palette tint.
  - `outlined` is drawn in the border color with no fill.
  - `elevated` is raised with a shadow.
  - `transparent` has no surface and no border at rest. A text button is `transparent`.
  - `plain` is the page surface with no border, and differs from `transparent` on a tinted parent.
  - `line` is an indicator with no track.
- **Every enum names its default:**
  - The default adds no class. It maps to `null` in `api.ts`, where it shows as the default.
  - The exceptions are `as` and `type`; `choice`, `color`, `leader`, `severity` and `state`, where leaving the prop out means none; `popover` on a part that always shows without it; and free strings.
- **One class shape per kind of value:**
  - A value of `variant`, `size`, `color`, `severity`, `side`, `orientation`, `density`, `shape` or `corner` renders `.ui-<value>` (`.ui-filled`, `.ui-block-start`).
  - A value of `align`, `overflow` or a component's own enum renders `.ui-<prop>-<value>`, so the class says which prop it belongs to (`.ui-align-end`, `.ui-overflow-scroll`, `.ui-backdrop-transparent`, `.ui-marker-animation-flip`).
  - The default renders nothing, in every framework and in HTML.
- **Booleans and enums:**
  - A modifier with one alternative is a boolean and renders the class of the same name (`round` gives `.ui-round`, `stickyHeader` gives `.ui-sticky-header`). `hideLabel` is the one exception and renders `.ui-sr-only`.
  - A boolean is off when it's left out, so its class is never the framework default. Its name says what turning it on does, never what it turns off: no `no`, `non`, `not` or `un` prefix, no `less` suffix, and no `hide` prefix except `hideLabel` (a Tooltip shows its arrow with `arrow`, not `hideArrow`). `.ui-not-rich-text` is the one exception, since it ends a `.ui-rich-text` scope from inside instead of turning off a feature of its own element.
  - When the usual case is the one people turn off, the modifier is an enum with the usual case as its named default (Carousel `buttons`: `inside`, `none`, `outside`).
  - A modifier with several values is an enum named after the concept.
  - `tests/unit/naming.test.ts` fails on a boolean and an enum for one concept. A component never has two booleans for one axis either (`overflow`, not `scrollable` and `shrink`).
- **One or many is the native `multiple`,** layout along an axis is `orientation` and overflow along it is `overflow`.
- **`align` has one default per part,** wherever the part appears: `tests/unit/align.test.ts` renders every part with an `align` option in every framework.
- **Text:**
  - The primary text of anything is `label`, a string prop with a slot of the same name for rich content. Secondary text is `description`. Never `headline`, `text` or `title`.
  - Item objects (`FileUploadItem`, `MenuItem`) use `label`, `value` and `description`, and a list of them is `items`.
  - The default slot is the main content, never the label. On a choice control (Checkbox, Radio, Switch, ToggleButton) the label is the main content, so there the default slot is the label and `label` is its string shorthand.
- **Accessible names:**
  - When the visible label can be hidden, the prop is `hideLabel`, which renders `.ui-sr-only` on the label.
  - A component with no visible text takes `aria-label` from the caller, and its types require it or `aria-labelledby` (`AvatarGroup`, `Carousel`). Apart from `label` and `hideLabel`, no prop supplies or hides a name.
  - An `Avatar` stands in for a person, so its `label` is the name: the `alt` of the photo, or `.ui-sr-only` text after `aria-hidden` letters. Without `label` it is decorative. Its link and button types require `label`, `aria-label` or `aria-labelledby`.
  - A group whose role depends on a prop warns in development without a name (`warnUnnamedGroup` in `../dev`, `ToggleGroup`), and a container with a title part names itself from it through context (`Dialog`, `Drawer`, and a `Fieldset` rendered as another element).
  - The name of a control the component generates inside one of its parts is `<part>Label`, such as `closeLabel` on `DrawerHeader`.
  - A boolean that adds that control starts with the same word: `closeButton` with `closeLabel` on `Callout`, `DialogHeader` and `DrawerHeader`, and `markers` with `markerLabel` on `Carousel`. `tests/unit/naming.test.ts` checks each part that lists both.
  - The icon of that control is the `<part>-icon` slot, such as `close-icon` on `DrawerHeader`, and replaces the default `svg`. `tests/unit/naming.test.ts` checks that it sits next to its `<part>Label`.
  - A component never joins a number and words into one name, since their order depends on the language. The caller passes the whole translated string (`<Badge hideLabel label="5 unread messages">`).
- **Native names:**
  - A prop that passes straight to the element keeps its lowercase native name (`closedby`, `commandfor`, `popover`, `for`). React maps `for` to `htmlFor`, like the element. An inherited native attribute such as `title` keeps its name, so the `label` rule only applies to props the component defines.
  - A prop the component interprets is camelCase, and never reuses a native name for something else (Badge `invisible`, not `hidden`).
  - An overlay that a trigger addresses with `commandfor` or `interestfor` requires `id` in its types (Drawer, Menu, `TooltipContent` and an `AnchorContent` with `popover`).
- **One class, one meaning:**
  - A part class (`.ui-text`, `.ui-label`) is never also a variant.
  - Size words on a component root are its size. On a text element they are its text size, and a component's own rules win.
  - `.ui-dot` means a dot is shown, on Badge (the indicator is only a dot) and on Chip (the severity dot). The two roots differ, the visual is the same.
- **`start` and `end` are logical,** along the axis that fits: inline for slots in a row (`.ui-start`, `.ui-end`), block for text above and below a field (`startText`, `endText`). Inside a field's box, the regions above and below the input are `top` and `bottom` (`.ui-top`, `.ui-bottom`).
- **Slots and parts:**
  - A slot has one name in all frameworks, kebab-case in Astro and Vue (`start-text`) and camelCase in React, Solid and Svelte (`startText`). When a name clashes with a prop in one framework, the slot is renamed everywhere. The allowed names are listed in [src/component-api/AGENTS.md](../../../src/component-api/AGENTS.md#names).
  - The block regions of a container are parts, never slots: `.ui-header`, `.ui-content`, `.ui-actions` for buttons and `.ui-footer` for anything else at the end. Dialog and Drawer end in `.ui-footer`, where `.ui-actions` groups the buttons.
  - A part styled only under its root has a bare role class (`.ui-header`, `.ui-label`, `.ui-indicator`). A class that is also styled on its own, or shared by several roots, is a root class and carries the component name (`.ui-field`, `.ui-field-group`). `.ui-card-link` is the one exception, since `.ui-link` is the Link root.
  - A part's CSS reaches it with child combinators (`> .ui-label`), so a bare part class never styles the part of the same name in a nested component.
- **Every option is one of three kinds:** a prop with an HTML equivalent (`class` or `attribute` in `api.ts`), an HTML-only class or attribute (`frameworks: ["html"]`), or a prop-only behavior with no output (`keepOpen`). Every class a stylesheet adds is named by an option or a part.
- **The checked state uses the native name and each framework's native semantics:**
  - In React, `checked` with `onChange` is controlled and `defaultChecked` is uncontrolled.
  - In Solid, `checked` with `onChange` behaves like a native Solid input: a change the caller doesn't store stays on screen.
  - In Svelte, `checked` is `$bindable()` where one input owns the state.
  - In Astro and Vue, `checked` is the native attribute.
  - Inside a group that owns the value (ToggleGroup), the group wins.

---

## 4. Parts and Slots

Containers compose, controls configure. Each component has one way to use it.

### Parts (containers)

Containers with block regions (Card, Dialog, Drawer, Accordion, Callout, Anchor, Tooltip) expose a part per region, with flat names: `CardHeader`, `DialogFooter`, `AccordionSummary`.

- A part's name is its root's name plus the region, and it renders that region's element and class (`CardActions` renders `.ui-actions`).
- Each part renders its own wrapper. The root renders its children as they are, and never wraps, reorders or inspects them.
- Defaults live in the part that renders them: `AccordionSummary` renders the chevron, `CalloutIcon` the severity icon.
- Parts must be direct children of their root, because the CSS targets `> .ui-header`, `> .ui-content` and so on. Title parts sit inside their region part: `DialogTitle` in `DialogHeader` and `DrawerTitle` in `DrawerHeader`. Other titles are plain headings in their region part, like `<h3>` in `CardHeader` or `CalloutContent`.
- Ids and settings reach parts through context, one file per framework: `context.astro.ts` (with `createContext` from `../context.astro`), `context.react.ts` (`"use client"`), `context.solid.ts`, `context.svelte.js` and `context.vue.ts` (an `InjectionKey`, provided as a `reactive()` object). All take their shape from the `Context` type in `types.ts`, and a folder with one has all five; `pnpm check-components` checks them. Ids are deterministic, so every framework renders the same markup on the server. In Astro a part only reaches the context when it renders inside the provider's render: a custom element, a tag held in a variable or a framework island between the two renders its content first. A part that means nothing outside its parent warns through `warnOutsideParent` in `../dev`, and the Astro getting started page lists what to pass instead.

```astro
<Card variant="outlined">
  <CardHeader><h3>Title</h3></CardHeader>
  <CardContent>Text</CardContent>
  <CardActions align="end"><Button>Open</Button></CardActions>
</Card>
```

### Props and slots (form controls and small components)

Form controls (Field, Checkbox, Radio, Switch), ListItem, Chip, Badge and the like keep a prop and slot API. A text region takes a string prop as a shorthand and a named slot for rich content. Check that a named slot exists before rendering its wrapper, and trim its edges:

```astro
---
import { trimEdges } from "../whitespace"

const labelSlot = Astro.slots.has("label")
  ? trimEdges(await Astro.slots.render("label"))
  : ""
const LabelTag = label || labelSlot ? "span" : Fragment
---

<div class="ui-component">
  <LabelTag class="ui-label">{label}<Fragment set:html={labelSlot} /></LabelTag>
</div>
```

`tests/unit/component-whitespace.test.ts` checks the whitespace around every slot in the `api.ts` files, and `tests/unit/component-formatting.test.ts` that a component renders the same from its source formatted at printWidth 40 and 200.

Write the space between two inline siblings as `{" "}` at the end of the line. Whether Astro renders a bare line break there depends on the parent and on the project's `compressHTML`, so `pnpm build-components` refuses one (`--explain BC214`).

---

## 5. Form & Input Patterns

### State belongs to the app

A component renders its props as HTML and wires up what the platform needs: ids, labels, ARIA, and the custom elements that make a native feature work without a framework. It keeps no state of its own, so it never holds, adopts, restores or corrects a value: no magic. A form control hands its checked state to the native element in the framework's own way (`bind:checked` or `bind:group` in Svelte, `v-model` in Vue, `checked` or `defaultChecked` with `onChange` in React and Solid) and behaves like that framework's native control bound the same way, before the page hydrates, after a change and after a form reset. A `Field` holds no control: the user writes their own `<input>`, `<select>` or `<textarea>` inside it and binds it themselves. A group with no native element for its value (Tabs, ToggleGroup, Rating) takes `value` and reports each choice like a set of native radios bound in that framework. Reading a prop to render is fine: Rating's checked star, the tab a `Tabs` value checks, Stepper's current step. `tests/e2e/native.spec.ts` and `pnpm test:apps` compare every bound control with the native one; a new case is a row in `tests/apps/native/cases.ts` and a form in each framework's pair in `tests/apps/native/`.

### Label Wrapping

Checkbox, Radio and Switch wrap their control in a `<label>` root, which makes the whole row the hit area and names the control.

### Field Labels

Field and OneTimeCode render a `<div>` root with a `<label class="ui-label" for>` inside, around a control the user writes in the default slot. The required `for` prop (`htmlFor` in React) is the control's `id`, which the user sets on it, so the component never generates one. The label alone names the control, so a button can go in `.ui-start` or `.ui-end` without sitting inside a `<label>` or joining the name. Inside `.ui-field-container` the parts come in the order they're drawn, `.ui-top`, `.ui-start`, the control, `.ui-end` and `.ui-bottom`, so Tab and screen readers reach them in that order without `reading-flow`.

### End Text & ARIA

A component that renders its own control and a text that describes it gives the text a part id (see [Unique IDs](#unique-ids)) and points the control's `aria-describedby` at it, like the description of `FileUpload`. Checkbox, Radio and Switch are the exception while their `<label>` root wraps the control: the label names it and already includes the end text, so they don't link it. A Field or OneTimeCode doesn't own the control, so it never sets `aria-describedby`: it names each part it shows after `for` (`${for}-start-text`, `-top`, `-start`, `-end`, `-bottom` and `-end-text`), and the user lists the ones the field shows in that order in the `aria-describedby` of their control, so a unit, a hint or an error is read after the name in any word order. A `.ui-start` or `.ui-end` that only holds buttons stays out of the list. The `for` row of `src/component-api/field/api.ts` and `src/docs/components/field.astro` tell the user so.

### Input Attribute Mapping

Native input attributes (`disabled`, `name`, `value`, ...) reach the input through `...rest`, so don't destructure and re-pass them. Destructure only the attributes the component merges, spread `...rest` first, then set the merged values so they win.

```astro
<CheckboxInput {...rest} aria-invalid={error ? "true" : ariaInvalid} />
```

### Sub-component Decomposition

For complex inputs (like `Checkbox` with custom visuals), split the component into a wrapper (`Checkbox.astro`) and a raw input (`CheckboxInput.astro`) to keep the root element clean. The raw input is a public part too: it is exported from the barrels and documented in its own `api.ts` (`checkbox-input`), for layouts where the label sits elsewhere, such as the end of a list item.

### Form Structure: Fieldset, FieldLegend, FieldDescription, FieldGroup

Inside a `Fieldset`, `FieldLegend` comes first, then an optional `FieldDescription`, then a `FieldGroup` that wraps the form controls. A control never sits directly after `FieldLegend` or `FieldDescription`.

---

## 6. Identification & Accessibility

### Unique IDs

Use `createId(Astro.locals)` from `../id` for ids in Astro; when no middleware sets `Astro.locals.$id`, it sets one that counts per prefix, so the ids are unique in the request. The compiler writes `useId()` in React and Vue, `createUniqueId()` in Solid and `$props.id()` in Svelte, so ids match between server and client and two instances never collide. Only generate an id for elements the component links itself; don't generate an input `id` the user didn't pass.

A component with several linked parts takes one base per instance, the `id` the user passed or one generated id, and names each part after it: `${base}-description`, `${base}-legend`, `${base}-title`. A Field or OneTimeCode names its parts after `for`, the control's own `id`, instead. In Astro, `createIds(Astro.locals, prefix, id)` from `../id` returns that function and asks `$id` for the base at most once; in the other frameworks the base is `` id ?? `${prefix}-${uid}` ``. `tests/unit/component-ids.test.ts` checks it in every framework.

```astro
---
const { description, id } = Astro.props
const ids = createIds(Astro.locals, "file-upload", id)
const inputId = ids()
const descriptionId = description ? ids("description") : undefined
---

<input aria-describedby={descriptionId} id={inputId} type="file" />
```

### Default Icons

A part renders the default icon, so users can leave it out or put their own `svg` in its place, and a theme swaps every default by setting the `--ui-icon-*` tokens. `tests/unit/build-icons.test.ts` fails on a component that renders an `svg` with shapes, and says what to render instead. The stylesheet paints only an `:empty` `svg`, so a slotted one keeps its shapes, as a mask in `currentColor`, with a system color in forced colors and `print-color-adjust: exact`, since a mask is a background. A component whose markup is another component's leaves the painting to that stylesheet: a toast is a `Callout`, so `toaster.css` draws no icon.

---

## 7. Data-Driven Components

For repetitive structures (Menu, Stepper, Timeline), take an `items` prop next to the default slot, so manual entries still work after the generated ones.

---

## 8. Development Workflow

1.  **Read the Spec**: The docs page `src/docs/components/[name].astro`, its examples in `src/component-examples/[name]/`, and the documented props, slots and classes in `src/component-api/[name]/api.ts` (see `src/component-api/AGENTS.md`).
2.  **Implement**: Follow the component workflow in the root `AGENTS.md` and the checklist in Section 0.
3.  **Verify**: Run `pnpm exec vitest run tests/unit/component-contract.test.ts tests/unit/parity.test.ts -t <Name>`, then check the pages at `/[framework]/components/[name]` and the fixture pages at `/[framework]/test/[name]`, which only exist with `OPUI_TEST_PAGES=1`.

---

## 9. Tokens, Forced Colors and More Contrast

### Read global tokens, never scale tokens

Component CSS reads `--ui-*` global tokens and its own `--_*` local tokens, and `pnpm check-css-vars` fails on a palette step, an Open Props value or a literal `px`, `rem` or other absolute length, with what to read instead. A `--_*` input documented in `src/component-api/custom-properties/` may default to a length in its `:where()` rule, such as a Drawer's size, because it is the local token to change it; modifiers such as `.ui-large` set it from global tokens. When a component has a job an existing global token names, it reads that token: `--ui-control-border-color` for the border of an unfilled control, `--ui-control-bg-color` for its fill, `--ui-control-icon-size` for the icons in a control, `--ui-control-radius` and its `-x-small`, `-small` and `-large` sizes for a control's corners, `--ui-field-border-color` for a field's border and for any other edge that needs 3:1 to show an extent or a state (the `Progress` track, a `Stepper` marker), `--ui-control-border-color-filled` for a filled one, `--ui-selected` and `--ui-on-selected` for the fill of a selected item, `--ui-selected-strong` and `--ui-on-selected-strong` for the mark that has to stand out on its own (a current marker, the bar of a selected row, a filled selected tab, the done part of a progress bar or track), `--ui-primary-text`, `--ui-critical-text` and the other intent `-text` tokens for colored text outside a severity scope, `--ui-critical-fill`, `--ui-info-fill`, `--ui-neutral-fill` and `--ui-success-fill` for an intent fill under `--ui-on-fill` text (its border keeps the intent color, and a checked mark, which needs 3:1, keeps the limit in `choice.css`), `--ui-surface-tonal-hover` for a hovered tonal surface, `--ui-state-disabled-opacity` for every disabled control plus `--ui-text-disabled` for the label of a control without a fill (text and outlined buttons, outlined chips, toggle buttons), `--ui-underline-*` for underlines, `--ui-choice-accent` for a checked mark, `--ui-track-bg-color` for an empty track, `--ui-shadow-control` for a control's shadow, `--ui-shadow-overlay` for a floating surface, `--ui-radius-small` for a small part, `--ui-font-size-caption` and `--ui-font-size-small` for small text, `--ui-space-N` for every gap and padding, and the `--ui-palette-*` tokens for the shades of the current palette inside a severity scope. A new token is named by its job, not the component, is declared in `theme.base.css` with today's value, or optional with today's value as the fallback at every read site, has an `--ui-on-*` pair when it is a fill, and gets an entry in the spec module of its `theme.base.css` section in `src/tokens/sections/`, with its description and, when it guarantees contrast, its promise, a CHANGELOG entry and a What's new note.

### Declared and optional tokens

Every theme token has a kind in its spec entry (`src/tokens/spec.ts`), and `pnpm check-tokens` checks `theme.base.css` and every read and write of a `--ui-*` token in the component CSS against the spec:

- A declared token has a value in `theme.base.css`. Primitive tokens and derived global tokens are declared.
- An optional token is a commented-out line in `theme.base.css` with the value an unset theme gets, and its entry holds the fallback every read site uses (`--ui-button-radius` falls back to `--ui-control-radius`, then `--ui-radius`, everywhere). The line is the first link of that fallback, never an example, unless that link is a local token no theme can set (`--ui-ease-move` falls back to each component's `--_ease`), where the line is an example marked `/* Example: --ui-ease-move: var(--ui-ease); */`: the entry type in `src/tokens/spec.ts` refuses an `example` beside any other fallback, and `specProblems` in `src/tokens/checks/entries.ts` asks for one there. An entry whose read goes through a local gives that expression as its `read` and publishes the fallback it resolves to: `fallbackProblems` in `src/tokens/checks/reads.ts` fills in the locals, and also fails on a published fallback that reads an unset token bare. Most component tokens are optional, so a theme that doesn't set them costs nothing.
- An opt-in token changes output by being set at all. It is allowed only where no single value reproduces the look of an unset theme: an inherited color, size or weight, or a presence that adds room, such as a filled accordion summary padding its panel (an optional entry marked `presence`). Its line in `theme.base.css` holds an example value, not what an unset theme gets, marked `/* Example: --ui-x: value; */`, so its description says what happens then. `themeCssProblems` in `src/tokens/checks/theme.ts` fails on an example line without the mark and on the mark on what an unset theme gets. Where a neutral value exists, the token is a plain optional token with that fallback instead (`--ui-range-thumb-shadow` falls back to `0 0 transparent`).
- A switch token names a mode a theme picks, such as `--ui-button-hover`, and its entry lists the `options` the style queries test. A `@container style()` query reads the parent's value, so the docs tell a theme to set a switch on an ancestor, never on the component itself, and the build lists the components that test it in `queriedBy` (`src/tokens/selectors.ts`).
- An optional global token is one that several components read, each with a default of its own, so one theme value unifies them: `--ui-selected`, `--ui-on-selected`, `--ui-control-accent`, `--ui-control-on-accent`, `--ui-choice-accent`, `--ui-track-bg-color`, `--ui-control-border-color`, `--ui-control-border-color-filled`, `--ui-control-bg-color`, `--ui-control-icon-size`, `--ui-border-color-raised`, `--ui-menu-padding-block` and `--ui-menu-radius`. `--ui-control-accent` and `--ui-control-on-accent` are the accent every control shares: `Button` and `ControlGroup` read them before `--ui-palette-strong`, `Choice` and a range field before `--ui-primary`, and each component's own `--ui-button-accent` or `--ui-choice-accent` still comes first. Its entry is marked `perComponent`, which a token gets only when its read sites need different defaults, and its line in `theme.base.css` is an example, marked like an opt-in token's; a second read of an optional token with a new fallback is an optional global token or a bug, never a third kind.

An edge a theme can add is switched on by a `-border-width` read with a `0px` fallback, like the chip, badge, callout, table, tooltip, list, message, tabs divider, drawer divider and range thumb edges, and drawn in `--ui-border-color` unless a theme needs the edge in another color, which a `-border-color` read with a fallback gives, so the color only colors and the width turns the edge on: `--ui-card-border-width` and `--ui-card-border-color`.

A component token for the default size only is never reset to `initial`: either the component reads it into a local in its root rule and the size classes set that local (`--ui-chip-font-size`), or, where the size classes already set the component's tokens in scope, as `Checkbox`, `Radio` and `Switch` do, every rule that sets another size, the size classes and a dense `List`, sets the token to that size's own value (`--ui-radio-size`, `--ui-switch-thumb-inset`). When the unset value is a fit the component computes, the token falls back to `auto` and those rules set it to `auto` (`--ui-radio-dot-size`, `--ui-switch-thumb-checked-size`). A switch between two looks is a mode a theme names (`--ui-button-hover: none`, `--ui-button-edge: shade`), not an amount or a color whose mere presence replaces another token's value.

A new token is declared when one default serves every reader, optional when a component has a sensible default of its own and a theme rarely needs it, and an optional global token only when the job already spans components. Prefer a formula of an existing token over a new one, and a `-filled` or size suffix over a second family. A token works on every surface it can land on, translucent where it has to (`--ui-border-color`), so no token restates another for a context: `tests/unit/css-properties.test.ts` fails on an `-on-raised` or `-on-filled` name. Every token also has a tier, `primitive`, `scale`, `global`, `component` or `local`, the `tier` of its spec section, or of its entry where the two differ, shown on the Theme tokens page and exported in `tokens.json`. A primitive token is a value a theme sets that others are computed from (`--ui-palette-hue`, `--ui-density`, the strengths the contrast rules tighten), a scale token is a step computed from the primitives and read by no component (`--ui-font-size-100` to `900`), a global token is what components read, the optional ones with a default per component marked `perComponent`, a component token is named after one component, and a local token is a `--ui-*` property a component reads but no theme sets, such as `--ui-anchor-position-area`, listed in `src/tokens/sections/local-tokens.ts`. `tierProblems` in `src/tokens/checks/tiers.ts`, run by `pnpm check-tokens` with the pages each `api.ts` names, checks each tier against the stylesheets that read the token, and takes the reason for an exception in the section's `readBy` or the entry's `tierReason`.

A theme sets a component token only where the global or the chain it falls back to doesn't give its value, and an optional token stays only while a theme needs it: the theme check's `restated-fallback` flags a line that restates what the token falls back to, and `tests/unit/theme-tokens.test.ts` (global first) fails on an optional token that no example theme or Theme builder control sets and no token falls back to.

### Naming tokens

A new token follows the naming model, so each word means one thing. `tests/unit/css-properties.test.ts` checks the rules it can see, with the rule in each message; these need judgment:

- `--ui-on-{fill}` is the text and icon color on a fill: `--ui-on-primary`, `--ui-on-selected`, `--ui-palette-on-tonal`. `tests/unit/css-properties.test.ts` fails on a `-contrast` name.
- `-text` after a color is that color tuned for reading: `--ui-primary-text`, `--ui-invalid-text`. Every intent has one, derived within the lightness limits that `theme.base.css` keeps private (`--_ui-*`), and a component that colors text or a mark with an accent an optional global token sets keeps it within `--ui-control-accent-min-lightness-dark` and `--ui-control-accent-max-chroma-dark`.
- A component token is its prefix, its parts, its variant or state, its ending, then a size step and `-filled` (`--ui-button-hover-shadow`, `--ui-button-outlined-bg-color`, `--ui-button-padding-inline-small`, `--ui-button-accent-filled`): `outlined` is a variant before the ending and `filled` one after it, the `variant` of a spec entry, and a global token is a family and the words its production allows, its variant or state last (`--ui-control-border-color-filled`, `--ui-text-disabled`): `tests/unit/token-names.test.ts` fails on a token in `tokens.json` that `parseTokenName` in `src/tokens/token-names.ts` can't read, which takes the parts of each prefix from `PARTS` and the words of each family from `ROLES` and `TUNINGS` there.
- `--ui-contrast`, `--ui-density` and `--ui-motion` are preferences, the `preference` production of the grammar: the reader's choice, set by the page, a `.ui-scope` or a media query (`prefers-contrast`, `prefers-reduced-motion`), never by an example theme. A theme writes a size for a density of 1 and multiplies it by `var(--ui-density)`, and a font size for a font scale of 1 and multiplies it by `var(--ui-font-scale)`.
- `light` and `dark` only name a color scheme, `inverse` only the opposite of it, `primary` only the brand color, and `elevated`, `filled` and `tonal` only their variants. `raised` is any surface above the page.
- One part, one word: the radius family is `--ui-radius-*`, and the Switch part is the thumb.
- The default of a family is the bare name, and modifiers add a suffix: `--ui-text`, `--ui-text-strong`, `--ui-text-subtle`; `--ui-surface`, `--ui-surface-filled`, `--ui-surface-tonal`, `--ui-surface-inverse`. A family whose default depends on where it's read names each context instead: `--ui-font-size-body` for page text, `--ui-font-size-control` for controls.
- `control` is anything a user operates (buttons, chips, toggles, tabs, fields), and `field` is the subset that holds a value. A `--ui-field-*` token exists only where fields differ from other controls, and the size tokens of each are aliases of `--ui-control-size*`.
- A token that names a color by its job carries no suffix (`--ui-primary`, `--ui-selected`, `--ui-button-accent`). A token that names a property of a part ends in what it paints. The focus ring is a part drawn as an outline, so each of its tokens ends in the `outline-*` property it sets (`--ui-focus-ring-color`, `--ui-focus-ring-width`). `jobColorProblems` in `src/tokens/token-names.ts`, run by `tests/unit/token-names.test.ts`, fails on a token that gives a job color the ending of a part.
- A component token ends in one of the `ENDINGS` in `src/tokens/token-names.ts`, and `tests/unit/css-properties.test.ts` fails on one that doesn't.
- `-offset` is a distance from an anchor outside the element (a tooltip from its trigger, a focus ring, an underline), and `-inset` a distance of a part from the inside edge of its container (`--ui-select-arrow-inset`, `--ui-switch-thumb-inset`, `--ui-tabs-selected-inset`).
- `-padding` is one length, the same on every side, since components put it in `calc()` and `max()`. A design with two axes gets `-padding-block` and `-padding-inline` beside it or instead of it (`--ui-callout-padding-block`, `--ui-list-item-padding-block`), which take one length or the start and end of their axis.
- `-divider-gap` is the space on each side of a line, as `--ui-divider-gap` is the margin on each side of a `Divider` (`--ui-list-divider-gap`, `--ui-menu-divider-gap`).
- An icon's color is `-text-color`, whatever paints it, a mask, a fill or `currentColor` (`--ui-select-arrow-text-color`).
- A component token starts with a prefix in `PREFIXES` in `src/tokens/token-names.ts`: its component, or the thing it paints (`--ui-toast-*` for `Toaster`, `--ui-choice-*` for `Checkbox`, `Radio` and `Switch`, `--ui-menu-*` for `Menu` and the select picker of `Field`).

### Renaming tokens

A released token keeps its name, which is also its `tokens.json` path, until the next major. A rename within a major keeps the old name working until then:

- Add the old name to `DEPRECATED_TOKENS` in `src/tokens/renamed.ts`, with the new name, the release that renames it as `since` and the next major as `removeIn`, and rename the spec entry in its section.
- A declared token reads the old name first: `--new: var(--old, <value>)` on every declaration in `theme.base.css` or `css/theme.palette.css`. Every read of an optional token does: `var(--new, var(--old, <fallback>))`. The build strips these fallbacks before its other checks, and `deprecationProblems` in `src/tokens/deprecated.ts` fails on a missing one, on the old name read anywhere else and on a token a style query reads, which keeps its name until the major.
- Run `pnpm build-token-export`. `tokens.json` lists the old name after the new one with `status: "deprecated"`, and it and the resolver files give it `$deprecated` and the alias of the new token. `npx opui-css check` warns on it (`deprecated-token`).
- Once the package version reaches `removeIn`, `pnpm check-tokens` fails until the old name moves to `RENAMED_TOKENS`, its fallbacks are gone and a `Breaking` entry names it. The check then reports it as `renamed-token`.

### Naming custom properties

Local `--_*` tokens follow the same suffixes as component tokens, so one word means one thing in every stylesheet. `tests/unit/css-properties.test.ts` fails, with no allowlist, on the names these rules ban (`-border-radius`, `-height` and `-width` except a border or outline width, `-space`, `-tx`, `-ty`, `-dir`, `--_input-size` and a bare `-color`) in every `--_*` property and component token, and on a component token that doesn't end in one of the allowed suffixes.

- `--_size` is a control's size, the private side of the `--ui-*-size` tokens the size classes set: the height, and the width of a square control (`Avatar`, `Button`, `Checkbox`, `Radio`, `ToggleButton`). The CSS property it feeds (`block-size`, `min-block-size`, `inline-size`) doesn't change the name, and a part's size takes the part's prefix (`--_icon-size`, `--_thumb-size`, `--_track-block-size`). A box that isn't a control names its axis like the CSS property: `--_block-size` and `--_inline-size` (`Carousel`, `Drawer`), `--_max-inline-size` (`Dialog`, `Tooltip`), `--_min-block-size` (`Menu`). Never `--_input-size` or `--_min-height`.
- `selected` names the chosen item (a selected tab, row, option or marker, a checked toggle button): `--_selected-bg-color`, `--_marker-selected-bg-color`. `active` only names the `:active` press, next to `hover`: `--_filled-active-bg-color`, `--_filled-hover-bg-color`.
- A stylesheet that styles several components declares their shared properties once, and a component it styles sets them in its own file instead of declaring a second property for the same job: `card.css` declares `--_elevated-shadow` for `.ui-accordion`, `.ui-card` and `.ui-dialog`, and `dialog.css` sets it to `--ui-shadow-overlay`; `choice.css` declares `--_size` for `.ui-checkbox`, `.ui-radio` and `.ui-switch`, and `switch.css` sets it to the track height. Both `custom-properties` files document the property.
- `-gap` is the distance between siblings, `-padding` an inset and `-margin` an outside offset. Never `-space`.
- A value that is neither a length nor a color is named by its type: `--_<part>-image`, `--_<part>-label`, `--_<part>-fraction`.
- Job names carry no suffix, like the global tokens: `--_accent`, `--_on-accent`.
- A line that stands in for a border keeps the border name even when a background draws it: the `Stepper` line, a background for its round caps, is `--_line-border-color`, like the `Timeline` line, and the `Divider` line is `--_divider-border-color`, like the dividers in `Accordion`, `List` and `Menu`.

### Forced colors

Windows High Contrast (`forced-colors: active`) repaints everything with system colors and drops backgrounds and shadows. A component needs a `@media (forced-colors: active)` block only where a boundary or a state is carried by color alone: a shadow-only edge, a tinted selected state, a filled track. Borders are forced to `CanvasText` by the browser and need nothing, and Chromium forces a `transparent` border color like any other. `tests/unit/forced-colors.test.ts` checks both lists against the stylesheets that contain the media query. The components with a block, and why:

- `Accordion`: the default marker is a mask in `currentColor`, so it keeps the summary's forced text color with `forced-color-adjust: none`. Every variant border is real, including the elevated and tonal edge, which the browser forces to `CanvasText`.
- `Avatar`: a letter avatar is a fill, so it gets a `CanvasText` border.
- `Button`: the current page (`aria-current="page"`) is a tint, or a dropped fill on a filled button, so it gets `SelectedItem`, and `aria-disabled="true"` only dims the text or the fill, so it gets the `GrayText` the browser gives a native disabled button.
- `Callout`: every boundary is a real border, but the default severity and close icons are masks, so they get `CanvasText` and `ButtonText`.
- `Card`: the hovered card-link border only changes color, so it gets `Highlight`, and the default close icon of a `Dialog` or `Drawer` header is a mask, so it gets `ButtonText`.
- `Carousel`: the scroll markers are fills, so they get a `ButtonText` outline and `SelectedItem` for the current one, and the scroll buttons draw their icon in the inverse of their face from stacked backgrounds, so they keep it on `Canvas` with a `ButtonText` border and `forced-color-adjust: none`.
- `Checkbox`, `Radio`, `Switch` and `Choice` (their shared root): the checked mark, the switch track and the checked `.ui-card` border are tints, so they get `SelectedItem`, `SelectedItemText` and `CanvasText`, and the invalid state is a color, so an invalid input, switch track or card gets a dashed border.
- `Chip`: the severity dot and the selected state are fills, so they get `CanvasText` and `SelectedItem`, and the dot on a pressed chip `SelectedItemText`, like its label. `aria-disabled="true"` gets `GrayText`, like `Button`.
- `ControlGroup`: the edges between controls are real borders, but a link button's would be `LinkText`, so every button gets a `ButtonBorder` border and the edges are one color.
- `Field`, the `.ui-field` styles every field shares: the field border is real, but the focus outline gets `Highlight`, an invalid field, whose red border is forced away, a dashed border, and the mask chevron of an input with a `list` and the default icons of `PasswordToggle` `ButtonText`. `range.css`, `select.css`, `step-button.css` and `textarea.css` build on it.
- `FileUpload`: the drag-over highlight is a tint, so the drop zone's border, which also turns from dashed to solid, gets `Highlight`, the default plus and remove icons are masks, so they get `CanvasText` and `ButtonText`, and the mark on a failed preview in the compact row is a mask on a tint, so it gets `ButtonText` on `Canvas`.
- `List`: selected and current items are tints, so they get `SelectedItem`, and the check of a `Menu`, listbox or select option is a mask, so it gets their `SelectedItemText`.
- `Message`: the bubble is a fill, so it gets a `CanvasText` border, and the typing dots keep `CanvasText`.
- `Meter`: the fill is a background on the browser's value pseudo-elements, so they get `SelectedItem`, written on them so that a page's own `--_accent` can't take its place. `progress.css` outlines the track in `CanvasText`.
- `OneTimeCode`: the boxes and the ring are masks, so they get `CanvasText`, `GrayText` when disabled and `Highlight` with focus, and the field has no border for the dashed invalid border of `.ui-field`, so an invalid code gets a dashed outline.
- `Progress`: the filled track, so it gets `SelectedItem`, written on the fill so that a page's own `--_accent` can't take its place, and a `CanvasText` outline, and the ring of `.ui-round` is a gradient, so it keeps `SelectedItem` and `GrayText` with `forced-color-adjust: none`.
- `Range`, the range input of a `.ui-field`: the track and its fill are backgrounds, so they get `CanvasText` and `SelectedItem`, and the invalid state is a color, so an invalid thumb gets a dashed border.
- `Rating`: the stars are masks over backgrounds, so filled stars get `SelectedItem` on the input and `CanvasText` on the meter, empty stars `GrayText` and the clear icon `ButtonText`, and the invalid state is a color, so the stars of an invalid input get a dashed border.
- `Reactions`: a checked reaction is a tint, so it gets `SelectedItem`. The suggested quick reaction differs by its dashed border style, which the browser keeps.
- `Select`, the select of a `.ui-field`: the picker chevron is a mask, so it gets `ButtonText`, and the check of the selected option `SelectedItemText`.
- `SortableTable`: the sort arrow is a mask, so it gets `ButtonText`.
- `Spinner`: a `CanvasText` ring with `forced-color-adjust: none`, so its transparent segment is kept and the spin stays visible.
- `StepButton`: the default icons are masks, so they get `ButtonText`. `field.css` and `button.css` cover the field and the buttons.
- `Stepper`: complete and error markers and the line after a complete step are fills, so they get `CanvasText`, the current marker `Highlight` and the line to a later step `GrayText`.
- `Tabs`: the selected tab is a tint, so it gets `SelectedItem` and a `CanvasText` border, and its focus ring, where it's drawn inside the fill, `SelectedItemText`.
- `Timeline`: colored and current markers are fills, so they get `CanvasText`, and the current marker and the tracked line `Highlight`.
- `ToggleButton`: the checked state is a tint, so it gets `SelectedItem`.
- `ToggleGroup`: the dividers are column and row rules, which the browser forces to `CanvasText`, but browsers without gap decorations draw them as shadows, which forced colors drops, so the block gives each button `CanvasText` borders, which `css/compat/toggle-group.css` sets to a border width there.
- `Tooltip`: the surface and the arrow are fills, so they get a `CanvasText` border and arrow.
- `Typography`: the `.ui-swatch` legend dot is a fill, so it keeps a `CanvasText` fill with `forced-color-adjust: none`. Text and underlines are forced by the browser, and code blocks lose their fill and keep their text.

The components without a block, and why:

- `Anchor`, `Copy`, `SelectAll`: layout only, no boundary or state of their own. The `Copy` label is a bordered surface, which the browser forces to `CanvasText`, next to its announcement.
- `DescriptionList`, `Divider`, `Form`, `Layout`: the browser forces their lines and colors itself. The `DescriptionList` leaders and total line and the `Divider` line are real borders and the `Layout` `.ui-bordered` lines are column and row rules, all forced to `CanvasText`. The invalid end text of a `Form` fieldset loses its color, while the invalid controls inside keep their dashed border.
- `Badge`, `Dialog`, `Drawer`, `Menu`, `Popover`, `Table`: every boundary is a real border, which the browser forces to `CanvasText`.
- `Combobox`: the listbox border is real, which the browser forces to `CanvasText`, `list.css` gives the active option `SelectedItem`, and `field.css` gives the chevron `ButtonText`.
- `Toaster`: every toast is a `Callout`, and `callout.css` has the block for its border and its severity and close icons.
- `Breadcrumb`: text and links only. The browser forces the links to `LinkText` and the text to `CanvasText`, the current page differs by weight, a separator is text or an icon in `currentColor`, and the `.ui-overflow-menu` button and menu are a `Button` and a `Menu`.
- `Link`: text and underlines, forced to `LinkText` and `CanvasText`.
- `Stat`: text only, no boundary or state.
- `Textarea`, the textarea of a `.ui-field`: `textarea.css` only sizes the control; `field.css` has the block.

When a component gains a shadow-only edge or a color-only state, it gets a block and this list is updated.

### More contrast

`theme.base.css` sets no color for more contrast. It tightens the primitive tokens the global tokens are derived from (the `--ui-*-strength-*` mixes, the `*-max-lightness`, `*-min-lightness`, `*-max-chroma` and `*-max-luminance` limits, `--ui-focus-ring-width`) on `html` under `prefers-contrast: more` and on `.ui-contrast-more`, which is a scope, and every global token follows. A component only adds its own `@container style(--ui-contrast: more)` block, or an `if()` value (Switch values and `if()` below), when the shape changes (an outline added, a translucent fill made solid) or to swap a local token to another global token. It never re-tunes numbers: a limit it needs is a primitive token in `theme.base.css`, set in both contrast rules. A global token that has to get stronger with more contrast is a formula of a primitive token, never a second value in a contrast block. An example theme (`packages/opui/themes/`) passes the theme check below. It sets control heights on the `--ui-control-size-*` scale, which chips follow one step down, and no component size of its own beside it; `tests/e2e/themes.spec.ts` checks every stress row.

### Theme check

`npx opui-css check` reads a theme with the rules in `packages/opui/bin/theme-rules.mjs`, pure functions over the scanned stylesheet and the facts in `tokens.json`, each with its section on the Customizing guide (`#check-<rule>`). `tests/unit/theme-tokens.test.ts` runs them on every example theme, with its exceptions in `THEME_CHECK_EXCEPTIONS`, and `tests/unit/theme-check.test.ts` on the samples each must flag and keep and on every value a Theme builder control writes, over each preset as the base:

- `contrast-revert` (warning): a literal on a token with `followsContrast`, derived by `src/tokens/contrast.ts`, or a literal color on a token with a contrast `promise`, is set again under both contrast triggers by a line that wins the cascade (`outranks` in `packages/opui/bin/stylesheet.mjs`, with the layer order of `css/layers.css`). It skips `transparent`, `none` and a value at least as strong as `modes["more-contrast"]`, and a color pinned with what it sits on: a token with a promise whose colors are literals too, or a fill a pinned on-color promises contrast against.
- `deprecated-token` (warning): a token renamed within a major is set by its new name.
- `em-unit` (warning): a token with `unit: "em"` takes a multiple of `em`.
- `every-scope` (warning): a token with `scopes` set on the root element is set on those scopes too, and a line under more contrast counts for `.ui-contrast-more`.
- `inherited-revert` (warning): an optional or opt-in token isn't set to `revert-layer` under `.ui-contrast-more`, where a section would inherit the page's value; `initial` unsets it.
- `renamed-token` (error): a renamed token is set by its new name.
- `restated-fallback` (warning): a line doesn't repeat what the components read when the token is unset, unless another line of the file or the base reads the token and would change without it, or, with `--base`, the base theme's line in the same scope.
- `scaled-size` (warning): a `px` or `rem` length on a token with `scaledBy` keeps that primitive, as does a font size that reads a `--ui-font-size-100` to `900` step, and one on a token whose default is relative keeps a relative unit. `scaledBy` is the primitive the default reads (`scaledTokens` in `src/tokens/tokens-json.ts`). `pnpm check-tokens` fails on a space, font size or part size token whose default is an absolute length that reads no primitive and has no `unscaled` reason in its spec entry (`scaleProblems` in `src/tokens/checks/entries.ts`).
- `scope-hue` (warning): `--ui-palette-source` set on `.ui-scope` reads `--ui-palette-hue`, so a scope that sets the hue recolors its palette. The example themes and the Theme builder's export (`splitHue` in `src/utils/palette-hue.ts`) write the brand color's lightness and chroma with `var(--ui-palette-hue)` and set the hue on `:where(html)`.
- `switch-ancestor` (error): a switch token with `queriedBy` is set on an ancestor of those components.
- `switch-value` (error): a switch token takes one of its `options`.
- `unknown-token` (error): every `--ui-*` property a theme sets is a token, and the message names the nearest tokens by shared name parts.
- `unmeasured-contrast` (warning): a token with a contrast `promise`, or one that stands in for it through its `fallback`, isn't a literal color, since the check measures no ratio and a literal replaces the color `theme.base.css` derives to keep it. It names a token once, at its first literal line. The example themes' tokens with a promise of their own are excepted in the test because the token promises test in `tests/e2e/contrast.spec.ts` measures them. The Theme builder's export runs the rule on its CSS and writes an exceptions file with an entry for each token it flags that the contrast report measured passing in all four modes (`src/utils/theme-exceptions.ts`).

### Switch values and `if()`

`if()` reads a switch token (`--ui-contrast`, `--ui-motion`) on the element itself, so it also sees a value the element sets, which `@container style()` can't:

- One declaration of a standard property that swaps on the switch is an `if(style(…): …; else: …)` value: `scroll-behavior` on `html` and the `Carousel`, the `Spinner` opacity. A browser without `if()` drops the declaration, so the compat layer holds the style query it replaced, behind `@supports not (inline-size: if(else: 0px))`. `html` has no container to query and `normalize.css` no compat file, so its fallback sits next to the declaration and follows `prefers-reduced-motion` and the motion classes.
- Several declarations, a nested rule or a query that also reads a size stay a `@container style()` block.
- A custom property takes `if()` only where the value has to follow a token set on the element itself, like the `ControlGroup` dividers. A browser without `if()` can't drop it: it is invalid wherever it is read, so it needs its compat rule too. A swap that a `@container style()` block can do stays one.

---

## 10. Stylesheets and Layers

`css/components.css` imports every component stylesheet in one of three groups, named by the layer the files declare, and `tests/unit/layers.test.ts` checks each file against its group:

- **Root components** declare `components.root`: base rules shared by several roots (`card.css` for `.ui-accordion`, `.ui-card` and `.ui-dialog`, and the parts of `.ui-dialog` and `.ui-drawer`, `anchor.css` for `.ui-anchor` and `.ui-tooltip`, `choice.css` for the checkbox, radio and switch, `popover.css` for `.ui-menu`, `.ui-popover`, the `Combobox` list and the `FileUpload` message) and per-component rules, none of which has to beat another component's rules on the same element. `typography.css` also declares `components.prose`, the classless rich text below every component.
- **Extended components** declare `components.extended` for the rules that must beat another component's rules on the same element (a `Dialog` on top of `card.css`, a `Tooltip` on top of `anchor.css`, a `Menu` or a field's select over `list.css` and `field.css`), and `components.root` for rules that must not (the dense `List` sizes for a `Checkbox`, which an explicit size class on the checkbox has to beat).
- **Utilities** declare `utils`: `layout.css`, whose classes beat every component, like `css/utils.css`.

A new stylesheet goes in the group of the layer it declares, and a file that needs a layer its group doesn't allow moves group instead of opening the layer. `tests/unit/layers.test.ts` also checks the import order within a group, including `BUILDS_ON`, the stylesheets that must follow the one they extend.

---

## 11. Motion

A hover, pressed, checked or selected change that recolors or moves a control transitions, over a `--_*duration` the component scales by `--_motion` (Stylelint's `opui/motion-duration`) and with its `--_ease`, so it matches `Button` next to it. A control a click or tap turns on and off (`Checkbox`, `Radio`, `Switch`) is the exception: it changes at once both ways, so a click never looks unheard, and only its hover halo and focus ring animate. Rows you sweep the pointer across (`List`, `Menu` and `Table` rows, select options) change at once on hover, with `transition-duration: 0s` in the `:hover` rule, and fade back over `--ui-duration-fast`, so a menu never lags behind the pointer. A change of the line itself (`text-decoration-line`, a `text-decoration-thickness` from `auto`) can't interpolate and stays a jump. Movement a theme may make springy (an indicator, a press, an overlay opening) reads `var(--ui-ease-move, var(--_ease))`, and nothing closing does: an overlay sets a private `--_ease-move` to it only in its open state. A press reads `scale: var(--ui-state-active-scale, none)`, except in a group.
