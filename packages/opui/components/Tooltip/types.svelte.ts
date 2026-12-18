import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & SvelteHTMLElements["span"]

export type TooltipContentProps = Base.TooltipContentProps &
  Omit<SvelteHTMLElements["span"], "popover">
