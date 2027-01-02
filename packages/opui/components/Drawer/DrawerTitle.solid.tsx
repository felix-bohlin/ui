/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { useDrawerContext } from "./context.solid"
import { DEV, warnOutsideParent, warnReplacedId } from "../dev"
import type { DrawerTitleProps as Props } from "./types.solid"

export default function DrawerTitle(props: Props) {
  const rest = omit(props, "id", "children")
  const drawer = useDrawerContext()
  if (DEV)
    untrack(() => {
      warnReplacedId("DrawerTitle", "Drawer", props.id, drawer?.titleId)
    })
  if (DEV)
    untrack(() => {
      warnOutsideParent("DrawerTitle", !drawer && !props.id)
    })

  return (
    <h2 id={drawer?.titleId ?? props.id} {...rest}>
      {props.children}
    </h2>
  )
}
