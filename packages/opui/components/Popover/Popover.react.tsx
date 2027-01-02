import { cx } from "../cx"
import { DEV, warnMissingId } from "../dev"
import type { Props } from "./types.react"

export default function Popover({
  align,
  className,
  id,
  matchWidth,
  popover = "auto",
  side,
  children,
  ...rest
}: Props) {
  if (DEV) warnMissingId("Popover", id)

  return (
    <div
      className={cx([
        "ui-popover",
        { "ui-match-width": matchWidth },
        align && align !== "start" && `ui-align-${align}`,
        side && side !== "block-end" && `ui-${side}`,
        className,
      ])}
      id={id}
      popover={popover === "auto" ? "" : popover}
      {...rest}
    >
      {children}
    </div>
  )
}
