/** @jsxImportSource @solidjs/web */
import { dynamic } from "@solidjs/web"
import { omit, untrack } from "solid-js"
import { DEV, warnMissingId } from "../dev"
import type { AnchorContentProps as Props } from "./types.solid"

export default function AnchorContent(props: Props) {
  const rest = omit(props, "as", "class", "id", "popover", "children")
  const tag = () => props.as || "div"
  const Tag = dynamic(tag)
  if (DEV)
    untrack(() => {
      if (props.popover) {
        warnMissingId("AnchorContent", props.id, "interestfor")
      }
    })

  return (
    <Tag
      class={["ui-floating", props.class]}
      id={props.id}
      popover={props.popover}
      {...(rest as object)}
    >
      {props.children}
    </Tag>
  )
}
