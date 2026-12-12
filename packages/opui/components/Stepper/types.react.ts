import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props = Omit<Base.Props, "items"> & {
  items?: StepperItemProps[]
} & ComponentProps<"ol">

export type StepperItemProps = Without<
  Base.StepperItemProps<ComponentType<any>>,
  "description" | "label"
> &
  Base.StepperItemSlots<ReactNode> &
  Omit<ComponentProps<"li">, "children">
