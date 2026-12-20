import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends Component<any> = Component<any>> = Omit<
  Base.Props,
  "items"
> & {
  items?: StepperItemProps<Link>[] | undefined
} & ComponentProps<"ol">

export type StepperItemProps<Link extends Component<any> = Component<any>> =
  (Without<Base.StepperItemProps<Link>, "description" | "label"> &
    Base.StepperItemSlots<JSX.Element> &
    Omit<ComponentProps<"li">, "children">) &
    LinkProps<Link>
