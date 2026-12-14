<script lang="ts">
  import { mergeStyle } from "../style"
  import { extendsAnchor } from "./root"
  import { classAttrs } from "../cx"
  import type { Props } from "./types.svelte"

  let {
    class: className,
    positionArea,
    style,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<span
  {...classAttrs([!extendsAnchor(className) && "ui-anchor", className])}
  style={mergeStyle({ "--ui-anchor-position-area": positionArea }, style)}
  {...rest}
>
  {@render children?.()}
</span>
