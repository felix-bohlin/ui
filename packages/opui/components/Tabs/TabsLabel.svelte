<script lang="ts">
  import { untrack } from "svelte"
  import { getTabsContext } from "./context.svelte"
  import { DEV, warnOutsideParent } from "../dev"
  import type { TabsLabelProps as Props } from "./types.svelte"

  let {
    class: className,
    for: htmlFor,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  const tabs = getTabsContext()
  if (DEV) untrack(() => warnOutsideParent("TabsLabel", !tabs && !htmlFor))
</script>

<label for={htmlFor || tabs?.tabId} class={["ui-label", className]} {...rest}>
  {@render children?.()}
</label>
