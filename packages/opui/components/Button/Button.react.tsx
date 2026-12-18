import type { ComponentType, HTMLAttributes } from "react"
import { defined } from "../attrs"
import { cx } from "../cx"
import { disabledLink, tagAttrs } from "../tag"
import type { Props } from "./types.react"

export default function Button<
  Link extends ComponentType<any> = ComponentType<any>,
>({
  as,
  className,
  color,
  disabled,
  href,
  round,
  size,
  variant,
  children,
  ...rest
}: Props<Link>) {
  const Tag = disabledLink(as, disabled) ? "a" : as || (href ? "a" : "button")

  return (
    <Tag
      className={cx([
        "ui-button",
        { "ui-round": round },
        color && `ui-${color}`,
        size && size !== "medium" && `ui-${size}`,
        variant && variant !== "transparent" && `ui-${variant}`,
        className,
      ])}
      {...tagAttrs(Tag, disabled, href)}
      {...defined(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}
