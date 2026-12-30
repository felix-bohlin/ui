<script lang="ts">
  import { Button, Chip, ListItem } from "opui-css/svelte"

  let { href, label }: { href?: string | undefined; label: string } = $props()
</script>

<Button {href}>{label}</Button>
<Chip {href} {label} />
<ul>
  <ListItem as={href ? undefined : "button"} class="row" {href} {label} />
</ul>
