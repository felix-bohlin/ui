import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props = Base.Props & {
  onDismiss?: ((event: Base.Events["dismiss"]) => void) | undefined
} & Omit<ComponentProps<"opui-toaster">, "children" | "id" | "onDismiss">
