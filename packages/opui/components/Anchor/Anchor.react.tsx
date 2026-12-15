import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import { mergeStyle } from "../style"
import { extendsAnchor } from "./root"
import type { Props } from "./types.react"

export default function Anchor({
  as,
  className,
  positionArea,
  style,
  children,
  ...rest
}: Props) {
  const Tag = as || "div"

  return (
    <Tag
      className={cx([!extendsAnchor(className) && "ui-anchor", className])}
      style={mergeStyle(
        { "--ui-anchor-position-area": positionArea },
        style ?? {},
      )}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
