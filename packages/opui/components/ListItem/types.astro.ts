import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props &
  (
    | ({
        as?: undefined
        href?: undefined
      } & HTMLAttributes<"li">)
    | ({ as?: "a" | undefined; href: string } & Omit<
        HTMLAttributes<"a">,
        "type"
      >)
    | ({ as: "button" } & HTMLAttributes<"button">)
    | ({ as?: "button" | undefined; href?: string | undefined } & LinkOrButton<
        HTMLAttributes<"li">
      >)
  )
