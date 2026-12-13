import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props = Base.Props & {
  onAdd?: (event: Base.Events["add"]) => void
  onRemove?: (event: Base.Events["remove"]) => void
} & Omit<ComponentProps<"opui-file-upload">, "children" | "onAdd" | "onRemove">
