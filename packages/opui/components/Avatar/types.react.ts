import type * as Base from "./types"
import type { ComponentProps, ComponentType } from "react"
import type { LinkProps } from "../react"

export type Props<Link extends ComponentType<any> = ComponentType<any>> =
  (Base.Props<Link> &
    (
      | ({
          as?: "div" | undefined
          href?: undefined
        } & ComponentProps<"div">)
      | ({ as: "button" } & ComponentProps<"button"> & Base.Named)
      | ({ as?: "a" | Link | undefined } & ComponentProps<"a"> & Base.Named)
    )) &
    LinkProps<Link>

export type AvatarGroupProps = Base.AvatarGroupProps & ComponentProps<"div">
