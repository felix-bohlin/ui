/** @jsxImportSource @solidjs/web */
import { omit, untrack } from "solid-js"
import { defined } from "../attrs"
import { useCalloutContext } from "./context.solid"
import { DEV, warnOutsideParent } from "../dev"
import type { CalloutIconProps as Props } from "./types.solid"

export default function CalloutIcon(props: Props) {
  const rest = omit(props)
  const callout = useCalloutContext()
  const severity = () => callout?.severity
  if (DEV)
    untrack(() => {
      warnOutsideParent("CalloutIcon", !callout)
    })

  return (
    <>
      {severity() && severity() !== "neutral" && (
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 32 32"
          {...defined(rest)}
        />
      )}
    </>
  )
}
