import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props &
  (
    | ({ as?: "div" | undefined } & SvelteHTMLElements["div"])
    | ({ as: "span" } & SvelteHTMLElements["span"])
  )

export type AnchorContentProps = Base.AnchorContentProps &
  (
    | ({ as?: "div" | undefined } & SvelteHTMLElements["div"])
    | ({ as: "span" } & SvelteHTMLElements["span"])
  )
