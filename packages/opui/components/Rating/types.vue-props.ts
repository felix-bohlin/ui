import type { IntrinsicElementAttributes } from "vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps & {
  lang?:
    | IntrinsicElementAttributes["fieldset"]["lang"]
    | IntrinsicElementAttributes["meter"]["lang"]
}

export type PropsWithModel = Props & { modelValue?: number | string }
