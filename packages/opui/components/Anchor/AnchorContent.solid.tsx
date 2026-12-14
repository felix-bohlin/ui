/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { DEV, warnMissingId } from "../dev"
import type { AnchorContentProps as Props } from "./types.solid"

export default function AnchorContent(props: Props) {
  const rest = omit(props, "class", "id", "popover", "children")
  if (DEV)
    untrack(() => {
      if (props.popover) {
        warnMissingId("AnchorContent", props.id, "interestfor")
      }
    })

  return (
    <span
      class={["ui-floating", props.class]}
      id={props.id}
      popover={props.popover}
      {...rest}
    >
      {props.children}
    </span>
  )
}
