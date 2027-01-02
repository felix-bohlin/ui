<script lang="ts">
  import { untrack } from "svelte"
  import { DEV, warnMissingId } from "../dev"
  import { defined } from "../attrs"
  import type { TooltipContentProps as Props } from "./types.svelte"

  let {
    class: className,
    id,
    role,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  if (DEV) untrack(() => warnMissingId("TooltipContent", id, "interestfor"))
</script>

<span
  class={["ui-floating", className]}
  {id}
  popover="hint"
  role={role ?? "tooltip"}
  {...defined(rest)}
>
  {@render children?.()}
</span>
