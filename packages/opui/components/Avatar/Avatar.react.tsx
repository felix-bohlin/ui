import type { ComponentType, HTMLAttributes } from "react"
import { defined } from "../attrs"
import { cx } from "../cx"
import { DEV, warnUnnamedControl } from "../dev"
import { disabledLink, tagAttrs } from "../tag"
import type { Props } from "./types.react"

export default function Avatar<
  Link extends ComponentType<any> = ComponentType<any>,
>({
  as,
  className,
  disabled,
  href,
  label,
  shape,
  size,
  src,
  variant,
  children,
  ...rest
}: Props<Link>) {
  const Tag = disabledLink(as, disabled) ? "a" : as || (href ? "a" : "div")
  if (DEV)
    warnUnnamedControl("Avatar", as === "button" || href, { ...rest, label })

  return (
    <Tag
      className={cx([
        "ui-avatar",
        shape && shape !== "circle" && `ui-${shape}`,
        size && size !== "medium" && `ui-${size}`,
        variant && variant !== "filled" && `ui-${variant}`,
        className,
      ])}
      {...tagAttrs(Tag, disabled, href)}
      {...defined(rest as HTMLAttributes<HTMLElement>)}
    >
      {src ? (
        <img src={src} alt={label ?? ""} />
      ) : (
        <span aria-hidden="true">{children}</span>
      )}
      {!src && label && <span className="ui-sr-only">{label}</span>}
    </Tag>
  )
}
