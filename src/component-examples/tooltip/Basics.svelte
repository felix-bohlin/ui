<script lang="ts">
  import { Button, Tooltip, TooltipContent } from "opui-css/svelte"
</script>

<Tooltip>
  <Button aria-describedby="tooltip-basics-1" interestfor="tooltip-basics-1"
    >Save</Button
  >
  <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
</Tooltip>
