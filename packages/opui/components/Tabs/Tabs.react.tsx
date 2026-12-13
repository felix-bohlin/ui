"use client"

import { useCallback, useId, useMemo } from "react"
import { cx } from "../cx"
import { useLatest } from "../react"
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
  stretch,
  value,
  variant,
  children,
  ...rest
}: Props) {
  const uid = useId()
  const latest = useLatest((input: HTMLInputElement) => {
    onValueChange?.(input.value)
  })
  const change = useCallback(
    (input: HTMLInputElement) => latest.current(input),
    [latest],
  )
  const groupName = name || `tabs-${uid}`
  if (DEV && rest.role === "radiogroup") warnUnnamedGroup("Tabs", rest)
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
        {...rest}
      >
        {children}
      </div>
    </TabsContext>
  )
}
