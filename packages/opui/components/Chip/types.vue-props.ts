import type { Component, VNode } from "vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps<Component>

export type Slots = {
  end?: (() => VNode[]) | undefined
  label?: (() => VNode[]) | undefined
  start?: (() => VNode[]) | undefined
}
