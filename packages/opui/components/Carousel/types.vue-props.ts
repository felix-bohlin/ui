import type { IntrinsicElementAttributes } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = Omit<BaseProps, "aria-label" | "aria-labelledby"> &
  (
    | {
        markerLabel?: string | undefined
        markers: boolean
      }
    | {
        markerLabel?: undefined
        markers?: undefined
      }
  ) & { role?: IntrinsicElementAttributes["ul"]["role"] | undefined }

export type Slots = DefaultSlots
