import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props & HTMLAttributes<"span">

export type TooltipContentProps = Base.TooltipContentProps &
  Omit<HTMLAttributes<"span">, "popover">
