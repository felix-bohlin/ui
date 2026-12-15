import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props &
  (
    | ({ as?: "div" } & SvelteHTMLElements["div"])
    | ({ as: "span" } & SvelteHTMLElements["span"])
  )

export type AnchorContentProps = Base.AnchorContentProps &
  (
    | ({ as?: "div" } & SvelteHTMLElements["div"])
    | ({ as: "span" } & SvelteHTMLElements["span"])
  )
