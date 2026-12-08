/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import type { Props } from "./types.solid"

export default function Toolbar(props: Props) {
  const rest = omit(props, "class", "orientation", "role", "children")

  return (
    <div
      class={[
        "ui-toolbar",
        { "ui-vertical": props.orientation === "vertical" },
        props.class,
      ]}
      role={props.role ?? "group"}
      {...rest}
    >
      {props.children}
    </div>
  )
}
