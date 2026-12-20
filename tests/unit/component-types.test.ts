import type {
  ComponentProps as SolidComponentProps,
  JSX as SolidJSX,
} from "@solidjs/web"
import type {
  ComponentProps,
  ComponentType,
  MouseEvent,
  ReactNode,
  Ref,
} from "react"
import type { Component as SolidComponent } from "solid-js"
import type { Snippet } from "svelte"
import type {
  Component as VueComponent,
  IntrinsicElementAttributes,
  VNode,
} from "vue"
import { expectTypeOf, test } from "vitest"
import type * as AvatarReact from "../../packages/opui/components/Avatar/types.react"
import type * as AvatarSolid from "../../packages/opui/components/Avatar/types.solid"
import type * as AvatarVue from "../../packages/opui/components/Avatar/types.vue-props"
import type * as BadgeReact from "../../packages/opui/components/Badge/types.react"
import type * as BadgeSvelte from "../../packages/opui/components/Badge/types.svelte"
import type * as BadgeVue from "../../packages/opui/components/Badge/types.vue-props"
import type * as ButtonAstro from "../../packages/opui/components/Button/types.astro"
import type * as ButtonReact from "../../packages/opui/components/Button/types.react"
import type * as ButtonSolid from "../../packages/opui/components/Button/types.solid"
import type * as ButtonSvelte from "../../packages/opui/components/Button/types.svelte"
import type * as ButtonVue from "../../packages/opui/components/Button/types.vue-props"
import type * as CalloutAstro from "../../packages/opui/components/Callout/types.astro"
import type * as CalloutReact from "../../packages/opui/components/Callout/types.react"
import type * as CalloutSolid from "../../packages/opui/components/Callout/types.solid"
import type * as CalloutSvelte from "../../packages/opui/components/Callout/types.svelte"
import type * as CalloutVue from "../../packages/opui/components/Callout/types.vue-props"
import type * as CardReact from "../../packages/opui/components/Card/types.react"
import type * as CardSolid from "../../packages/opui/components/Card/types.solid"
import type * as CarouselAstro from "../../packages/opui/components/Carousel/types.astro"
import type * as CarouselReact from "../../packages/opui/components/Carousel/types.react"
import type * as CarouselSolid from "../../packages/opui/components/Carousel/types.solid"
import type * as CarouselSvelte from "../../packages/opui/components/Carousel/types.svelte"
import type * as CarouselVue from "../../packages/opui/components/Carousel/types.vue-props"
import type * as DialogAstro from "../../packages/opui/components/Dialog/types.astro"
import type * as DialogReact from "../../packages/opui/components/Dialog/types.react"
import type * as DialogSolid from "../../packages/opui/components/Dialog/types.solid"
import type * as DialogSvelte from "../../packages/opui/components/Dialog/types.svelte"
import type * as DialogVue from "../../packages/opui/components/Dialog/types.vue-props"
import type * as DrawerAstro from "../../packages/opui/components/Drawer/types.astro"
import type * as DrawerReact from "../../packages/opui/components/Drawer/types.react"
import type * as DrawerSolid from "../../packages/opui/components/Drawer/types.solid"
import type * as DrawerSvelte from "../../packages/opui/components/Drawer/types.svelte"
import type * as DrawerVue from "../../packages/opui/components/Drawer/types.vue-props"
import type * as FieldAstro from "../../packages/opui/components/Field/types.astro"
import type * as FieldReact from "../../packages/opui/components/Field/types.react"
import type * as FieldSolid from "../../packages/opui/components/Field/types.solid"
import type * as FieldSvelte from "../../packages/opui/components/Field/types.svelte"
import type * as FieldVue from "../../packages/opui/components/Field/types.vue-props"
import type * as FieldLegendVue from "../../packages/opui/components/FieldLegend/types.vue-props"
import type * as MenuReact from "../../packages/opui/components/Menu/types.react"
import type * as MenuSolid from "../../packages/opui/components/Menu/types.solid"
import type * as MenuSvelte from "../../packages/opui/components/Menu/types.svelte"
import type * as MenuVue from "../../packages/opui/components/Menu/types.vue-props"
import type * as OneTimeCodeAstro from "../../packages/opui/components/OneTimeCode/types.astro"
import type * as OneTimeCodeReact from "../../packages/opui/components/OneTimeCode/types.react"
import type * as OneTimeCodeSolid from "../../packages/opui/components/OneTimeCode/types.solid"
import type * as OneTimeCodeSvelte from "../../packages/opui/components/OneTimeCode/types.svelte"
import type * as OneTimeCodeVue from "../../packages/opui/components/OneTimeCode/types.vue-props"
import type * as RadioVue from "../../packages/opui/components/Radio/types.vue-props"
import type * as RatingReact from "../../packages/opui/components/Rating/types.react"
import type * as RatingSolid from "../../packages/opui/components/Rating/types.solid"
import type * as RatingSvelte from "../../packages/opui/components/Rating/types.svelte"
import type * as RatingVue from "../../packages/opui/components/Rating/types.vue-props"
import type { SortDetail } from "../../packages/opui/components/SortableTable/types"
import type * as SortableTableSolid from "../../packages/opui/components/SortableTable/types.solid"
import type * as SortableTableSvelte from "../../packages/opui/components/SortableTable/types.svelte"
import type * as StepButtonReact from "../../packages/opui/components/StepButton/types.react"
import type * as StepButtonVue from "../../packages/opui/components/StepButton/types.vue-props"
import type * as SwitchReact from "../../packages/opui/components/Switch/types.react"
import type * as SwitchSvelte from "../../packages/opui/components/Switch/types.svelte"
import type * as SwitchVue from "../../packages/opui/components/Switch/types.vue-props"
import type * as TabsReact from "../../packages/opui/components/Tabs/types.react"
import type * as TabsSolid from "../../packages/opui/components/Tabs/types.solid"
import type * as TabsSvelte from "../../packages/opui/components/Tabs/types.svelte"
import type * as TabsVue from "../../packages/opui/components/Tabs/types.vue-props"
import type * as ToggleButtonVue from "../../packages/opui/components/ToggleButton/types.vue-props"
import type * as ToggleGroupReact from "../../packages/opui/components/ToggleGroup/types.react"
import type * as ToggleGroupSolid from "../../packages/opui/components/ToggleGroup/types.solid"
import type * as ToggleGroupSvelte from "../../packages/opui/components/ToggleGroup/types.svelte"
import type * as ToggleGroupVue from "../../packages/opui/components/ToggleGroup/types.vue-props"

