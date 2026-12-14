import { cx } from "../cx"
import { DEV, warnMissingId } from "../dev"
import type { AnchorContentProps as Props } from "./types.react"

export default function AnchorContent({
  className,
  id,
  popover,
  children,
  ...rest
}: Props) {
  if (DEV && popover) {
    warnMissingId("AnchorContent", id, "interestfor")
  }

  return (
    <span
      className={cx(["ui-floating", className])}
      id={id}
      popover={popover}
      {...rest}
    >
      {children}
    </span>
  )
}
