/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { useDialogContext } from "./context.solid"
import { DEV, warnOutsideParent, warnReplacedId } from "../dev"
import type { DialogTitleProps as Props } from "./types.solid"

export default function DialogTitle(props: Props) {
  const rest = omit(props, "id", "children")
  const dialog = useDialogContext()
  if (DEV)
    untrack(() => {
      warnReplacedId("DialogTitle", "Dialog", props.id, dialog?.titleId)
    })
  if (DEV)
    untrack(() => {
      warnOutsideParent("DialogTitle", !dialog && !props.id)
    })

  return (
    <h2 id={dialog?.titleId ?? props.id} {...rest}>
      {props.children}
    </h2>
  )
}
