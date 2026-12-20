import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props =
  | (Base.Props & { as?: "form" | undefined } & HTMLAttributes<"form">)
  | (Base.Props & { as: "div" } & HTMLAttributes<"div">)
