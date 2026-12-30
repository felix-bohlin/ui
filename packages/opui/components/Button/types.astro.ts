import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { HTMLAttributes } from "astro/types"

export type Props =
  | (Base.Props & {
      as?: "button" | undefined
      href?: undefined
    } & HTMLAttributes<"button">)
  | (Base.Props & {
      as?: "button" | undefined
      href?: string | undefined
    } & LinkOrButton<HTMLAttributes<"button">>)
  | (Base.Props & { as?: "a" | undefined; href: string } & HTMLAttributes<"a">)
