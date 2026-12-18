import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

export type Props<Link extends Component<any> = Component<any>> = (
  | (Base.Props<Link> &
      Base.Slots<JSX.Element> & {
        as?: "button"
        href?: never
      } & ComponentProps<"button">)
  | (Base.Props<Link> &
      Base.Slots<JSX.Element> & {
        as?: "a" | Link
        href: string
      } & ComponentProps<"a">)
) &
  LinkProps<Link>
