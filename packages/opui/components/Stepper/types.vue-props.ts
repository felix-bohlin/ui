import type { Component, VNode } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  Props as BaseProps,
  StepperItemProps as BaseStepperItemProps,
} from "./types"

export type Props = Omit<BaseProps, "items"> & {
  items?: StepperItemProps[] | undefined
}

export type StepperItemProps = BaseStepperItemProps<Component>

export type Slots = DefaultSlots

export type StepperItemSlots = {
  description?: (() => VNode[]) | undefined
  "icon-complete"?: (() => VNode[]) | undefined
  label?: (() => VNode[]) | undefined
}
