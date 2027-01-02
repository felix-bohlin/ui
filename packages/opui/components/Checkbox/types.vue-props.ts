import type { VNode } from "vue"
import type { CheckboxValue, DefaultSlots, ModelProps } from "../vue"
import type {
  CheckboxInputProps as BaseCheckboxInputProps,
  Props as BaseProps,
} from "./types"

export type CheckboxModel = boolean | (string | number)[]

export type CheckboxInputProps = BaseCheckboxInputProps

export type CheckboxInputPropsWithModel<
  Model extends CheckboxModel | undefined = CheckboxModel | undefined,
> = CheckboxInputProps &
  ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> | undefined }

export type Props = BaseProps

export type PropsWithModel<
  Model extends CheckboxModel | undefined = CheckboxModel | undefined,
> = Props &
  ModelProps<Model> & { value?: NoInfer<CheckboxValue<Model>> | undefined }

export type Slots = { "end-text"?: (() => VNode[]) | undefined } & DefaultSlots
