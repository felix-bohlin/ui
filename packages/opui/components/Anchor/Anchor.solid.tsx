/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { omit } from "solid-js"
import { mergeStyle } from "../style"
import { extendsAnchor } from "./root"
import { cx } from "../cx"
import type { Props } from "./types.solid"

export default function Anchor(props: Props) {
  const rest = omit(props, "as", "class", "positionArea", "style", "children")
  const tag = () => props.as || "div"
  const Tag = dynamic(tag)

  return (
    <Tag
      class={cx([!extendsAnchor(props.class) && "ui-anchor", props.class])}
      style={mergeStyle(
        { "--ui-anchor-position-area": props.positionArea },
        props.style,
      )}
      {...(rest as object)}
    >
      {props.children}
    </Tag>
  )
}
