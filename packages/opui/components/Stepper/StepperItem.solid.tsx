/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { children, type Component, omit } from "solid-js"
import { filled } from "../attrs"
import { cx } from "../cx"
import type { StepperItemProps as Props } from "./types.solid"

export default function StepperItem<
  Link extends Component<any> = Component<any>,
>(props: Props<Link>) {
  const rest = omit(
    props,
    "aria-current",
    "as",
    "class",
    "completeLabel",
    "current",
    "errorLabel",
    "href",
    "state",
    "description",
    "iconComplete",
    "label",
  )
  const resolvedDescription = children(() => props.description)
  const resolvedIconComplete = children(() => props.iconComplete)
  const resolvedLabel = children(() => props.label)
  const completeLabel = () =>
    props.completeLabel === undefined ? ", completed" : props.completeLabel
  const errorLabel = () =>
    props.errorLabel === undefined ? ", error" : props.errorLabel
  const stateLabel = () =>
    props.state === "error"
      ? errorLabel()
      : props.state === "complete"
        ? completeLabel()
        : undefined
  const link = () => props.href && !props.current && props.state
  const tag = () => props.as ?? "a"
  const Tag = dynamic(tag)

  return (
    <li
      aria-current={
        props["aria-current"] ?? (props.current ? "step" : undefined)
      }
      class={cx([props.state && `ui-state-${props.state}`, props.class])}
      {...rest}
    >
      {filled(resolvedIconComplete()) && (
        <span aria-hidden="true" class="ui-icon-complete">
          {resolvedIconComplete()}
        </span>
      )}{" "}
      {link() ? (
        <Tag href={props.href}>
          {resolvedLabel()}
          {stateLabel() && <span class="ui-sr-only">{stateLabel()}</span>}
        </Tag>
      ) : (
        <>
          {resolvedLabel()}
          {stateLabel() && <span class="ui-sr-only">{stateLabel()}</span>}
        </>
      )}{" "}
      {filled(resolvedDescription()) && (
        <span class="ui-description">{resolvedDescription()}</span>
      )}
    </li>
  )
}
