import type { VNode } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps

export type Slots = {
  bottom?: (() => VNode[]) | undefined
  end?: (() => VNode[]) | undefined
  "end-text"?: (() => VNode[]) | undefined
  label?: (() => VNode[]) | undefined
  start?: (() => VNode[]) | undefined
  "start-text"?: (() => VNode[]) | undefined
  top?: (() => VNode[]) | undefined
} & DefaultSlots
