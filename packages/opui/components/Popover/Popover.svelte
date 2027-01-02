<script lang="ts">
  import { untrack } from "svelte"
  import { DEV, warnMissingId } from "../dev"
  import type { Props } from "./types.svelte"

  let {
    align,
    class: className,
    id,
    matchWidth,
    popover = "auto",
    side,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  if (DEV) untrack(() => warnMissingId("Popover", id))
</script>

<div
  class={[
    "ui-popover",
    { "ui-match-width": matchWidth },
    align && align !== "start" && `ui-align-${align}`,
    side && side !== "block-end" && `ui-${side}`,
    className,
  ]}
  {id}
  popover={popover === "auto" ? "" : popover}
  {...rest}
>
  {@render children?.()}
</div>
