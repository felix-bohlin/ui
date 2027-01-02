"use client"

import { cx } from "../cx"
import { useTabsContext } from "./context.react"
import { DEV, warnOutsideParent } from "../dev"
import type { TabsLabelProps as Props } from "./types.react"

export default function TabsLabel({
  className,
  htmlFor,
  children,
  ...rest
}: Props) {
  const tabs = useTabsContext()
  if (DEV) warnOutsideParent("TabsLabel", !tabs && !htmlFor)

  return (
    <label
      htmlFor={htmlFor || tabs?.tabId}
      className={cx(["ui-label", className])}
      {...rest}
    >
      {children}
    </label>
  )
}
