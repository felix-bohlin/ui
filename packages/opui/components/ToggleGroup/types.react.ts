import type * as Base from "./types"
import type { ComponentProps } from "react"

export type Props = Base.Props &
  Base.Selection<
    {
      defaultValue?: string | undefined
      onValueChange?: ((value: string) => void) | undefined
      value?: string | undefined
    },
    {
      defaultValue?: string[] | undefined
      onValueChange?: ((value: string[]) => void) | undefined
      value?: string[] | undefined
    }
  > &
  Omit<ComponentProps<"div">, "defaultValue" | "size">
