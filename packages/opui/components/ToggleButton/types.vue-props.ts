import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots, ModelProps } from "../vue"
import type { Props as BaseProps } from "./types"

export type ToggleButtonModel = boolean

export type Props = BaseProps & {
  name?: IntrinsicElementAttributes["input"]["name"]
  value?: IntrinsicElementAttributes["input"]["value"]
}

export type PropsWithModel<
  Model extends ToggleButtonModel | undefined = ToggleButtonModel | undefined,
> = Props & ModelProps<Model>

export type Slots = DefaultSlots
