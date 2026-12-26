import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"

export type Props = Base.Props & {
  onAdd?: JSX.EventHandlerUnion<HTMLElement, Base.Events["add"]> | undefined
  onReject?:
    | JSX.EventHandlerUnion<HTMLElement, Base.Events["reject"]>
    | undefined
  onRemove?:
    | JSX.EventHandlerUnion<HTMLElement, Base.Events["remove"]>
    | undefined
  onRetry?: JSX.EventHandlerUnion<HTMLElement, Base.Events["retry"]> | undefined
} & Omit<
    ComponentProps<"opui-file-upload">,
    "children" | "onAdd" | "onReject" | "onRemove" | "onRetry"
  >
