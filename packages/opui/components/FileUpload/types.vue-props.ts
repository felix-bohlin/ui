import type { IntrinsicElementAttributes } from "vue"
import type { Events as BaseEvents, Props as BaseProps } from "./types"

export type Props = BaseProps & {
  id?: IntrinsicElementAttributes["div"]["id"] | undefined
}

export type Emits = {
  add: [event: BaseEvents["add"]]
  reject: [event: BaseEvents["reject"]]
  remove: [event: BaseEvents["remove"]]
  retry: [event: BaseEvents["retry"]]
}
