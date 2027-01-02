import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props &
  (
    | ({ as: "article" } & SvelteHTMLElements["article"])
    | ({ as?: "div" | undefined } & SvelteHTMLElements["div"])
    | ({ as: "section" } & SvelteHTMLElements["section"])
  )

export type CardActionsProps = Base.CardActionsProps & SvelteHTMLElements["div"]

export type CardContentProps = Base.CardContentProps & SvelteHTMLElements["div"]

export type CardHeaderProps = Base.CardHeaderProps &
  (
    | ({ as: "div" } & SvelteHTMLElements["div"])
    | ({ as: "header" } & SvelteHTMLElements["header"])
    | ({ as?: "hgroup" | undefined } & SvelteHTMLElements["hgroup"])
  )
