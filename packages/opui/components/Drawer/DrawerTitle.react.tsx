"use client"

import { useDrawerContext } from "./context.react"
import { DEV, warnReplacedId } from "../dev"
import type { DrawerTitleProps as Props } from "./types.react"

export default function DrawerTitle({ id, children, ...rest }: Props) {
  const drawer = useDrawerContext()
  if (DEV) warnReplacedId("DrawerTitle", "Drawer", id, drawer?.titleId)

  return (
    <h2 id={drawer?.titleId ?? id} {...rest}>
      {children}
    </h2>
  )
}
