/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import type { Props } from "./types.solid"

export default function TabBar(props: Props) {
  const rest = omit(props, "class", "children")

  return (
    <nav class={["ui-tab-bar", props.class]} {...rest}>
      {props.children}
    </nav>
  )
}
