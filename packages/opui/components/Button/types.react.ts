import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { ComponentProps, ComponentType, ReactNode } from "react"
import type { LinkProps } from "../react"

export type Props<Link extends ComponentType<any> = ComponentType<any>> = (
  | (Base.Props<Link> &
      Base.Slots<ReactNode> & {
        as?: "button" | undefined
        href?: undefined
      } & ComponentProps<"button">)
  | (Base.Props<Link> &
      Base.Slots<ReactNode> & {
        as?: "button" | undefined
        href?: string | undefined
      } & LinkOrButton<ComponentProps<"button">>)
  | (Base.Props<Link> &
      Base.Slots<ReactNode> & {
        as?: "a" | Link | undefined
        href: string
      } & ComponentProps<"a">)
) &
  LinkProps<Link>
