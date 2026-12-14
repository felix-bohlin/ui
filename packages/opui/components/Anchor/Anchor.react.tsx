import { cx } from "../cx"
import { mergeStyle } from "../style"
import { extendsAnchor } from "./root"
import type { Props } from "./types.react"

export default function Anchor({
  className,
  positionArea,
  style,
  children,
  ...rest
}: Props) {
  return (
    <span
      className={cx([!extendsAnchor(className) && "ui-anchor", className])}
      style={mergeStyle(
        { "--ui-anchor-position-area": positionArea },
        style ?? {},
      )}
      {...rest}
    >
      {children}
    </span>
  )
}
