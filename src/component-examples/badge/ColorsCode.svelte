<script lang="ts">
  import { Badge } from "opui-css/svelte"
</script>

<Badge color="accent" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
<Badge color="critical" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
<Badge color="info" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
<Badge color="neutral" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
<Badge color="success" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
<Badge color="warning" hideLabel label="12 unread messages">
  <svg aria-hidden="true"><!-- --></svg>
  {#snippet indicator()}12{/snippet}
</Badge>
