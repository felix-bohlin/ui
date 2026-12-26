import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import type { Props } from "./types.react"

export default function Form({
  as: Tag = "form",
  className,
  children,
  ...rest
}: Props) {
  return (
    <Tag
      className={cx(["ui-form", className])}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
