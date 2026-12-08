<script lang="ts">
  import type { Props } from "./types.svelte"

  let {
    class: className,
    orientation,
    role,

    // Snippets
    children,
    ...rest
  }: Props = $props()
</script>

<div
  class={[
    "ui-toolbar",
    { "ui-vertical": orientation === "vertical" },
    className,
  ]}
  role={role ?? "group"}
  {...rest}
>
  {@render children?.()}
</div>
