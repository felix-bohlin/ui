"use client"

import { type HTMLAttributes, useId, useMemo } from "react"
import "../../elements/callout.js"
import { filled } from "../attrs"
import { cx } from "../cx"
import { useHydrated, useListener } from "../react"
import Button from "../Button/Button.react"
import { CalloutContext } from "./context.react"
import { DEV, warnIgnoredCloseIcon } from "../dev"
import type { Props } from "./types.react"
import type { Context } from "./types"

export default function Callout({
  className,
  closeButton,
  closeLabel = "Close",
  color,
  id,
  onDismiss,
  ref,
  severity,
  variant,
  children,
  closeIcon,
  ...rest
}: Props) {
  const uid = useId()
  const base = id || `callout-${uid}`
  const Root = closeButton ? "opui-callout" : "div"
  const rootId = closeButton ? base : id
  if (DEV && closeButton === undefined)
    warnIgnoredCloseIcon("Callout", filled(closeIcon))
  const rootRef = useHydrated(useListener(ref, "dismiss", onDismiss))
  const context = useMemo<Context>(() => ({ severity }), [severity])

  return (
    <CalloutContext value={context}>
      <Root
        className={cx([
          "ui-callout",
          color && `ui-${color}`,
          severity && `ui-${severity}`,
          variant && variant !== "tonal" && `ui-${variant}`,
          className,
        ])}
        id={rootId}
        data-hydrating={Root.includes("-") ? "" : undefined}
        ref={rootRef}
        {...(rest as HTMLAttributes<HTMLElement>)}
      >
        {children}
        {closeButton && (
          <Button
            aria-label={closeLabel}
            command="--dismiss"
            commandfor={rootId}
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
      </Root>
    </CalloutContext>
  )
}
