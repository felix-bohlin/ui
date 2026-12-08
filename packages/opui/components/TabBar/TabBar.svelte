<script lang="ts">
  import type { Props } from "./types.svelte"

  let {
    class: className,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<nav class={["ui-tab-bar", className]} {...rest}>
  {@render children?.()}
</nav>
