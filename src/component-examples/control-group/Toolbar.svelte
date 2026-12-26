<script lang="ts">
  import { Button, ControlGroup } from "opui-css/svelte"
</script>

<ControlGroup aria-label="Clipboard" role="toolbar" variant="outlined">
  <Button>Cut</Button>
  <Button>Copy</Button>
  <Button disabled>Paste</Button>
</ControlGroup>
