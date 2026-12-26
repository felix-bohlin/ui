import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  Props as BaseProps,
  TooltipContentProps as BaseTooltipContentProps,
} from "./types"

export type Props = BaseProps

export type TooltipContentProps = BaseTooltipContentProps & {
  role?: IntrinsicElementAttributes["span"]["role"] | undefined
}

export type Slots = DefaultSlots
