<script lang="ts">
  import type { Props } from "./types.svelte"

  let props: Props = $props()
</script>

<button {...props}>
  <selectedcontent></selectedcontent>
</button>
