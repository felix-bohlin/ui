import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { ComponentProps, JSX } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props<Link extends Component<any> = Component<any>> = (Without<
  Base.Props<Link>,
  "description" | "label"
> &
  Base.Slots<JSX.Element> &
  (
    | ({
        as?: undefined
        href?: undefined
      } & ComponentProps<"li">)
    | ({ as?: "a" | Link | undefined; href: string } & Omit<
        ComponentProps<"a">,
        "type"
      >)
    | ({ as: "button" } & ComponentProps<"button">)
    | ({ as?: "button" | undefined; href?: string | undefined } & LinkOrButton<
        ComponentProps<"li">
      >)
  )) &
  LinkProps<Link>
