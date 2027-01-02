/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { children, type Component, omit } from "solid-js"
import { defined, filled } from "../attrs"
import { disabledLink, tagAttrs } from "../tag"
import type { Props } from "./types.solid"

export default function Chip<Link extends Component<any> = Component<any>>(
  props: Props<Link>,
) {
  const rest = omit(
    props,
    "as",
    "class",
    "color",
    "disabled",
    "dot",
    "href",
    "multiline",
    "severity",
    "size",
    "variant",
    "end",
    "label",
    "start",
  )
  const resolvedLabel = children(() => props.label)
  const variant = () => (props.variant === undefined ? "tonal" : props.variant)
  const tag = () =>
    disabledLink(props.as, props.disabled)
      ? "a"
      : props.as || (props.href ? "a" : "div")
  const Tag = dynamic(tag)

  return (
    <Tag
      class={[
        "ui-chip",
        { "ui-dot": props.dot, "ui-multiline": props.multiline },
        props.color && `ui-${props.color}`,
        props.severity && `ui-${props.severity}`,
        props.size && props.size !== "medium" && `ui-${props.size}`,
        variant() !== "tonal" && `ui-${variant()}`,
        props.class,
      ]}
      {...tagAttrs(tag(), props.disabled, props.href)}
      {...defined(rest as object)}
    >
      {props.start}
      {filled(resolvedLabel()) && (
        <span class="ui-text">{resolvedLabel()}</span>
      )}
      {props.end}
    </Tag>
  )
}
