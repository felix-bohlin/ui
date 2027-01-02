import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"
import type { Component } from "solid-js"
import type { LinkProps } from "../solid"

export type Props<Link extends Component<any> = Component<any>> =
  (Base.Props<Link> &
    (
      | ({
          as?: "div" | undefined
          href?: undefined
        } & ComponentProps<"div">)
      | ({ as: "button" } & ComponentProps<"button"> & Base.Named)
      | ({ as?: "a" | Link | undefined } & Omit<ComponentProps<"a">, "shape"> &
          Base.Named)
    )) &
    LinkProps<Link>

export type AvatarGroupProps = Base.AvatarGroupProps & ComponentProps<"div">
