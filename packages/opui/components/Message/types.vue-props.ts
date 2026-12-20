import type { IntrinsicElementAttributes, VNode } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  MessageListProps as BaseMessageListProps,
  Props as BaseProps,
} from "./types"

export type MessageListProps = BaseMessageListProps & {
  role?: IntrinsicElementAttributes["ol"]["role"] | undefined
}

export type Props = BaseProps

export type MessageListSlots = DefaultSlots

export type Slots = {
  actions?: (() => VNode[]) | undefined
  bottom?: (() => VNode[]) | undefined
  end?: (() => VNode[]) | undefined
  start?: (() => VNode[]) | undefined
} & DefaultSlots
