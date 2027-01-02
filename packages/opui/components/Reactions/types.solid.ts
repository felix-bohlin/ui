import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"

export type Props = Base.Props & {
  onReaction?:
    | JSX.EventHandlerUnion<HTMLElement, Base.Events["reaction"]>
    | undefined
} & Omit<ComponentProps<"opui-reactions">, "onReaction">
