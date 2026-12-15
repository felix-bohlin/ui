<script lang="ts">
  import { mergeStyle } from "../style"
  import { extendsAnchor } from "./root"
  import { classAttrs } from "../cx"
  import type { Props } from "./types.svelte"

  let {
    as: Tag = "div",
    class: className,
    positionArea,
    style,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<svelte:element
  this={Tag}
  {...classAttrs([!extendsAnchor(className) && "ui-anchor", className])}
  style={mergeStyle({ "--ui-anchor-position-area": positionArea }, style)}
  {...rest}
>
  {@render children?.()}
</svelte:element>
