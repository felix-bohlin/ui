import type * as Base from "./types"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

export type Props<Link extends ComponentType<any> = ComponentType<any>> = (
  | (Base.Props<Link> &
      Base.Slots<ReactNode> & {
        as?: "button"
        href?: never
      } & ComponentProps<"button">)
  | (Base.Props<Link> &
      Base.Slots<ReactNode> & {
        as?: "a" | Link
        href: string
      } & ComponentProps<"a">)
) &
  LinkProps<Link>
