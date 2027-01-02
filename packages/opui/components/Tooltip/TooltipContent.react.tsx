import { defined } from "../attrs"
import { cx } from "../cx"
import { DEV, warnMissingId } from "../dev"
import type { TooltipContentProps as Props } from "./types.react"

export default function TooltipContent({
  className,
  id,
  role,
  children,
  ...rest
}: Props) {
  if (DEV) warnMissingId("TooltipContent", id, "interestfor")

  return (
    <span
      className={cx(["ui-floating", className])}
      id={id}
      popover="hint"
      role={role ?? "tooltip"}
      {...defined(rest)}
    >
      {children}
    </span>
  )
}
