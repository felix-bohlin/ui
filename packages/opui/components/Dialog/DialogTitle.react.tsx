"use client"

import { useDialogContext } from "./context.react"
import { DEV, warnOutsideParent, warnReplacedId } from "../dev"
import type { DialogTitleProps as Props } from "./types.react"

export default function DialogTitle({ id, children, ...rest }: Props) {
  const dialog = useDialogContext()
  if (DEV) warnReplacedId("DialogTitle", "Dialog", id, dialog?.titleId)
  if (DEV) warnOutsideParent("DialogTitle", !dialog && !id)

  return (
    <h2 id={dialog?.titleId ?? id} {...rest}>
      {children}
    </h2>
  )
}
