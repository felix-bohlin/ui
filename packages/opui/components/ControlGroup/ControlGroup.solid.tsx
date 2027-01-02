/** @jsxImportSource @solidjs/web */
import { omit } from "solid-js"
import { defined } from "../attrs"
import type { Props } from "./types.solid"

export default function ControlGroup(props: Props) {
  const rest = omit(
    props,
    "class",
    "color",
    "orientation",
    "overflow",
    "role",
    "size",
    "variant",
    "children",
  )

  return (
    <div
      class={[
        "ui-control-group",
        { "ui-vertical": props.orientation === "vertical" },
        props.color && `ui-${props.color}`,
        props.overflow &&
          props.overflow !== "wrap" &&
          `ui-overflow-${props.overflow}`,
        props.size && props.size !== "medium" && `ui-${props.size}`,
        props.variant &&
          props.variant !== "transparent" &&
          `ui-${props.variant}`,
        props.class,
      ]}
      focusgroup={
        props.role === "toolbar"
          ? props.orientation === "vertical"
            ? "toolbar block"
            : "toolbar inline"
          : undefined
      }
      role={props.role ?? "group"}
      {...defined(rest)}
    >
      {props.children}
    </div>
  )
}
