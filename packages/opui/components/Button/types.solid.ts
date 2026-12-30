import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

export type Props<Link extends Component<any> = Component<any>> = (
  | (Base.Props<Link> &
      Base.Slots<JSX.Element> & {
        as?: "button" | undefined
        href?: undefined
      } & ComponentProps<"button">)
  | (Base.Props<Link> &
      Base.Slots<JSX.Element> & {
        as?: "button" | undefined
        href?: string | undefined
      } & LinkOrButton<ComponentProps<"button">>)
  | (Base.Props<Link> &
      Base.Slots<JSX.Element> & {
        as?: "a" | Link | undefined
        href: string
      } & ComponentProps<"a">)
) &
  LinkProps<Link>
