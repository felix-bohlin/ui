<script lang="ts">
  import { Button, Toaster } from "opui-css/svelte"
</script>

<Button
  command="--toast"
  commandfor="toast-basics-1"
  data-toast="Changes saved"
  data-toast-severity="success"
  variant="filled">Save changes</Button
>
<Toaster aria-label="Notifications" id="toast-basics-1" />
