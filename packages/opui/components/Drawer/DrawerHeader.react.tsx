"use client"

import { filled } from "../attrs"
import { cx } from "../cx"
import Button from "../Button/Button.react"
import { useDrawerContext } from "./context.react"
import { DEV, warnIgnoredCloseIcon, warnMissingCloseTarget } from "../dev"
import type { DrawerHeaderProps as Props } from "./types.react"

export default function DrawerHeader({
  className,
  closeButton,
  closeLabel = "Close",
  commandfor,
  children,
  closeIcon,
  ...rest
}: Props) {
  const drawer = useDrawerContext()
  const target = commandfor ?? drawer?.id
  if (DEV && closeButton)
    warnMissingCloseTarget("DrawerHeader", target, "Drawer")
  if (DEV && closeButton === undefined)
    warnIgnoredCloseIcon("DrawerHeader", filled(closeIcon))

  return (
    <div className={cx(["ui-header", className])} {...rest}>
      {children}
      {closeButton && (
        <Button
          aria-label={closeLabel}
          command="close"
          commandfor={target}
          round
          size="small"
        >
          {closeIcon === undefined ? (
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 32 32"
            />
          ) : (
            closeIcon
          )}
        </Button>
      )}
    </div>
  )
}
