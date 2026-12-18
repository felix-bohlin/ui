import type * as Base from "./types"
import type { HTMLAttributes } from "astro/types"

export type Props = Omit<Base.Props, "items"> & {
  items?: StepperItemProps[]
} & HTMLAttributes<"ol">

export type StepperItemProps = Base.StepperItemProps & HTMLAttributes<"li">
