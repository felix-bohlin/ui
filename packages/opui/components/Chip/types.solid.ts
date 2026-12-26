import type * as Base from "./types"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends Component<any> = Component<any>> = (Without<
  Base.Props<Link>,
  "label"
> &
  Base.Slots<JSX.Element> &
  (
    | ({ as?: "a" | Link | undefined } & Omit<ComponentProps<"a">, "children">)
    | ({ as: "button" } & Omit<ComponentProps<"button">, "children">)
    | ({ as?: "div" | undefined } & Omit<ComponentProps<"div">, "children">)
    | ({ as: "span" } & Omit<ComponentProps<"span">, "children">)
  )) &
  LinkProps<Link>
