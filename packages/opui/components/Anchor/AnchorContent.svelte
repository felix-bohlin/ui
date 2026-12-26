<script lang="ts">
  import { untrack } from "svelte"
  import { DEV, warnMissingId } from "../dev"
  import type { AnchorContentProps as Props } from "./types.svelte"

  let {
    as: Tag = "div",
    class: className,
    id,
    popover,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  if (DEV)
    untrack(() => {
      if (popover) {
        warnMissingId("AnchorContent", id, "interestfor")
      }
    })
</script>

<svelte:element
  this={Tag}
  class={["ui-floating", className]}
  {id}
  {popover}
  {...rest}
>
  {@render children?.()}
</svelte:element>
