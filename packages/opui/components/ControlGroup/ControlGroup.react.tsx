import { defined } from "../attrs"
import { cx } from "../cx"
import type { Props } from "./types.react"

export default function ControlGroup({
  className,
  color,
  orientation,
  overflow,
  role,
  size,
  variant,
  children,
  ...rest
}: Props) {
  return (
    <div
      className={cx([
        "ui-control-group",
        { "ui-vertical": orientation === "vertical" },
        color && `ui-${color}`,
        overflow && overflow !== "wrap" && `ui-overflow-${overflow}`,
        size && size !== "medium" && `ui-${size}`,
        variant && variant !== "transparent" && `ui-${variant}`,
        className,
      ])}
      focusgroup={
        role === "toolbar"
          ? orientation === "vertical"
            ? "toolbar block"
            : "toolbar inline"
          : undefined
      }
      role={role ?? "group"}
      {...defined(rest)}
    >
      {children}
    </div>
  )
}
