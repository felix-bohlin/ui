import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & {
  onadd?: (event: Base.Events["add"]) => void
  onremove?: (event: Base.Events["remove"]) => void
} & Omit<
    SvelteHTMLElements["opui-file-upload"],
    "children" | "onadd" | "onremove"
  >
