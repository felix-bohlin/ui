import type { IntrinsicElementAttributes } from "vue"
import type { Events as BaseEvents, Props as BaseProps } from "./types"

export type Props = BaseProps & { id?: IntrinsicElementAttributes["div"]["id"] }

export type Emits = {
  reject: [event: BaseEvents["reject"]]
  remove: [event: BaseEvents["remove"]]
  select: [event: BaseEvents["select"]]
}
