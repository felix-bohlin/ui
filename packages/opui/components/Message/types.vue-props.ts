import type { IntrinsicElementAttributes, Slot } from "vue"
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
  actions?: Slot | undefined
  bottom?: Slot | undefined
  end?: Slot | undefined
  start?: Slot | undefined
} & DefaultSlots
