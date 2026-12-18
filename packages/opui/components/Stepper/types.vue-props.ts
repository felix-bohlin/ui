import type { Component, Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  Props as BaseProps,
  StepperItemProps as BaseStepperItemProps,
} from "./types"

export type Props = Omit<BaseProps, "items"> & {
  items?: StepperItemProps[]
}

export type StepperItemProps = BaseStepperItemProps<Component>

export type Slots = DefaultSlots

export type StepperItemSlots = {
  description?: Slot
  "icon-complete"?: Slot
  label?: Slot
}
