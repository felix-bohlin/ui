import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"
import type { Snippet } from "svelte"

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type Props = Without<Base.Props, "endText"> &
  Base.Slots<Snippet> &
  Omit<SvelteHTMLElements["input"], "checked" | "group" | "size" | "type"> & {
    checked?: boolean | undefined
    group?: (string | number)[] | undefined
  }

export type CheckboxInputProps = Base.CheckboxInputProps &
  Omit<
    SvelteHTMLElements["input"],
    "checked" | "children" | "group" | "type"
  > & { checked?: boolean | undefined; group?: (string | number)[] | undefined }
