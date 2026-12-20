import type { Component, VNode } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps<Component>

export type Slots = {
  description?: (() => VNode[]) | undefined
  end?: (() => VNode[]) | undefined
  "icon-checked"?: (() => VNode[]) | undefined
  label?: (() => VNode[]) | undefined
  start?: (() => VNode[]) | undefined
  submenu?: (() => VNode[]) | undefined
} & DefaultSlots
