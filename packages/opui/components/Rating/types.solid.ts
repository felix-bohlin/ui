import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props =
  | (Base.Props & {
      defaultValue?: number | string | undefined
      onValueChange?: ((value: number) => void) | undefined
    } & { name: string } & Omit<
        ComponentProps<"fieldset">,
        "children" | "defaultValue" | keyof Base.Props
      >)
  | (Base.Props & {
      defaultValue?: number | string | undefined
      onValueChange?: ((value: number) => void) | undefined
    } & { name?: undefined } & Omit<
        ComponentProps<"meter">,
        "children" | "defaultValue" | keyof Base.Props
      >)
