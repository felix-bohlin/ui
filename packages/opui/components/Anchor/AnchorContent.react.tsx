import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import { DEV, warnMissingId } from "../dev"
import type { AnchorContentProps as Props } from "./types.react"

export default function AnchorContent({
  as: Tag = "div",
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
    <Tag
      className={cx(["ui-floating", className])}
      id={id}
      popover={popover}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
