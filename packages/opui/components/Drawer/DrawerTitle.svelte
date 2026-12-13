<script lang="ts">
  import { untrack } from "svelte"
  import { getDrawerContext } from "./context.svelte"
  import { DEV, warnReplacedId } from "../dev"
  import type { DrawerTitleProps as Props } from "./types.svelte"

  let {
    id,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  const drawer = getDrawerContext()
  if (DEV)
    untrack(() => warnReplacedId("DrawerTitle", "Drawer", id, drawer?.titleId))
</script>

<h2 id={drawer?.titleId ?? id} {...rest}>
  {@render children?.()}
</h2>
