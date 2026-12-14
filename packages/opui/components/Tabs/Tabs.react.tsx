"use client"

import { useId, useMemo } from "react"
import { cx } from "../cx"
import { useHandler } from "../react"
import { TabsContext } from "./context.react"
import { DEV, warnUnnamedGroup } from "../dev"
import type { Props } from "./types.react"
import type { Context } from "./types"

export default function Tabs({
  className,
  defaultValue,
  name,
  onValueChange,
  orientation,
  overflow,
  role,
  stretch,
  value,
  variant,
  children,
  ...rest
}: Props) {
  const uid = useId()
  const change = useHandler((input: HTMLInputElement) => {
    onValueChange?.(input.value)
  })
  const groupName = name || `tabs-${uid}`
  if (DEV && role === "radiogroup") warnUnnamedGroup("Tabs", rest)
  const context = useMemo<Context>(
    () => ({ change, defaultValue, groupName, value }),
    [change, defaultValue, groupName, value],
  )

  return (
    <TabsContext value={context}>
      <div
        className={cx([
          "ui-tabs",
          orientation === "vertical" && "ui-vertical",
          overflow && overflow !== "scroll" && `ui-overflow-${overflow}`,
          stretch && "ui-stretch",
          variant && variant !== "tonal" && `ui-${variant}`,
          className,
        ])}
        role={role}
        {...rest}
      >
        {children}
      </div>
    </TabsContext>
  )
}
