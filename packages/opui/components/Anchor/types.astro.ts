import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Base.Props & HTMLAttributes<"div">

export type AnchorContentProps = Base.AnchorContentProps & HTMLAttributes<"div">
