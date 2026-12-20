import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & {
  onAdd?: ((event: Base.Events["add"]) => void) | undefined
  onReject?: ((event: Base.Events["reject"]) => void) | undefined
  onRemove?: ((event: Base.Events["remove"]) => void) | undefined
  onRetry?: ((event: Base.Events["retry"]) => void) | undefined
} & Omit<
    ComponentProps<"opui-file-upload">,
    "children" | "onAdd" | "onReject" | "onRemove" | "onRetry"
  >
