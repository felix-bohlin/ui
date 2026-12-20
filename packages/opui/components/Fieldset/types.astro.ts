import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props =
  | (Base.Props & { as?: "fieldset" | undefined } & HTMLAttributes<"fieldset">)
  | (Base.Props & { as: "div" } & HTMLAttributes<"div">)
