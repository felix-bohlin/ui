import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  AnchorContentProps as BaseAnchorContentProps,
  Props as BaseProps,
} from "./types"

export type AnchorContentProps = BaseAnchorContentProps & {
  as?: "div" | "span"
  id?:
    | IntrinsicElementAttributes["div"]["id"]
    | IntrinsicElementAttributes["span"]["id"]
}

export type Props = BaseProps & { as?: "div" | "span" }

export type Slots = DefaultSlots
