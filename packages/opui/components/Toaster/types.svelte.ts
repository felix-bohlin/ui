import type * as Base from "./types"
import type { SvelteHTMLElements } from "svelte/elements"

export type Props = Base.Props & {
  ondismiss?: ((event: Base.Events["dismiss"]) => void) | undefined
} & Omit<SvelteHTMLElements["opui-toaster"], "children" | "id" | "ondismiss">
