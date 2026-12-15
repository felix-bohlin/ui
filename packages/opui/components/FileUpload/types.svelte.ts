import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & {
  onadd?: (event: Base.Events["add"]) => void
  onreject?: (event: Base.Events["reject"]) => void
  onremove?: (event: Base.Events["remove"]) => void
  onretry?: (event: Base.Events["retry"]) => void
} & Omit<
    SvelteHTMLElements["opui-file-upload"],
    "children" | "onadd" | "onreject" | "onremove" | "onretry"
  >
