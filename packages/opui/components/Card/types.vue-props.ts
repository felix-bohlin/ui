import type { DefaultSlots } from "../vue"
import type {
  CardActionsProps as BaseCardActionsProps,
  CardContentProps as BaseCardContentProps,
  CardHeaderProps as BaseCardHeaderProps,
  Props as BaseProps,
} from "./types"

export type CardActionsProps = BaseCardActionsProps

export type CardContentProps = BaseCardContentProps

export type CardHeaderProps = BaseCardHeaderProps & {
  as?: "div" | "header" | "hgroup" | undefined
}

export type Props = BaseProps & {
  as?: "article" | "div" | "section" | undefined
}

export type Slots = DefaultSlots
