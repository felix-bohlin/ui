<script lang="ts">
  import { untrack } from "svelte"
  import { setTabsContext } from "./context.svelte"
  import { DEV, warnUnnamedGroup } from "../dev"
  import type { Props } from "./types.svelte"

  let {
    class: className,
    name,
    orientation,
    overflow,
    role,
    stretch,
    value = $bindable(),
    variant,

    // Snippets
    children,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const groupName = $derived(name || `tabs-${uid}`)
  if (DEV)
    untrack(() => {
      if (role === "radiogroup") warnUnnamedGroup("Tabs", rest)
    })
  setTabsContext({
    change(input) {
      if (input.checked) value = input.value
      else if (value === input.value) value = undefined
    },
    get groupName() {
      return groupName
    },
    get value() {
      return value
    },
  })
</script>

<div
  class={[
    "ui-tabs",
    orientation === "vertical" && "ui-vertical",
    overflow && overflow !== "scroll" && `ui-overflow-${overflow}`,
    stretch && "ui-stretch",
    variant && variant !== "tonal" && `ui-${variant}`,
    className,
  ]}
  {role}
  {...rest}
>
  {@render children?.()}
</div>
