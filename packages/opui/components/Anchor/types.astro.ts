import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props &
  (
    | ({ as?: "div" } & HTMLAttributes<"div">)
    | ({ as: "span" } & HTMLAttributes<"span">)
  )

export type AnchorContentProps = Base.AnchorContentProps &
  (
    | ({ as?: "div" } & HTMLAttributes<"div">)
    | ({ as: "span" } & HTMLAttributes<"span">)
  )
