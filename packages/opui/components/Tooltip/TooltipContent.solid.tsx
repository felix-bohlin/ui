/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { defined } from "../attrs"
import { DEV, warnMissingId } from "../dev"
import type { TooltipContentProps as Props } from "./types.solid"

export default function TooltipContent(props: Props) {
  const rest = omit(props, "class", "id", "role", "children")
  if (DEV)
    untrack(() => {
      warnMissingId("TooltipContent", props.id, "interestfor")
    })

  return (
    <span
      class={["ui-floating", props.class]}
      id={props.id}
      popover="hint"
      role={props.role ?? "tooltip"}
      {...defined(rest)}
    >
      {props.children}
    </span>
  )
}
