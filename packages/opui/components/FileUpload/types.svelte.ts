import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & {
  onadd?: ((event: Base.Events["add"]) => void) | undefined
  onreject?: ((event: Base.Events["reject"]) => void) | undefined
  onremove?: ((event: Base.Events["remove"]) => void) | undefined
  onretry?: ((event: Base.Events["retry"]) => void) | undefined
} & Omit<
    SvelteHTMLElements["opui-file-upload"],
    "children" | "onadd" | "onreject" | "onremove" | "onretry"
  >
