/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import { mergeStyle } from "../style"
import { extendsAnchor } from "./root"
import { cx } from "../cx"
import type { Props } from "./types.solid"

export default function Anchor(props: Props) {
  const rest = omit(props, "class", "positionArea", "style", "children")

  return (
    <span
      class={cx([!extendsAnchor(props.class) && "ui-anchor", props.class])}
      style={mergeStyle(
        { "--ui-anchor-position-area": props.positionArea },
        props.style,
      )}
      {...rest}
    >
      {props.children}
    </span>
  )
}
