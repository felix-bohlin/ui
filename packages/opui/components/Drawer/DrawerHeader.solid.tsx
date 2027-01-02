/** @jsxImportSource @solidjs/web */
import { children, omit, untrack } from "solid-js"
import { filled } from "../attrs"
import Button from "../Button/Button.solid"
import { useDrawerContext } from "./context.solid"
import { DEV, warnIgnoredCloseIcon, warnMissingCloseTarget } from "../dev"
import type { DrawerHeaderProps as Props } from "./types.solid"

export default function DrawerHeader(props: Props) {
  const rest = omit(
    props,
    "class",
    "closeButton",
    "closeLabel",
    "commandfor",
    "children",
    "closeIcon",
  )
  const resolvedCloseIcon = children(() => props.closeIcon)
  const drawer = useDrawerContext()
  const closeLabel = () =>
    props.closeLabel === undefined ? "Close" : props.closeLabel
  const target = () => props.commandfor ?? drawer?.id
  if (DEV)
    untrack(() => {
      if (props.closeButton)
        warnMissingCloseTarget("DrawerHeader", target(), "Drawer")
    })
  if (DEV)
    untrack(() => {
      if (props.closeButton === undefined)
        warnIgnoredCloseIcon("DrawerHeader", filled(resolvedCloseIcon()))
    })

  return (
    <div class={["ui-header", props.class]} {...rest}>
      {props.children}
      {props.closeButton && (
        <Button
          aria-label={closeLabel()}
          command="close"
          commandfor={target()}
          round
          size="small"
        >
          {resolvedCloseIcon() === undefined ? (
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 32 32"
            />
          ) : (
            resolvedCloseIcon()
          )}
        </Button>
      )}
    </div>
  )
}
