import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props &
  (
    | ({
        as?: "div" | undefined
        href?: undefined
      } & HTMLAttributes<"div">)
    | ({ as: "button" } & HTMLAttributes<"button"> & Base.Named)
    | ({ as?: "a" | undefined } & HTMLAttributes<"a"> & Base.Named)
  )

export type AvatarGroupProps = Base.AvatarGroupProps & HTMLAttributes<"div">
