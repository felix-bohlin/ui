import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import { styleObject } from "../style"
import { extendsAnchor } from "./root"
import type { Props } from "./types.react"

export default function Anchor({
  as: Tag = "div",
  className,
  positionArea,
  style,
  children,
  ...rest
}: Props) {
  return (
    <Tag
      className={cx([!extendsAnchor(className) && "ui-anchor", className])}
      style={styleObject({ "--ui-anchor-position-area": positionArea }, style)}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