type Multiple<T> = Extract<T, { multiple: true }>
type Single<T> = Exclude<T, { multiple: true }>

test("a string-or-slot prop takes the framework's slot type, and Vue keeps the string", () => {
  expectTypeOf<FieldReact.Props["label"]>().toEqualTypeOf<ReactNode>()
  expectTypeOf<FieldSvelte.Props["label"]>().toEqualTypeOf<
    string | Snippet | undefined
  >()
  expectTypeOf<FieldVue.Props["label"]>().toEqualTypeOf<string | undefined>()
  expectTypeOf<FieldVue.Slots["end-text"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
  expectTypeOf<FieldVue.Slots["default"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
})

test("a slot without a string form is only the slot type", () => {
  expectTypeOf<BadgeReact.Props["indicator"]>().toEqualTypeOf<ReactNode>()
  expectTypeOf<BadgeSvelte.Props["indicator"]>().toEqualTypeOf<
    Snippet | undefined
  >()
  expectTypeOf<BadgeVue.Props>().not.toHaveProperty("indicator")
  expectTypeOf<BadgeVue.Slots["indicator"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
})

test("a value model is a prop in Svelte and declared in Vue", () => {
  expectTypeOf<RatingSvelte.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingVue.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
})

test("a component without a default slot has no children, and a custom element root types the rest with its own attributes", () => {
  expectTypeOf<RatingReact.Props>().not.toHaveProperty("children")
  expectTypeOf<StepButtonReact.Props["title"]>().toEqualTypeOf<
    ComponentProps<"opui-step-button">["title"]
  >()
  expectTypeOf<StepButtonVue.Props>().not.toHaveProperty("name")
})

test("a checked model declares the Svelte bindables, also on the wrapper that forwards it", () => {
  expectTypeOf<SwitchSvelte.Props["checked"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<SwitchSvelte.Props["group"]>().toEqualTypeOf<
    (string | number)[] | undefined
  >()
  expectTypeOf<SwitchSvelte.SwitchInputProps["group"]>().toEqualTypeOf<
    (string | number)[] | undefined
  >()
  expectTypeOf<SwitchReact.Props["checked"]>().toEqualTypeOf<
    ComponentProps<"input">["checked"]
  >()
  expectTypeOf<SwitchReact.Props>().not.toHaveProperty("group")
  expectTypeOf<ToggleButtonVue.Props["name"]>().toEqualTypeOf<
    IntrinsicElementAttributes["input"]["name"]
  >()
  expectTypeOf<SwitchVue.Slots["icon-checked"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
})

test("a group takes defaultValue and onValueChange in React, a bound value in Svelte and nothing in Vue", () => {
  expectTypeOf<TabsReact.Props["value"]>().toEqualTypeOf<string | undefined>()
  expectTypeOf<TabsReact.Props["defaultValue"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<TabsReact.Props["onValueChange"]>().toEqualTypeOf<
    ((value: string) => void) | undefined
  >()
  expectTypeOf<TabsSvelte.Props["value"]>().toEqualTypeOf<string | undefined>()
  expectTypeOf<TabsVue.Props>().not.toHaveProperty("value")
  expectTypeOf<TabsVue.Props>().not.toHaveProperty("defaultValue")
  expectTypeOf<TabsVue.Props>().not.toHaveProperty("onValueChange")
})

test("a radio group takes defaultValue and onValueChange in React like a group, a bound value in Svelte and nothing in Vue", () => {
  expectTypeOf<RatingReact.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingReact.Props["defaultValue"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingReact.Props["onValueChange"]>().toEqualTypeOf<
    ((value: number) => void) | undefined
  >()
  expectTypeOf<(value: number) => void>().toExtend<
    RatingReact.Props["onValueChange"]
  >()
  expectTypeOf<RatingSvelte.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingVue.Props>().not.toHaveProperty("defaultValue")
  expectTypeOf<RatingVue.Props>().not.toHaveProperty("onValueChange")
})

test("a group's array value is tied to multiple in React and Svelte", () => {
  expectTypeOf<Single<ToggleGroupReact.Props>["value"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<Multiple<ToggleGroupReact.Props>["value"]>().toEqualTypeOf<
    string[] | undefined
  >()
  expectTypeOf<
    Multiple<ToggleGroupReact.Props>["onValueChange"]
  >().toEqualTypeOf<((value: string[]) => void) | undefined>()
  expectTypeOf<
    Multiple<ToggleGroupReact.Props>["defaultValue"]
  >().toEqualTypeOf<string[] | undefined>()
  expectTypeOf<Single<ToggleGroupSvelte.Props>["value"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<Multiple<ToggleGroupSvelte.Props>["value"]>().toEqualTypeOf<
    string[] | undefined
  >()
  expectTypeOf<ToggleGroupVue.Props["multiple"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<ToggleGroupVue.Props>().not.toHaveProperty("value")
})

test("Vue's props type leaves the model out, and the type the barrel exports adds it, generic over the bound type and tied to multiple in a group", () => {
  expectTypeOf<TabsVue.Props>().not.toHaveProperty("modelValue")
  expectTypeOf<TabsVue.PropsWithModel["modelValue"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<TabsVue.PropsWithModel<"a" | "b">["modelValue"]>().toEqualTypeOf<
    "a" | "b" | undefined
  >()
  expectTypeOf<RatingVue.PropsWithModel["modelValue"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<
    SwitchVue.SwitchInputPropsWithModel["modelValue"]
  >().toEqualTypeOf<boolean | (string | number)[] | undefined>()
  expectTypeOf<
    SwitchVue.SwitchInputPropsWithModel<boolean>["modelValue"]
  >().toEqualTypeOf<boolean | undefined>()
  expectTypeOf<ToggleGroupVue.PropsWithModel["modelValue"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<
    ToggleGroupVue.PropsWithModel<true>["modelValue"]
  >().toEqualTypeOf<string[] | undefined>()
})

test("Vue's value on a control is what its model holds: an item of an array model, or a radio's model itself", () => {
  expectTypeOf<SwitchVue.PropsWithModel["value"]>().toEqualTypeOf<
    Extract<SwitchVue.SwitchModel, readonly unknown[]>[number] | undefined
  >()
  expectTypeOf<
    SwitchVue.PropsWithModel<("a" | "b")[]>["value"]
  >().toEqualTypeOf<"a" | "b" | undefined>()
  expectTypeOf<
    SwitchVue.SwitchInputPropsWithModel<boolean>["value"]
  >().toEqualTypeOf<string | number | undefined>()
  expectTypeOf<RadioVue.PropsWithModel["value"]>().toEqualTypeOf<
    RadioVue.RadioModel | undefined
  >()
  expectTypeOf<
    RadioVue.RadioInputPropsWithModel<"a" | "b">["value"]
  >().toEqualTypeOf<"a" | "b" | undefined>()
})

test("Solid keeps a base prop the element also declares, and leaves the element's out only where it can't hold the base values", () => {
  expectTypeOf<ButtonSolid.Props["disabled"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<
    Extract<AvatarSolid.Props, { href: string }>["shape"]
  >().toEqualTypeOf<"circle" | "rounded" | "squared" | "squircle" | undefined>()
})

test("an Omit of keyof Base.Props leaves the component's own type for a prop the element also has", () => {
  expectTypeOf<RatingReact.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingSvelte.Props["value"]>().toEqualTypeOf<
    number | string | undefined
  >()
})

test("props built from an Omit of Base.Props still take the slots", () => {
  expectTypeOf<MenuReact.Props["iconChecked"]>().toEqualTypeOf<
    ReactNode | undefined
  >()
  expectTypeOf<MenuSvelte.Props["iconChecked"]>().toEqualTypeOf<
    Snippet | undefined
  >()
  expectTypeOf<MenuVue.Slots["icon-checked"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
})

test("an item keeps the input's props and takes its Vue props from the input", () => {
  expectTypeOf<TabsReact.TabsItemProps["checked"]>().toEqualTypeOf<
    ComponentProps<"input">["checked"]
  >()
  expectTypeOf<TabsReact.TabsItemProps["onChange"]>().toEqualTypeOf<
    ComponentProps<"input">["onChange"]
  >()
  expectTypeOf<TabsReact.TabsItemProps>().not.toHaveProperty("type")
  expectTypeOf<TabsVue.TabsItemProps["checked"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<TabsVue.TabsItemProps["value"]>().toEqualTypeOf<
    IntrinsicElementAttributes["input"]["value"]
  >()
  expectTypeOf<ToggleButtonVue.Props["value"]>().toEqualTypeOf<
    IntrinsicElementAttributes["input"]["value"]
  >()
})

test("an attribute the base props require stays in React and falls through to the element in Vue", () => {
  expectTypeOf<{
    "aria-label": string
  }>().toExtend<AvatarReact.AvatarGroupProps>()
  expectTypeOf<{}>().not.toExtend<AvatarReact.AvatarGroupProps>()
  expectTypeOf<AvatarVue.AvatarGroupProps>().not.toHaveProperty("aria-label")
  expectTypeOf<AvatarVue.AvatarGroupProps>().not.toHaveProperty(
    "aria-labelledby",
  )
})

test("a link or button Avatar needs a name in React, and a plain one or a photo doesn't", () => {
  expectTypeOf<{ label: string; src: string }>().toExtend<AvatarReact.Props>()
  expectTypeOf<{ src: string | undefined }>().toExtend<AvatarReact.Props>()
  expectTypeOf<{}>().toExtend<AvatarReact.Props>()
  expectTypeOf<{
    as: "button"
    label: string
  }>().toExtend<AvatarReact.Props>()
  expectTypeOf<{
    "aria-label": string
    href: string
  }>().toExtend<AvatarReact.Props>()
  expectTypeOf<{ as: "button" }>().not.toExtend<AvatarReact.Props>()
  expectTypeOf<{ href: string }>().not.toExtend<AvatarReact.Props>()
  expectTypeOf<AvatarReact.Props>().not.toHaveProperty("alt")
  expectTypeOf<AvatarVue.Props>().not.toHaveProperty("aria-label")
})

test("a link or button Avatar needs a name in Solid, and a plain one or a photo doesn't", () => {
  expectTypeOf<{ label: string; src: string }>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{ src: string | undefined }>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{}>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{
    as: "button"
    label: string
  }>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{
    "aria-label": string
    href: string
  }>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{ as: "button" }>().not.toExtend<AvatarSolid.Props>()
  expectTypeOf<{ href: string }>().not.toExtend<AvatarSolid.Props>()
  expectTypeOf<AvatarSolid.Props>().not.toHaveProperty("alt")
})

test("as takes a link component with href in React, Solid and Vue, also one with typed routes, and element names only in Astro and Svelte", () => {
  type TypedRouteLink = (props: {
    children?: ReactNode
    href: `/${string}`
    prefetch?: boolean
  }) => ReactNode
  expectTypeOf<{
    as: TypedRouteLink
    children: string
    href: string
  }>().toExtend<ButtonReact.Props>()
  expectTypeOf<{
    as: TypedRouteLink
    children: string
  }>().not.toExtend<ButtonReact.Props>()
  expectTypeOf<{
    as: ComponentType<{ href: string }>
    href: string
    label: string
  }>().toExtend<AvatarReact.Props>()
  expectTypeOf<{
    as: SolidComponent<{ href: string }>
    children: string
    href: string
  }>().toExtend<ButtonSolid.Props>()
  expectTypeOf<{
    as: SolidComponent<{ href: string }>
    href: string
    label: string
  }>().toExtend<AvatarSolid.Props>()
  expectTypeOf<{ as: VueComponent; href: string }>().toExtend<ButtonVue.Props>()
  expectTypeOf<{ as: VueComponent }>().not.toExtend<ButtonVue.Props>()
  expectTypeOf<{ as: VueComponent; href: string }>().toExtend<AvatarVue.Props>()
  expectTypeOf<ButtonAstro.Props["as"]>().toEqualTypeOf<
    "a" | "button" | undefined
  >()
  expectTypeOf<ButtonSvelte.Props["as"]>().toEqualTypeOf<
    "a" | "button" | undefined
  >()
})

test("the link component in as brings its own props in React and Solid, and none without one", () => {
  type RouterLink = (props: {
    children?: ReactNode
    href: string
    scroll?: boolean
  }) => ReactNode
  type SolidRouterLink = SolidComponent<{ end?: boolean; href: string }>
  expectTypeOf<ButtonReact.Props<RouterLink>["scroll"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<AvatarReact.Props<RouterLink>>().toHaveProperty("scroll")
  expectTypeOf<MenuReact.MenuItem<RouterLink>>().toHaveProperty("scroll")
  expectTypeOf<ButtonSolid.Props<SolidRouterLink>["end"]>().toEqualTypeOf<
    boolean | undefined
  >()
  expectTypeOf<MenuSolid.MenuItem<SolidRouterLink>>().toHaveProperty("end")
  expectTypeOf<ButtonReact.Props>().not.toHaveProperty("scroll")
  expectTypeOf<ButtonSolid.Props>().not.toHaveProperty("end")
  expectTypeOf<{
    as: RouterLink
    children: string
    href: string
    scroll: boolean
  }>().toExtend<ButtonReact.Props<RouterLink>>()
  expectTypeOf<{
    as: RouterLink
    children: string
    href: string
    scroll: string
  }>().not.toExtend<ButtonReact.Props<RouterLink>>()
})

test("a Menu item takes a link component in as in React, Solid and Vue, and nothing in Svelte", () => {
  expectTypeOf<MenuReact.MenuItem["as"]>().toEqualTypeOf<
    ComponentType<any> | undefined
  >()
  expectTypeOf<MenuSolid.MenuItem["as"]>().toEqualTypeOf<
    SolidComponent<any> | undefined
  >()
  expectTypeOf<MenuVue.MenuItem["as"]>().toEqualTypeOf<
    VueComponent | undefined
  >()
  expectTypeOf<MenuSvelte.MenuItem["as"]>().toEqualTypeOf<undefined>()
})

test("an attribute a component with several elements reads takes each element's type in Vue", () => {
  expectTypeOf<FieldLegendVue.Props["id"]>().toEqualTypeOf<
    | IntrinsicElementAttributes["legend"]["id"]
    | IntrinsicElementAttributes["p"]["id"]
  >()
})

test("a props type with one member per element takes a ref and a handler typed for the element it renders", () => {
  expectTypeOf<{
    label: string
    name: string
    onClick: (event: MouseEvent<HTMLFieldSetElement>) => void
    ref: Ref<HTMLFieldSetElement>
  }>().toExtend<RatingReact.Props>()
  expectTypeOf<{
    label: string
    ref: Ref<HTMLMeterElement>
  }>().toExtend<RatingReact.Props>()
  expectTypeOf<{
    label: string
    name: string
    ref: Ref<HTMLMeterElement>
  }>().not.toExtend<RatingReact.Props>()
  expectTypeOf<{
    label: string
    onClick: (event: MouseEvent<HTMLButtonElement>) => void
    ref: Ref<HTMLButtonElement>
  }>().toExtend<MenuReact.MenuItem>()
  expectTypeOf<{
    href: string
    label: string
    ref: Ref<HTMLAnchorElement>
  }>().toExtend<MenuReact.MenuItem>()
  expectTypeOf<{
    label: string
    name: string
    ref: (element: HTMLFieldSetElement) => void
  }>().toExtend<RatingSolid.Props>()
  expectTypeOf<{
    href: string
    label: string
    ref: (element: HTMLAnchorElement) => void
  }>().toExtend<MenuSolid.MenuItem>()
  expectTypeOf<{
    as: "article"
    ref: Ref<HTMLElement>
  }>().toExtend<CardReact.Props>()
  expectTypeOf<{ ref: Ref<HTMLDivElement> }>().toExtend<CardReact.Props>()
  expectTypeOf<{ ref: Ref<HTMLElement> }>().not.toExtend<CardReact.Props>()
  expectTypeOf<{
    as: "header"
    ref: Ref<HTMLElement>
  }>().toExtend<CardReact.CardHeaderProps>()
  expectTypeOf<{
    as: "section"
    ref: (element: HTMLElement) => void
  }>().toExtend<CardSolid.Props>()
  expectTypeOf<{
    closeButton: true
    ref: Ref<HTMLElement>
  }>().toExtend<CalloutReact.Props>()
  expectTypeOf<{
    closeButton: true
    ref: (element: HTMLElement) => void
  }>().toExtend<CalloutSolid.Props>()
})

test("an event is on<Event> in React, on<event> in Svelte and an emit in Vue, with the element's event object", () => {
  expectTypeOf<CalloutReact.Props["onDismiss"]>().toEqualTypeOf<
    ((event: Event) => void) | undefined
  >()
  expectTypeOf<CalloutSvelte.Props["ondismiss"]>().toEqualTypeOf<
    ((event: Event) => void) | undefined
  >()
  expectTypeOf<CalloutVue.Props>().not.toHaveProperty("onDismiss")
  expectTypeOf<CalloutVue.Emits["dismiss"]>().toEqualTypeOf<[event: Event]>()
  expectTypeOf<SortableTableSvelte.Props["onsort"]>().toEqualTypeOf<
    ((event: CustomEvent<SortDetail>) => void) | undefined
  >()
})

test("Solid types a slot as JSX.Element, and takes defaultValue and onValueChange on a group and a radio group like React", () => {
  expectTypeOf<FieldSolid.Props["endText"]>().toEqualTypeOf<
    SolidJSX.Element | undefined
  >()
  expectTypeOf<TabsSolid.Props["defaultValue"]>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<Single<ToggleGroupSolid.Props>["onValueChange"]>().toEqualTypeOf<
    ((value: string) => void) | undefined
  >()
  expectTypeOf<Multiple<ToggleGroupSolid.Props>["value"]>().toEqualTypeOf<
    string[] | undefined
  >()
  expectTypeOf<
    Multiple<ToggleGroupSolid.Props>["defaultValue"]
  >().toEqualTypeOf<string[] | undefined>()
  expectTypeOf<RatingSolid.Props["defaultValue"]>().toEqualTypeOf<
    number | string | undefined
  >()
  expectTypeOf<RatingSolid.Props["onValueChange"]>().toEqualTypeOf<
    ((value: number) => void) | undefined
  >()
})

test("Solid gives an item the input's props, and an event on<Event> with the element's event object and handler forms", () => {
  expectTypeOf<TabsSolid.TabsItemProps["defaultChecked"]>().toEqualTypeOf<
    SolidComponentProps<"input">["defaultChecked"]
  >()
  expectTypeOf<TabsSolid.TabsItemProps["onChange"]>().toEqualTypeOf<
    SolidComponentProps<"input">["onChange"]
  >()
  expectTypeOf<TabsSolid.TabsItemProps>().not.toHaveProperty("type")
  expectTypeOf<CalloutSolid.Props["onDismiss"]>().toEqualTypeOf<
    SolidJSX.EventHandlerUnion<HTMLElement, Event> | undefined
  >()
  expectTypeOf<SortableTableSolid.Props["onSort"]>().toEqualTypeOf<
    SolidJSX.EventHandlerUnion<HTMLElement, CustomEvent<SortDetail>> | undefined
  >()
  expectTypeOf<{
    onDismiss: (event: Event & { currentTarget: HTMLElement }) => void
  }>().toExtend<CalloutSolid.Props>()
  expectTypeOf<{
    onSort: [(id: string, event: CustomEvent<SortDetail>) => void, string]
  }>().toExtend<SortableTableSolid.Props>()
})

type CloseButton<Header> = Header extends { closeButton: boolean }
  ? Header
  : never

test("the label, target and icon of a generated control need the boolean that adds it, whatever its value", () => {
  type EveryDrawerHeader = DrawerAstro.DrawerHeaderProps &
    DrawerReact.DrawerHeaderProps &
    DrawerSolid.DrawerHeaderProps &
    DrawerSvelte.DrawerHeaderProps &
    DrawerVue.DrawerHeaderProps
  type AnyDrawerHeader =
    | DrawerAstro.DrawerHeaderProps
    | DrawerReact.DrawerHeaderProps
    | DrawerSolid.DrawerHeaderProps
    | DrawerSvelte.DrawerHeaderProps
    | DrawerVue.DrawerHeaderProps
  type EveryDialogHeader = DialogAstro.DialogHeaderProps &
    DialogReact.DialogHeaderProps &
    DialogSolid.DialogHeaderProps &
    DialogSvelte.DialogHeaderProps &
    DialogVue.DialogHeaderProps
  type AnyDialogHeader =
    | DialogAstro.DialogHeaderProps
    | DialogReact.DialogHeaderProps
    | DialogSolid.DialogHeaderProps
    | DialogSvelte.DialogHeaderProps
    | DialogVue.DialogHeaderProps
  type EveryCallout = CalloutAstro.Props &
    CalloutReact.Props &
    CalloutSolid.Props &
    CalloutSvelte.Props &
    CalloutVue.Props
  type AnyCallout =
    | CalloutAstro.Props
    | CalloutReact.Props
    | CalloutSolid.Props
    | CalloutSvelte.Props
    | CalloutVue.Props
  type EveryField = FieldAstro.Props &
    FieldReact.Props &
    FieldSolid.Props &
    FieldSvelte.Props &
    FieldVue.Props
  type AnyField =
    | FieldAstro.Props
    | FieldReact.Props
    | FieldSolid.Props
    | FieldSvelte.Props
    | FieldVue.Props
  type EveryCarousel = CarouselAstro.Props &
    CarouselReact.Props &
    CarouselSolid.Props &
    CarouselSvelte.Props &
    CarouselVue.Props
  type AnyCarousel =
    | CarouselAstro.Props
    | CarouselReact.Props
    | CarouselSolid.Props
    | CarouselSvelte.Props
    | CarouselVue.Props

  expectTypeOf<{ closeLabel: string }>().not.toExtend<AnyDrawerHeader>()
  expectTypeOf<{ commandfor: string }>().not.toExtend<AnyDrawerHeader>()
  expectTypeOf<{
    closeButton: true
    closeLabel: string
    commandfor: string
  }>().toExtend<EveryDrawerHeader>()
  expectTypeOf<{
    closeButton: boolean
    closeLabel: string
    commandfor: string
  }>().toExtend<EveryDrawerHeader>()
  expectTypeOf<{ closeButton: boolean }>().toExtend<EveryDrawerHeader>()
  expectTypeOf<{}>().toExtend<EveryDrawerHeader>()

  expectTypeOf<{ closeLabel: string }>().not.toExtend<AnyDialogHeader>()
  expectTypeOf<{ commandfor: string }>().not.toExtend<AnyDialogHeader>()
  expectTypeOf<{
    closeButton: true
    closeLabel: string
    commandfor: string
  }>().toExtend<EveryDialogHeader>()
  expectTypeOf<{
    closeButton: boolean
    closeLabel: string
    commandfor: string
  }>().toExtend<EveryDialogHeader>()
  expectTypeOf<{ closeButton: boolean }>().toExtend<EveryDialogHeader>()
  expectTypeOf<{}>().toExtend<EveryDialogHeader>()

  expectTypeOf<{ closeLabel: string }>().not.toExtend<AnyCallout>()
  expectTypeOf<{
    closeButton: true
    closeLabel: string
  }>().toExtend<EveryCallout>()
  expectTypeOf<{
    closeButton: boolean
    closeLabel: string
  }>().toExtend<EveryCallout>()
  expectTypeOf<{ closeButton: boolean }>().toExtend<EveryCallout>()
  expectTypeOf<{}>().toExtend<EveryCallout>()

  type Labelled = { for: string; htmlFor: string }
  expectTypeOf<Labelled>().toExtend<EveryField>()
  expectTypeOf<{}>().not.toExtend<AnyField>()

  expectTypeOf<{
    "aria-label": string
    markerLabel: string
  }>().not.toExtend<AnyCarousel>()
  expectTypeOf<{
    "aria-label": string
    markerLabel: string
    markers: true
  }>().toExtend<EveryCarousel>()
  expectTypeOf<{
    "aria-label": string
    markerLabel: string
    markers: boolean
  }>().toExtend<EveryCarousel>()
  expectTypeOf<{
    "aria-label": string
    markers: boolean
  }>().toExtend<EveryCarousel>()
  expectTypeOf<{ "aria-label": string }>().toExtend<EveryCarousel>()
})

test("a close icon needs closeButton where the icon is a prop, and stays a slot in Vue", () => {
  expectTypeOf<{
    closeIcon: ReactNode
  }>().not.toExtend<DrawerReact.DrawerHeaderProps>()
  expectTypeOf<{
    closeIcon: ReactNode
  }>().not.toExtend<DialogReact.DialogHeaderProps>()
  expectTypeOf<{ closeIcon: ReactNode }>().not.toExtend<CalloutReact.Props>()
  expectTypeOf<{
    closeIcon: SolidJSX.Element
  }>().not.toExtend<DrawerSolid.DrawerHeaderProps>()
  expectTypeOf<{
    closeIcon: SolidJSX.Element
  }>().not.toExtend<DialogSolid.DialogHeaderProps>()
  expectTypeOf<{
    closeIcon: SolidJSX.Element
  }>().not.toExtend<CalloutSolid.Props>()
  expectTypeOf<{
    closeIcon: Snippet
  }>().not.toExtend<DrawerSvelte.DrawerHeaderProps>()
  expectTypeOf<{
    closeIcon: Snippet
  }>().not.toExtend<DialogSvelte.DialogHeaderProps>()
  expectTypeOf<{ closeIcon: Snippet }>().not.toExtend<CalloutSvelte.Props>()
  expectTypeOf<
    CloseButton<DrawerReact.DrawerHeaderProps>["closeIcon"]
  >().toEqualTypeOf<ReactNode>()
  expectTypeOf<
    CloseButton<DialogSolid.DialogHeaderProps>["closeIcon"]
  >().toEqualTypeOf<SolidJSX.Element | undefined>()
  expectTypeOf<CloseButton<CalloutSvelte.Props>["closeIcon"]>().toEqualTypeOf<
    Snippet | undefined
  >()
  expectTypeOf<{
    closeButton: boolean
    closeIcon: ReactNode
  }>().toExtend<DrawerReact.DrawerHeaderProps>()
  expectTypeOf<{
    closeButton: boolean
    closeIcon: Snippet
  }>().toExtend<CalloutSvelte.Props>()
  expectTypeOf<DrawerVue.DrawerHeaderProps>().not.toHaveProperty("closeIcon")
  expectTypeOf<DrawerVue.DrawerHeaderSlots["close-icon"]>().toEqualTypeOf<
    (() => VNode[]) | undefined
  >()
})

test("an attribute the base props narrow keeps the narrow type, under the element's name in React", () => {
  type ToggleType = "checkbox" | "radio" | undefined
  expectTypeOf<ToggleButtonVue.Props["type"]>().toEqualTypeOf<ToggleType>()
  expectTypeOf<OneTimeCodeReact.Props["htmlFor"]>().toEqualTypeOf<string>()
  expectTypeOf<OneTimeCodeReact.Props>().not.toHaveProperty("for")
  expectTypeOf<OneTimeCodeAstro.Props["for"]>().toEqualTypeOf<string>()
  expectTypeOf<OneTimeCodeSolid.Props["for"]>().toEqualTypeOf<string>()
  expectTypeOf<OneTimeCodeSvelte.Props["for"]>().toEqualTypeOf<string>()
  expectTypeOf<OneTimeCodeVue.Props["for"]>().toEqualTypeOf<string>()
})

test("React keeps a renamed attribute required when the shared props require it", () => {
  expectTypeOf<FieldReact.Props["htmlFor"]>().toEqualTypeOf<string>()
  expectTypeOf<FieldSolid.Props["for"]>().toEqualTypeOf<string>()
  expectTypeOf<FieldReact.Props>().not.toHaveProperty("for")
})
