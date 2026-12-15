import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & SvelteHTMLElements["div"]

export type AnchorContentProps = Base.AnchorContentProps &
  SvelteHTMLElements["div"]
