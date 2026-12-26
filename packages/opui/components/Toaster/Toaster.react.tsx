"use client"

import "../../elements/toaster.js"
import { defined } from "../attrs"
import { cx } from "../cx"
import { useHydrated, useListener } from "../react"
import { DEV, warnMissingId } from "../dev"
import type { Props } from "./types.react"

export default function Toaster({
  align,
  className,
  clickThrough,
  closeLabel,
  duration,
  id,
  limit,
  onDismiss,
  ref,
  side,
  ...rest
}: Props) {
  if (DEV) warnMissingId("Toaster", id)
  const rootRef = useHydrated(useListener(ref, "dismiss", onDismiss))

  return (
    <opui-toaster
      className={cx([
        "ui-toaster",
        side && side !== "block-end" && `ui-${side}`,
        align && align !== "end" && `ui-align-${align}`,
        clickThrough && "ui-click-through",
        className,
      ])}
      close-label={closeLabel}
      duration={duration}
      id={id}
      limit={limit}
      role="region"
      data-hydrating=""
      ref={rootRef}
      {...defined(rest)}
    >
      <ol
        popover="manual"
        dangerouslySetInnerHTML={{ __html: "" }}
        suppressHydrationWarning
      />
      <div
        className="ui-sr-only"
        role="status"
        dangerouslySetInnerHTML={{ __html: "" }}
        suppressHydrationWarning
      />
      <div
        className="ui-sr-only"
        role="alert"
        dangerouslySetInnerHTML={{ __html: "" }}
        suppressHydrationWarning
      />
    </opui-toaster>
  )
}
