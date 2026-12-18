/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { DEV, warnMissingId } from "../dev"
import type { Props } from "./types.solid"

export default function Popover(props: Props) {
  const rest = omit(
    props,
    "align",
    "class",
    "id",
    "matchWidth",
    "popover",
    "side",
    "children",
  )
  const popover = () => (props.popover === undefined ? "auto" : props.popover)
  if (DEV)
    untrack(() => {
      warnMissingId("Popover", props.id)
    })

  return (
    <div
      class={[
        "ui-popover",
        { "ui-match-width": props.matchWidth },
        props.align && props.align !== "start" && `ui-align-${props.align}`,
        props.side && props.side !== "block-end" && `ui-${props.side}`,
        props.class,
      ]}
      id={props.id}
      popover={popover() === "auto" ? "" : popover()}
      {...rest}
    >
      {props.children}
    </div>
  )
}
