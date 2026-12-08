import { cx } from "../cx"
import type { Props } from "./types.react"

export default function Toolbar({
  className,
  orientation,
  role,
  children,
  ...rest
}: Props) {
  return (
    <div
      className={cx([
        "ui-toolbar",
        { "ui-vertical": orientation === "vertical" },
        className,
      ])}
      role={role ?? "group"}
      {...rest}
    >
      {children}
    </div>
  )
}
