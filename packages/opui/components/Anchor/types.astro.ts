import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props &
  (
    | ({ as?: "div" | undefined } & HTMLAttributes<"div">)
    | ({ as: "span" } & HTMLAttributes<"span">)
  )

export type AnchorContentProps = Base.AnchorContentProps &
  (
    | ({ as?: "div" | undefined } & HTMLAttributes<"div">)
    | ({ as: "span" } & HTMLAttributes<"span">)
  )
