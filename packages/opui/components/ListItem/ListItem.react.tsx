import type { ComponentProps, ComponentType, HTMLAttributes } from "react"
import { defined, filled } from "../attrs"
import { cx } from "../cx"
import { disabledLink, tagAttrs } from "../tag"
import type { Props } from "./types.react"

export default function ListItem<
  Link extends ComponentType<any> = ComponentType<any>,
>({
  as,
  borderBottom,
  borderTop,
  choice,
  className,
  color,
  disabled,
  href,
  htmlFor,
  inset,
  children,
  actions,
  description,
  end,
  iconChecked,
  label,
  start,
  startActions,
  submenu,
  ...rest
}: Props<Link>) {
  const hasControl =
    choice === "checkbox" || choice === "radio" || choice === "switch"
  const Tag = hasControl
    ? "label"
    : disabledLink(as, disabled)
      ? "a"
      : (as ?? (href ? "a" : undefined))
  const phrasing = Tag === "label" || Tag === "button"
  const restOnItem = hasControl || !Tag
  const hasLabel = filled(label)
  const hasDescription = filled(description)

  return (
    <li
      className={cx([
        {
          "ui-border-bottom": borderBottom,
          "ui-border-top": borderTop,
          "ui-inset": inset,
        },
        color && `ui-${color}`,
        className,
      ])}
      {...(restOnItem ? (rest as ComponentProps<"li">) : {})}
    >
      {filled(startActions) && <div className="ui-actions">{startActions}</div>}
      {phrasing ? (
        <Tag
          className={cx([hasControl && `ui-${choice}`])}
          htmlFor={hasControl ? htmlFor : undefined}
          {...(hasControl ? {} : tagAttrs(Tag, disabled, href))}
          {...defined(restOnItem ? {} : (rest as HTMLAttributes<HTMLElement>))}
        >
          {filled(start) && <span className="ui-start">{start}</span>}{" "}
          {hasLabel || hasDescription ? (
            <span className="ui-text">
              {hasLabel && <span>{label}</span>}{" "}
              {hasDescription && <span>{description}</span>} {children}
            </span>
          ) : (
            children
          )}{" "}
          {filled(end) && <span className="ui-end">{end}</span>}{" "}
          {filled(iconChecked) && (
            <span aria-hidden="true" className="ui-icon-checked">
              {iconChecked}
            </span>
          )}
        </Tag>
      ) : Tag ? (
        <Tag
          {...tagAttrs(Tag, disabled, href)}
          {...defined(restOnItem ? {} : (rest as HTMLAttributes<HTMLElement>))}
        >
          {filled(start) && <div className="ui-start">{start}</div>}{" "}
          {hasLabel || hasDescription ? (
            <div className="ui-text">
              {hasLabel && <p>{label}</p>}
              {hasDescription && <p>{description}</p>}
              {children}
            </div>
          ) : (
            children
          )}{" "}
          {filled(end) && <div className="ui-end">{end}</div>}{" "}
          {filled(iconChecked) && (
            <span aria-hidden="true" className="ui-icon-checked">
              {iconChecked}
            </span>
          )}
        </Tag>
      ) : (
        <>
          {filled(start) && <div className="ui-start">{start}</div>}{" "}
          {hasLabel || hasDescription ? (
            <div className="ui-text">
              {hasLabel && <p>{label}</p>}
              {hasDescription && <p>{description}</p>}
              {children}
            </div>
          ) : (
            children
          )}{" "}
          {filled(end) && <div className="ui-end">{end}</div>}{" "}
          {filled(iconChecked) && (
            <span aria-hidden="true" className="ui-icon-checked">
              {iconChecked}
            </span>
          )}
        </>
      )}
      {filled(actions) && <div className="ui-actions">{actions}</div>}
      {submenu}
    </li>
  )
}
