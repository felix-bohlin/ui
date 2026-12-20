<script lang="ts">
  import { Combobox, Field } from "opui-css/svelte"

  let items = $state(["Adam Groove", "Kinga Headstock", "Mohini Hertz"])

  $effect(() => {
    const replace = (event: Event) => {
      items = (event as CustomEvent<string[]>).detail
    }
    addEventListener("opui-scenario-items", replace)
    return () => removeEventListener("opui-scenario-items", replace)
  })
</script>

<Field for="scenario-combobox" label="Bassist">
  <input id="scenario-combobox" list="scenario-combobox-list" />
  <Combobox for="scenario-combobox" {items} />
</Field>
