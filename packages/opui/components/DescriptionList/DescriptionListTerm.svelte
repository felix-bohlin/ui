<script lang="ts">
  import type { DescriptionListTermProps as Props } from "./types.svelte"

  let {
    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<dt {...rest}>
  {@render children?.()}
</dt>
