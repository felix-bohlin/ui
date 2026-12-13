import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & {
  onReject?: (event: Base.Events["reject"]) => void
  onRemove?: (event: Base.Events["remove"]) => void
  onSelect?: (event: Base.Events["select"]) => void
} & Omit<
    ComponentProps<"opui-file-upload">,
    "children" | "onReject" | "onRemove" | "onSelect"
  >
