import { cx } from "../cx"
import type { Props } from "./types.react"

export default function TabBar({ className, children, ...rest }: Props) {
  return (
    <nav className={cx(["ui-tab-bar", className])} {...rest}>
      {children}
    </nav>
  )
}
