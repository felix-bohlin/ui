import type { HTMLAttributes } from "react"
import { cx } from "../cx"
import type { CardHeaderProps as Props } from "./types.react"

export default function CardHeader({
  as: Tag = "hgroup",
  className,
  children,
  ...rest
}: Props) {
  return (
    <Tag
      className={cx(["ui-header", className])}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
