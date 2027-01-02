<script lang="ts">
  import { Button, Toaster } from "opui-css/svelte"
</script>

<Button
  command="--toast"
  commandfor="toast-click-through-1"
  data-toast="Tap the woodpile to pick up a log"
  variant="outlined"
>
  Show a tip
</Button>
<Toaster aria-label="Game tips" clickThrough id="toast-click-through-1" />
