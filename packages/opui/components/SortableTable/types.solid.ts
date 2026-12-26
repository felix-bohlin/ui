import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"

export type Props = Base.Props & {
  onSort?: JSX.EventHandlerUnion<HTMLElement, Base.Events["sort"]> | undefined
} & Omit<ComponentProps<"opui-sortable-table">, "onSort">
