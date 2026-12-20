import type * as Base from "./types"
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
  )
