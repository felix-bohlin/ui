<script lang="ts">
  import { untrack } from "svelte"
  import { getDialogContext } from "./context.svelte"
  import { DEV, warnOutsideParent, warnReplacedId } from "../dev"
  import type { DialogTitleProps as Props } from "./types.svelte"

  let {
    id,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  const dialog = getDialogContext()
  if (DEV)
    untrack(() => warnReplacedId("DialogTitle", "Dialog", id, dialog?.titleId))
  if (DEV) untrack(() => warnOutsideParent("DialogTitle", !dialog && !id))
</script>

<h2 id={dialog?.titleId ?? id} {...rest}>
  {@render children?.()}
</h2>
