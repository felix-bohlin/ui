import type { ComponentType } from "react"
import { filled } from "../attrs"
import { cx } from "../cx"
import type { StepperItemProps as Props } from "./types.react"

export default function StepperItem<
  Link extends ComponentType<any> = ComponentType<any>,
>({
  "aria-current": ariaCurrent,
  as,
  className,
  completeLabel = ", completed",
  current,
  errorLabel = ", error",
  href,
  state,
  description,
  iconComplete,
  label,
  ...rest
}: Props<Link>) {
  const stateLabel =
    state === "error"
      ? errorLabel
      : state === "complete"
        ? completeLabel
        : undefined
  const link = href && !current && state
  const Tag = as ?? "a"

  return (
    <li
      aria-current={ariaCurrent ?? (current ? "step" : undefined)}
      className={cx([state && `ui-state-${state}`, className])}
      {...rest}
    >
      {filled(iconComplete) && (
        <span aria-hidden="true" className="ui-icon-complete">
          {iconComplete}
        </span>
      )}{" "}
      {link ? (
        <Tag href={href}>
          {label}
          {stateLabel && <span className="ui-sr-only">{stateLabel}</span>}
        </Tag>
      ) : (
        <>
          {label}
          {stateLabel && <span className="ui-sr-only">{stateLabel}</span>}
        </>
      )}{" "}
      {filled(description) && (
        <span className="ui-description">{description}</span>
      )}
    </li>
  )
}
