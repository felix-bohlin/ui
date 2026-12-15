import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & {
  onAdd?: (event: Base.Events["add"]) => void
  onReject?: (event: Base.Events["reject"]) => void
  onRemove?: (event: Base.Events["remove"]) => void
  onRetry?: (event: Base.Events["retry"]) => void
} & Omit<
    ComponentProps<"opui-file-upload">,
    "children" | "onAdd" | "onReject" | "onRemove" | "onRetry"
  >
