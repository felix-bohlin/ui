import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & {
  value?: string | undefined
} & SvelteHTMLElements["div"]

export type TabsItemProps = Base.TabsItemProps &
  Omit<SvelteHTMLElements["input"], "type">

export type TabsPanelProps = Base.TabsPanelProps & SvelteHTMLElements["div"]

export type TabsLabelProps = Base.TabsLabelProps & SvelteHTMLElements["label"]
