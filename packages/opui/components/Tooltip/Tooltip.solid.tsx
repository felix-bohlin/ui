/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import Anchor from "../Anchor/Anchor.solid"
import type { Props } from "./types.solid"

export default function Tooltip(props: Props) {
  const rest = omit(props, "arrow", "class", "positionArea", "children")

  return (
    <Anchor
      as="span"
      class={["ui-tooltip", { "ui-arrow": props.arrow }, props.class]}
      positionArea={props.positionArea}
      {...rest}
    >
      {props.children}
    </Anchor>
  )
}
