import type * as Base from "./types"
import type { ComponentProps } from "@solidjs/web"

export type Props = Base.Props & {
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  value?: string | undefined
} & Omit<ComponentProps<"div">, "defaultValue">

export type TabsItemProps = Base.TabsItemProps &
  Omit<ComponentProps<"input">, "type">

export type TabsPanelProps = Base.TabsPanelProps & ComponentProps<"div">

export type TabsLabelProps = Base.TabsLabelProps & ComponentProps<"label">
