import type { VNode } from "vue"
import type { CheckboxValue, DefaultSlots, ModelProps } from "../vue"
import type {
  Props as BaseProps,
  SwitchInputProps as BaseSwitchInputProps,
} from "./types"

export type SwitchModel = boolean | (string | number)[]

export type Props = BaseProps

export type PropsWithModel<
  Model extends SwitchModel | undefined = SwitchModel | undefined,
> = Props &
  ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> | undefined }

export type SwitchInputProps = BaseSwitchInputProps

export type SwitchInputPropsWithModel<
  Model extends SwitchModel | undefined = SwitchModel | undefined,
> = SwitchInputProps &
  ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> | undefined }

export type Slots = {
  "end-text"?: (() => VNode[]) | undefined
  "icon-checked"?: (() => VNode[]) | undefined
  "icon-unchecked"?: (() => VNode[]) | undefined
} & DefaultSlots
