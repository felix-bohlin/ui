import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import type { Props } from "./types.react"

export default function List({
  as: Tag = "ul",
  bordered,
  className,
  dense,
  flush,
  role,
  variant,
  children,
  ...rest
}: Props) {
  return (
    <Tag
      className={cx([
        "ui-list",
        { "ui-bordered": bordered, "ui-dense": dense, "ui-flush": flush },
        variant && variant !== "filled" && `ui-${variant}`,
        className,
      ])}
      role={role ?? "list"}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
