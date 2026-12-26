import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props =
  | (Base.Props & { as?: "fieldset" | undefined } & ComponentProps<"fieldset">)
  | (Base.Props & { as: "div" } & ComponentProps<"div">)
