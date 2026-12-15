import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props = Base.Props & ComponentProps<"div">

export type AnchorContentProps = Base.AnchorContentProps & ComponentProps<"div">
