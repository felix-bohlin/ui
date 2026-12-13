import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props = Omit<Base.Props, "items"> & {
  items?: StepperItemProps[]
} & ComponentProps<"ol">

export type StepperItemProps = Without<
  Base.StepperItemProps<Component<any>>,
  "description" | "label"
> &
  Base.StepperItemSlots<JSX.Element> &
  Omit<ComponentProps<"li">, "children">
