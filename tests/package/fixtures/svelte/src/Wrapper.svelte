<script lang="ts">
  import { Checkbox } from "opui-css/svelte"

  let { label, size }: { label?: string; size?: "small" | "large" } = $props()
</script>

<Checkbox {label} {size} />
