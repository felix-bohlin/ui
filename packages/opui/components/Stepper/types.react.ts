import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends ComponentType<any> = ComponentType<any>> = Omit<
  Base.Props,
  "items"
> & {
  items?: StepperItemProps<Link>[] | undefined
} & ComponentProps<"ol">

export type StepperItemProps<
  Link extends ComponentType<any> = ComponentType<any>,
> = (Without<Base.StepperItemProps<Link>, "description" | "label"> &
  Base.StepperItemSlots<ReactNode> &
  Omit<ComponentProps<"li">, "children">) &
  LinkProps<Link>
