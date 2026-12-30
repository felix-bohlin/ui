import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { SvelteHTMLElements } from "svelte/elements"
import type { Snippet } from "svelte"

export type Props =
  | (Base.Props &
      Base.Slots<Snippet> & {
        as?: "button" | undefined
        href?: undefined
      } & SvelteHTMLElements["button"])
  | (Base.Props &
      Base.Slots<Snippet> & {
        as?: "button" | undefined
        href?: string | undefined
      } & LinkOrButton<SvelteHTMLElements["button"]>)
  | (Base.Props &
      Base.Slots<Snippet> & {
        as?: "a" | undefined
        href: string
      } & SvelteHTMLElements["a"])
