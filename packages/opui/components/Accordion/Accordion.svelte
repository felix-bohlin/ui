<script lang="ts">
  import { untrack } from "svelte"
  import { relayOpen, serverOnly } from "../svelte"
  import type { Props } from "./types.svelte"

  let {
    class: className,
    markerAnimation,
    open = $bindable(),
    variant,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  const initialOpen = untrack(() => open)
</script>

<details
  class={[
    "ui-accordion",
    markerAnimation &&
      markerAnimation !== "rotate" &&
      `ui-marker-animation-${markerAnimation}`,
    variant && variant !== "plain" && `ui-${variant}`,
    className,
  ]}
  {...rest}
  {@attach relayOpen(
    (details) => (open = details.open),
    () => open,
  )}
  {...serverOnly({ open: initialOpen })}
>
  {@render children?.()}
</details>
