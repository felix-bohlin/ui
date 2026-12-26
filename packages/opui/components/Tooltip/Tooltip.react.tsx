import { cx } from "../cx"
import Anchor from "../Anchor/Anchor.react"
import type { Props } from "./types.react"

export default function Tooltip({
  arrow,
  className,
  positionArea,
  children,
  ...rest
}: Props) {
  return (
    <Anchor
      as="span"
      className={cx(["ui-tooltip", { "ui-arrow": arrow }, className])}
      positionArea={positionArea}
      {...rest}
    >
      {children}
    </Anchor>
  )
}
