import type { VNode } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps

export type Slots = { indicator?: (() => VNode[]) | undefined } & DefaultSlots
