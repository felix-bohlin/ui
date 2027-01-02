<script lang="ts">
  import "../../elements/toaster.js"
  import { untrack } from "svelte"
  import { hydrated } from "../svelte"
  import { DEV, warnMissingId } from "../dev"
  import { defined } from "../attrs"
  import type { Props } from "./types.svelte"

  let {
    align,
    class: className,
    clickThrough,
    closeLabel,
    duration,
    id,
    limit,
    side,
    ...rest
  }: Props = $props()

  if (DEV) untrack(() => warnMissingId("Toaster", id))
</script>

<opui-toaster
  class={[
    "ui-toaster",
    side && side !== "block-end" && `ui-${side}`,
    align && align !== "end" && `ui-align-${align}`,
    clickThrough && "ui-click-through",
    className,
  ]}
  close-label={closeLabel}
  {duration}
  {id}
  {limit}
  role="region"
  data-hydrating=""
  {@attach hydrated}
  {...defined(rest)}
>
  <ol popover="manual"></ol>
  <div class="ui-sr-only" role="status"></div>
  <div class="ui-sr-only" role="alert"></div>
</opui-toaster>
