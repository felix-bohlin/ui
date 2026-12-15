import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & ComponentProps<"div">

export type AnchorContentProps = Base.AnchorContentProps & ComponentProps<"div">
