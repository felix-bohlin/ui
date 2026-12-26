<script lang="ts">
  import type { DescriptionListDescriptionProps as Props } from "./types.svelte"

  let {
    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<dd {...rest}>
  {@render children?.()}
</dd>
