<script lang="ts">
  import "../../elements/sortable-table.js"
  import { hydrated } from "../svelte"
  import { defined } from "../attrs"
  import type { Props } from "./types.svelte"

  let {
    ascendingLabel,
    class: className,
    descendingLabel,
    reorder,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<opui-sortable-table
  ascending-label={ascendingLabel}
  class={["ui-sortable-table", className]}
  descending-label={descendingLabel}
  reorder={reorder ? "" : undefined}
  data-hydrating=""
  {@attach hydrated}
  {...defined(rest)}
>
  {@render children?.()}
  <span class="ui-sr-only" role="status"></span>
</opui-sortable-table>
