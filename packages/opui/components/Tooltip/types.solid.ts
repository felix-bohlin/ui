import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & ComponentProps<"span">

export type TooltipContentProps = Base.TooltipContentProps &
  Omit<ComponentProps<"span">, "id" | "popover">
