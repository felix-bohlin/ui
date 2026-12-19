import type { Slot } from "vue"
import type { CheckboxValue, DefaultSlots, ModelProps } from "../vue"
import type {
  Props as BaseProps,
  SwitchInputProps as BaseSwitchInputProps,
} from "./types"

export type SwitchModel = boolean | (string | number)[]

export type Props = BaseProps

export type PropsWithModel<
  Model extends SwitchModel | undefined = SwitchModel | undefined,
> = Props & ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> }

export type SwitchInputProps = BaseSwitchInputProps

export type SwitchInputPropsWithModel<
  Model extends SwitchModel | undefined = SwitchModel | undefined,
> = SwitchInputProps &
  ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> }

export type Slots = {
  "end-text"?: Slot
  "icon-checked"?: Slot
  "icon-unchecked"?: Slot
} & DefaultSlots
