<script lang="ts">
  import "../../elements/callout.js"
  import { untrack } from "svelte"
  import { hydrated } from "../svelte"
  import Button from "../Button/Button.svelte"
  import { setCalloutContext } from "./context.svelte"
  import { DEV, warnIgnoredCloseIcon } from "../dev"
  import type { Props } from "./types.svelte"

  let {
    class: className,
    closeButton,
    closeLabel = "Close",
    color,
    id,
    severity,
    variant,

    // Snippets
    children,
    closeIcon,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const base = $derived(id || `callout-${uid}`)
  const Root = $derived(closeButton ? "opui-callout" : "div")
  const rootId = $derived(closeButton ? base : id)
  if (DEV)
    untrack(() => {
      if (closeButton === undefined) warnIgnoredCloseIcon("Callout", closeIcon)
    })
  setCalloutContext({
    get severity() {
      return severity
    },
  })
</script>

<svelte:element
  this={Root}
  class={[
    "ui-callout",
    color && `ui-${color}`,
    severity && `ui-${severity}`,
    variant && variant !== "tonal" && `ui-${variant}`,
    className,
  ]}
  id={rootId}
  data-hydrating={Root.includes("-") ? "" : undefined}
  {@attach hydrated}
  {...rest}
>
  {@render children?.()}{#if closeButton}
    <Button
      aria-label={closeLabel}
      command="--dismiss"
      commandfor={rootId}
      round
      size="small"
    >
      {#if closeIcon}
        {@render closeIcon()}
      {:else}
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 32 32"
        ></svg>
      {/if}
    </Button>
  {/if}
</svelte:element>
