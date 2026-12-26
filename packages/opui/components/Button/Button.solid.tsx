/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { type Component, omit } from "solid-js"
import { defined } from "../attrs"
import { disabledLink, tagAttrs } from "../tag"
import type { Props } from "./types.solid"

export default function Button<Link extends Component<any> = Component<any>>(
  props: Props<Link>,
) {
  const rest = omit(
    props,
    "as",
    "class",
    "color",
    "disabled",
    "href",
    "round",
    "size",
    "variant",
    "children",
  )
  const tag = () =>
    disabledLink(props.as, props.disabled)
      ? "a"
      : props.as || (props.href ? "a" : "button")
  const Tag = dynamic(tag)

  return (
    <Tag
      class={[
        "ui-button",
        { "ui-round": props.round },
        props.color && `ui-${props.color}`,
        props.size && props.size !== "medium" && `ui-${props.size}`,
        props.variant &&
          props.variant !== "transparent" &&
          `ui-${props.variant}`,
        props.class,
      ]}
      {...tagAttrs(tag(), props.disabled, props.href)}
      {...defined(rest as object)}
    >
      {props.children}
    </Tag>
  )
}
