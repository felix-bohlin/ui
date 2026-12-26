import type { IntrinsicElementAttributes } from "vue"
import type { ModelProps } from "../vue"
import type { Props as BaseProps } from "./types"

export type RatingModel = number | string

export type Props = BaseProps & {
  lang?:
    | IntrinsicElementAttributes["fieldset"]["lang"]
    | IntrinsicElementAttributes["meter"]["lang"]
    | undefined
}

export type PropsWithModel<
  Model extends RatingModel | undefined = RatingModel | undefined,
> = Props & ModelProps<Model>
