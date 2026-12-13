<script lang="ts">
  import "../../elements/combobox.js"
  import { comboboxOptions } from "./options"
  import type { Props } from "./types.svelte"

  let {
    for: htmlFor,
    items = [],
    label = "Suggestions",
    ...rest
  }: Props = $props()

  const options = $derived(comboboxOptions(items))
</script>

<opui-combobox {...rest}>
  <datalist id={`${htmlFor}-list`}>
    {#each options as option, index (index)}
      <option
        label={option.label === option.value ? undefined : option.label}
        value={option.value}
      ></option>
    {/each}
  </datalist>
  <ul
    aria-label={label}
    class="ui-list"
    id={`${htmlFor}-listbox`}
    popover="manual"
    role="listbox"
  >
    {#each options as option, index (index)}
      <li
        aria-selected="false"
        data-value={option.value}
        id={`${htmlFor}-option-${index}`}
        role="option"
      >
        {option.label}
      </li>
    {/each}
  </ul>
</opui-combobox>
