import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"

export type Props = Base.Props & {
  onDismiss?:
    | JSX.EventHandlerUnion<HTMLElement, Base.Events["dismiss"]>
    | undefined
} & Omit<ComponentProps<"opui-toaster">, "children" | "id" | "onDismiss">
