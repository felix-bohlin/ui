import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots, ModelProps } from "../vue"
import type { Props as BaseProps } from "./types"

export type ToggleGroupModel<Multiple extends boolean = boolean> =
  Multiple extends true ? string[] : string

export type Props = BaseProps & {
  role?: IntrinsicElementAttributes["div"]["role"] | undefined
}

export type PropsWithModel<
  Multiple extends boolean = false,
  Model extends ToggleGroupModel<Multiple> | undefined =
    | ToggleGroupModel<Multiple>
    | undefined,
> = Props & ModelProps<Model> & { multiple?: Multiple | undefined }

export type Slots = DefaultSlots
