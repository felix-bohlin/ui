<script lang="ts">
  import Anchor from "../Anchor/Anchor.svelte"
  import type { Props } from "./types.svelte"

  let {
    arrow,
    class: className,
    positionArea,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<Anchor
  as="span"
  class={["ui-tooltip", { "ui-arrow": arrow }, className]}
  {positionArea}
  {...rest}
>
  {@render children?.()}
</Anchor>
