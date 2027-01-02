import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props = Base.Props &
  (
    | ({ as?: "div" | undefined } & ComponentProps<"div">)
    | ({ as: "span" } & ComponentProps<"span">)
  )

export type AnchorContentProps = Base.AnchorContentProps &
  (
    | ({ as?: "div" | undefined } & ComponentProps<"div">)
    | ({ as: "span" } & ComponentProps<"span">)
  )
