import type * as Base from "./types"
import type { LinkOrButton } from "../tag"
import type { SvelteHTMLElements } from "svelte/elements"
import type { Snippet } from "svelte"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props = Without<Base.Props, "description" | "label"> &
  Base.Slots<Snippet> &
  (
    | ({
        as?: undefined
        href?: undefined
      } & SvelteHTMLElements["li"])
    | ({ as?: "a" | undefined; href: string } & Omit<
        SvelteHTMLElements["a"],
        "type"
      >)
    | ({ as: "button" } & SvelteHTMLElements["button"])
    | ({ as?: "button" | undefined; href?: string | undefined } & LinkOrButton<
        SvelteHTMLElements["li"]
      >)
  )
