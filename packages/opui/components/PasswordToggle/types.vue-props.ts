import type { VNode } from "vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps

export type Slots = {
  "icon-checked"?: (() => VNode[]) | undefined
  "icon-unchecked"?: (() => VNode[]) | undefined
}
